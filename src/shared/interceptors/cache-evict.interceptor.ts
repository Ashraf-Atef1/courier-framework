import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RedisService } from '../services/redis.service';

@Injectable()
export class CacheEvictInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheEvictInterceptor.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const keysToEvict = this.reflector.get<string[]>('cache_evict', context.getHandler());
    
    if (!keysToEvict || keysToEvict.length === 0) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const resolvedKeys = keysToEvict.map(key => this.resolveCacheKey(key, request));

    return next.handle().pipe(
      tap(async (data) => {
        try {
          await this.evictKeys(resolvedKeys);
          this.logger.debug(`Cache evicted for keys: ${resolvedKeys.join(', ')}`);
        } catch (error) {
          this.logger.error(`Cache eviction error for keys ${resolvedKeys.join(', ')}:`, error);
        }
      }),
    );
  }

  private resolveCacheKey(key: string, request: any): string {
    // Replace path parameters (:id, :userId, etc.)
    let resolvedKey = key;
    
    // Replace route parameters
    if (request.params) {
      Object.keys(request.params).forEach(param => {
        resolvedKey = resolvedKey.replace(`:${param}`, request.params[param]);
      });
    }

    // Add user context if available
    if (request.user?.id) {
      resolvedKey = `user:${request.user.id}:${resolvedKey}`;
    }

    return resolvedKey;
  }

  private async evictKeys(keys: string[]): Promise<void> {
    const deletePromises = keys.map(async (key) => {
      try {
        // Check if key contains wildcards
        if (key.includes('*')) {
          const matchingKeys = await this.redisService.keys(key);
          if (matchingKeys.length > 0) {
            const deletePromises = matchingKeys.map(k => this.redisService.del(k));
            await Promise.all(deletePromises);
            this.logger.debug(`Deleted ${matchingKeys.length} keys matching pattern: ${key}`);
          }
        } else {
          await this.redisService.del(key);
        }
      } catch (error) {
        this.logger.error(`Failed to evict key ${key}:`, error);
      }
    });

    await Promise.all(deletePromises);
  }
}
