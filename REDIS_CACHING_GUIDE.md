# Redis Caching Implementation Guide

This guide explains how to use the Redis caching layer that has been added to the ZidShip Courier Framework.

## Overview

The Redis caching layer provides:
- **High-performance caching** with Redis as the backend
- **Automatic cache management** through decorators and interceptors
- **Flexible cache operations** for various data types
- **Health monitoring** and connection management
- **Pattern-based cache invalidation**

## Architecture

### Components

1. **RedisService** - Core Redis operations and connection management
2. **Cache Decorators** - `@Cacheable`, `@CacheEvict`, `@CachePut`
3. **Cache Interceptors** - Automatic cache handling
4. **Health Monitoring** - Redis connection health checks

### Configuration

Redis configuration is managed through environment variables:

```env
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_TTL=3600
```

## Usage

### 1. Basic Caching with Decorators

#### @Cacheable
Cache method results automatically:

```typescript
@Cacheable('user:profile::userId', 300) // Cache for 5 minutes
async getUserProfile(userId: string): Promise<UserProfile> {
  // This method will be cached automatically
  return await this.userRepository.findOne({ where: { id: userId } });
}
```

#### @CacheEvict
Clear cache when data changes:

```typescript
@CacheEvict('user:profile::userId', 'user:session::userId')
async updateUser(userId: string, updates: any): Promise<void> {
  // Cache will be cleared after this method executes
  await this.userRepository.update(userId, updates);
}
```

#### @CachePut
Update cache with new data:

```typescript
@CachePut('user:profile::userId', 300)
async createUser(userData: any): Promise<User> {
  // Cache will be updated with the returned data
  return await this.userRepository.save(userData);
}
```

### 2. Manual Cache Operations

#### Basic Operations

```typescript
// Set cache with TTL
await this.redisService.set('key', data, 60); // 1 minute TTL

// Get from cache
const data = await this.redisService.get('key');

// Check if key exists
const exists = await this.redisService.exists('key');

// Delete key
await this.redisService.del('key');

// Get TTL
const ttl = await this.redisService.ttl('key');
```

#### Hash Operations

```typescript
// Set hash field
await this.redisService.hset('user:123', 'name', 'John Doe');
await this.redisService.hset('user:123', 'email', 'john@example.com');

// Get hash field
const name = await this.redisService.hget('user:123', 'name');

// Get all hash fields
const userData = await this.redisService.hgetall('user:123');

// Delete hash field
await this.redisService.hdel('user:123', 'email');
```

#### List Operations

```typescript
// Add to list
await this.redisService.lpush('recent:activities', activity);
await this.redisService.rpush('queue:items', item);

// Get from list
const latest = await this.redisService.lpop('recent:activities');
const oldest = await this.redisService.rpop('queue:items');

// Get list range
const activities = await this.redisService.lrange('recent:activities', 0, 10);

// Get list length
const length = await this.redisService.llen('recent:activities');
```

#### Pattern Operations

```typescript
// Find keys by pattern
const userKeys = await this.redisService.keys('user:*:profile');
const productKeys = await this.redisService.keys('product:*:details');

// Clear multiple keys
for (const key of userKeys) {
  await this.redisService.del(key);
}
```

### 3. Cache Key Patterns

#### Dynamic Keys
Use `::` to separate dynamic parts:

```typescript
@Cacheable('shipment:tracking::waybillNumber', 300)
async trackShipment(waybillNumber: string) {
  // Key will be: shipment:tracking:WB123456
}
```

#### User-Scoped Keys
Keys are automatically scoped by user if `request.user.id` is available:

```typescript
@Cacheable('user:preferences', 600)
async getUserPreferences() {
  // Key will be: user:123:user:preferences (if user ID is 123)
}
```

#### Query Parameter Keys
Query parameters are automatically included in cache keys:

```typescript
@Cacheable('products:list::page::limit::category', 600)
async getProducts(page: number, limit: number, category?: string) {
  // Key will include query parameters as base64-encoded string
}
```

### 4. Cache Invalidation Patterns

#### Wildcard Invalidation
```typescript
@CacheEvict('shipment:*') // Clears all shipment-related cache
async createShipment() {
  // All keys matching 'shipment:*' will be cleared
}
```

#### Multiple Pattern Invalidation
```typescript
@CacheEvict('user:*', 'session:*', 'preferences:*')
async deleteUser() {
  // Multiple patterns will be cleared
}
```

## Implementation Examples

### Shipment Service Caching

```typescript
@Injectable()
export class ShipmentsService {
  @Cacheable('shipment:tracking::waybillNumber', 300) // 5 minutes
  async trackShipment(waybillNumber: string): Promise<TrackingResponse> {
    // Cached for 5 minutes
  }

  @Cacheable('shipment:details::waybillNumber', 600) // 10 minutes
  async getShipment(waybillNumber: string): Promise<ShipmentEntity> {
    // Cached for 10 minutes
  }

  @CacheEvict('shipment:*') // Clear all shipment cache
  async createShipment(): Promise<CreateShipmentResponse> {
    // All shipment-related cache will be cleared
  }
}
```

### Manual Cache Management

```typescript
@Injectable()
export class ProductService {
  constructor(private readonly redisService: RedisService) {}

  async getProductWithCache(productId: string): Promise<Product> {
    const cacheKey = `product:${productId}`;
    
    // Try to get from cache
    let product = await this.redisService.get<Product>(cacheKey);
    
    if (!product) {
      // Cache miss - fetch from database
      product = await this.productRepository.findOne({ where: { id: productId } });
      
      // Cache for 1 hour
      await this.redisService.set(cacheKey, product, 3600);
    }
    
    return product;
  }

  async updateProduct(productId: string, updates: any): Promise<Product> {
    // Update in database
    const product = await this.productRepository.update(productId, updates);
    
    // Update cache
    const cacheKey = `product:${productId}`;
    await this.redisService.set(cacheKey, product, 3600);
    
    return product;
  }

  async deleteProduct(productId: string): Promise<void> {
    // Delete from database
    await this.productRepository.delete(productId);
    
    // Clear cache
    const cacheKey = `product:${productId}`;
    await this.redisService.del(cacheKey);
  }
}
```

## Health Monitoring

### Health Check Endpoint

The Redis health is automatically included in the health check endpoint:

```bash
GET /api/v1/health
```

Response includes Redis status:

```json
{
  "status": "healthy",
  "services": [
    {
      "service": "redis",
      "status": "healthy",
      "message": "Redis connection successful",
      "responseTime": 2
    }
  ]
}
```

### Manual Health Check

```typescript
const isHealthy = await this.redisService.isHealthy();
if (isHealthy) {
  console.log('Redis is healthy');
} else {
  console.log('Redis is unhealthy');
}
```

## Docker Configuration

### Redis Service

The Redis service is configured in `docker-compose.yml`:

```yaml
redis:
  image: redis:7-alpine
  container_name: zidship-redis
  ports:
    - "6379:6379"
  command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
  volumes:
    - redis_data:/data
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
    interval: 10s
    timeout: 5s
    retries: 5
```

### Environment Variables

```yaml
# Redis Configuration
REDIS_HOST: redis
REDIS_PORT: 6379
REDIS_PASSWORD: ""
REDIS_DB: 0
REDIS_TTL: 3600
```

## Best Practices

### 1. Cache Key Design

- Use descriptive, hierarchical keys: `module:entity:action:id`
- Include version numbers for breaking changes: `v1:user:profile:123`
- Use consistent separators: `::` for dynamic parts, `:` for static parts

### 2. TTL Strategy

- **Short TTL (5-15 minutes)**: Frequently changing data, real-time data
- **Medium TTL (1-6 hours)**: User profiles, configuration data
- **Long TTL (24+ hours)**: Static reference data, computed results

### 3. Cache Invalidation

- Use pattern-based invalidation for related data
- Clear cache on data mutations
- Consider cache warming for critical data

### 4. Error Handling

- Always handle Redis connection failures gracefully
- Implement fallback mechanisms for cache failures
- Log cache operations for debugging

### 5. Memory Management

- Set appropriate memory limits in Redis configuration
- Use LRU eviction policy for automatic cleanup
- Monitor memory usage and adjust limits as needed

## Performance Considerations

### 1. Connection Pooling

The Redis service uses connection pooling and lazy connections for optimal performance.

### 2. Serialization

All data is automatically serialized/deserialized using JSON.

### 3. Batch Operations

Use batch operations for multiple keys:

```typescript
// Instead of multiple individual calls
for (const key of keys) {
  await this.redisService.del(key);
}

// Use pattern-based deletion
const matchingKeys = await this.redisService.keys('pattern:*');
await Promise.all(matchingKeys.map(key => this.redisService.del(key)));
```

### 4. Monitoring

Monitor cache hit rates and adjust TTL values accordingly:

```typescript
// Add logging to track cache performance
const startTime = Date.now();
const result = await this.redisService.get(key);
const responseTime = Date.now() - startTime;
this.logger.debug(`Cache operation took ${responseTime}ms`);
```

## Troubleshooting

### Common Issues

1. **Connection Failures**
   - Check Redis service is running
   - Verify connection parameters
   - Check network connectivity

2. **Cache Misses**
   - Verify cache key patterns
   - Check TTL values
   - Ensure data is being cached

3. **Memory Issues**
   - Monitor Redis memory usage
   - Adjust maxmemory settings
   - Review eviction policies

### Debug Mode

Enable debug logging to track cache operations:

```typescript
// In your service
private readonly logger = new Logger(YourService.name);

// Log cache operations
this.logger.debug(`Cache hit for key: ${key}`);
this.logger.debug(`Cache miss for key: ${key}`);
```

## Migration from In-Memory Cache

The application automatically uses Redis instead of in-memory caching. No code changes are required for existing cache operations.

### Benefits of Redis over In-Memory Cache

1. **Persistence**: Data survives application restarts
2. **Scalability**: Shared cache across multiple instances
3. **Performance**: Optimized for caching workloads
4. **Features**: Advanced data structures and operations
5. **Monitoring**: Built-in monitoring and metrics

## Conclusion

The Redis caching layer provides a robust, scalable solution for caching in the ZidShip Courier Framework. It offers both automatic caching through decorators and manual control for complex scenarios.

For more examples and advanced usage patterns, see the `CacheUsageExampleService` in the codebase.
