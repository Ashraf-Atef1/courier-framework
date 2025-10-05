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
export class CachePutInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CachePutInterceptor.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const cachePutConfig = this.reflector.get<{ key: string; ttl?: number }>('cache_put', context.getHandler());
    
    if (!cachePutConfig) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const resolvedKey = this.resolveCacheKey(cachePutConfig.key, request);

    return next.handle().pipe(
      tap(async (data) => {
        try {
          await this.redisService.set(resolvedKey, data, cachePutConfig.ttl);
          this.logger.debug(`Cache updated for key: ${resolvedKey}`);
        } catch (error) {
          this.logger.error(`Cache update error for key ${resolvedKey}:`, error);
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

    // Replace query parameters
    if (request.query && Object.keys(request.query).length > 0) {
      const queryString = Object.keys(request.query)
        .sort()
        .map(key => `${key}=${request.query[key]}`)
        .join('&');
      resolvedKey += `:${Buffer.from(queryString).toString('base64')}`;
    }

    // Add user context if available
    if (request.user?.id) {
      resolvedKey = `user:${request.user.id}:${resolvedKey}`;
    }

    return resolvedKey;
  }
}
