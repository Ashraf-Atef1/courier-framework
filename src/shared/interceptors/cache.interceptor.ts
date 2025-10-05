import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RedisService } from '../services/redis.service';
import { CACHE_KEY_METADATA, CACHE_TTL_METADATA } from '../decorators/cache.decorator';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const cacheKey = this.reflector.get<string>(CACHE_KEY_METADATA, context.getHandler());
    
    if (!cacheKey) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const resolvedKey = this.resolveCacheKey(cacheKey, request);
    const ttl = this.reflector.get<number>(CACHE_TTL_METADATA, context.getHandler());

    try {
      // Try to get from cache
      const cachedResult = await this.redisService.get(resolvedKey);
      if (cachedResult !== null) {
        this.logger.debug(`Cache hit for key: ${resolvedKey}`);
        return of(cachedResult);
      }

      this.logger.debug(`Cache miss for key: ${resolvedKey}`);
    } catch (error) {
      this.logger.error(`Cache read error for key ${resolvedKey}:`, error);
    }

    // Execute the method and cache the result
    return next.handle().pipe(
      tap(async (data) => {
        try {
          await this.redisService.set(resolvedKey, data, ttl);
          this.logger.debug(`Cached result for key: ${resolvedKey}`);
        } catch (error) {
          this.logger.error(`Cache write error for key ${resolvedKey}:`, error);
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
