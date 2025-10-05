import { SetMetadata } from '@nestjs/common';

export const CACHE_KEY_METADATA = 'cache_key';
export const CACHE_TTL_METADATA = 'cache_ttl';

/**
 * Decorator to mark methods for caching
 * @param key - Cache key (can include parameters like :id, :userId)
 * @param ttl - Time to live in seconds (optional, defaults to Redis TTL)
 */
export const Cacheable = (key: string, ttl?: number) => {
  return (target: any, propertyName: string, descriptor: PropertyDescriptor) => {
    SetMetadata(CACHE_KEY_METADATA, key)(target, propertyName, descriptor);
    if (ttl !== undefined) {
      SetMetadata(CACHE_TTL_METADATA, ttl)(target, propertyName, descriptor);
    }
    return descriptor;
  };
};

/**
 * Decorator to mark methods for cache invalidation
 * @param keys - Cache keys to invalidate (can include patterns)
 */
export const CacheEvict = (...keys: string[]) => {
  return (target: any, propertyName: string, descriptor: PropertyDescriptor) => {
    SetMetadata('cache_evict', keys)(target, propertyName, descriptor);
    return descriptor;
  };
};

/**
 * Decorator to mark methods for cache update
 * @param key - Cache key to update
 * @param ttl - Time to live in seconds (optional)
 */
export const CachePut = (key: string, ttl?: number) => {
  return (target: any, propertyName: string, descriptor: PropertyDescriptor) => {
    SetMetadata('cache_put', { key, ttl })(target, propertyName, descriptor);
    return descriptor;
  };
};
