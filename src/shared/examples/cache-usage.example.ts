import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../services/redis.service';
import { Cacheable, CacheEvict, CachePut } from '../decorators/cache.decorator';

/**
 * Example service demonstrating Redis caching usage
 */
@Injectable()
export class CacheUsageExampleService {
  private readonly logger = new Logger(CacheUsageExampleService.name);

  constructor(private readonly redisService: RedisService) {}

  /**
   * Example of cached method - data will be cached for 5 minutes
   */
  @Cacheable('user:profile::userId', 300) // Cache for 5 minutes
  async getUserProfile(userId: string): Promise<any> {
    this.logger.log(`Fetching user profile for user: ${userId}`);
    
    // Simulate database call
    await this.simulateDelay(100);
    
    return {
      id: userId,
      name: `User ${userId}`,
      email: `user${userId}@example.com`,
      lastLogin: new Date(),
      preferences: {
        theme: 'dark',
        notifications: true,
      },
    };
  }

  /**
   * Example of cached method with query parameters
   */
  @Cacheable('products:list::page::limit::category', 600) // Cache for 10 minutes
  async getProducts(page: number, limit: number, category?: string): Promise<any[]> {
    this.logger.log(`Fetching products - page: ${page}, limit: ${limit}, category: ${category}`);
    
    // Simulate database call
    await this.simulateDelay(200);
    
    return Array.from({ length: limit }, (_, i) => ({
      id: `product-${page}-${i}`,
      name: `Product ${page}-${i}`,
      category: category || 'general',
      price: Math.random() * 100,
    }));
  }

  /**
   * Example of method that updates cache after execution
   */
  @CachePut('user:profile::userId', 300)
  async updateUserProfile(userId: string, updates: any): Promise<any> {
    this.logger.log(`Updating user profile for user: ${userId}`);
    
    // Simulate database update
    await this.simulateDelay(150);
    
    const updatedProfile = {
      id: userId,
      name: updates.name || `User ${userId}`,
      email: updates.email || `user${userId}@example.com`,
      lastLogin: new Date(),
      preferences: updates.preferences || {
        theme: 'dark',
        notifications: true,
      },
    };
    
    return updatedProfile;
  }

  /**
   * Example of method that clears cache after execution
   */
  @CacheEvict('user:profile::userId', 'user:session::userId')
  async deleteUser(userId: string): Promise<void> {
    this.logger.log(`Deleting user: ${userId}`);
    
    // Simulate database deletion
    await this.simulateDelay(100);
    
    this.logger.log(`User ${userId} deleted successfully`);
  }

  /**
   * Example of method that clears multiple cache patterns
   */
  @CacheEvict('products:*', 'categories:*', 'inventory:*')
  async updateProductCatalog(): Promise<void> {
    this.logger.log('Updating product catalog');
    
    // Simulate catalog update
    await this.simulateDelay(500);
    
    this.logger.log('Product catalog updated successfully');
  }

  /**
   * Example of manual cache operations
   */
  async manualCacheOperations(): Promise<void> {
    const key = 'manual:test:key';
    const data = { message: 'Hello Redis!', timestamp: new Date() };

    // Set cache with TTL
    await this.redisService.set(key, data, 60); // 1 minute TTL
    this.logger.log('Data cached manually');

    // Get from cache
    const cachedData = await this.redisService.get(key);
    this.logger.log('Retrieved from cache:', cachedData);

    // Check if key exists
    const exists = await this.redisService.exists(key);
    this.logger.log(`Key exists: ${exists}`);

    // Get TTL
    const ttl = await this.redisService.ttl(key);
    this.logger.log(`Key TTL: ${ttl} seconds`);

    // Delete key
    await this.redisService.del(key);
    this.logger.log('Key deleted from cache');
  }

  /**
   * Example of hash operations
   */
  async hashOperations(): Promise<void> {
    const hashKey = 'user:123:session';
    
    // Set hash fields
    await this.redisService.hset(hashKey, 'token', 'abc123');
    await this.redisService.hset(hashKey, 'expires', new Date(Date.now() + 3600000));
    await this.redisService.hset(hashKey, 'ip', '192.168.1.1');
    
    this.logger.log('Hash fields set');

    // Get hash field
    const token = await this.redisService.hget(hashKey, 'token');
    this.logger.log('Retrieved token:', token);

    // Get all hash fields
    const allFields = await this.redisService.hgetall(hashKey);
    this.logger.log('All hash fields:', allFields);

    // Delete hash field
    await this.redisService.hdel(hashKey, 'ip');
    this.logger.log('Hash field deleted');
  }

  /**
   * Example of list operations
   */
  async listOperations(): Promise<void> {
    const listKey = 'recent:activities';
    
    // Add items to list
    await this.redisService.lpush(listKey, { action: 'login', timestamp: new Date() });
    await this.redisService.lpush(listKey, { action: 'view_profile', timestamp: new Date() });
    await this.redisService.lpush(listKey, { action: 'update_settings', timestamp: new Date() });
    
    this.logger.log('Items added to list');

    // Get list length
    const length = await this.redisService.llen(listKey);
    this.logger.log(`List length: ${length}`);

    // Get list range
    const recentActivities = await this.redisService.lrange(listKey, 0, 2);
    this.logger.log('Recent activities:', recentActivities);

    // Pop from list
    const latestActivity = await this.redisService.lpop(listKey);
    this.logger.log('Latest activity:', latestActivity);
  }

  /**
   * Example of pattern-based cache operations
   */
  async patternOperations(): Promise<void> {
    // Set multiple keys with patterns
    await this.redisService.set('user:1:profile', { id: 1, name: 'User 1' });
    await this.redisService.set('user:2:profile', { id: 2, name: 'User 2' });
    await this.redisService.set('user:3:profile', { id: 3, name: 'User 3' });
    await this.redisService.set('product:1:details', { id: 1, name: 'Product 1' });
    await this.redisService.set('product:2:details', { id: 2, name: 'Product 2' });

    // Find keys by pattern
    const userKeys = await this.redisService.keys('user:*:profile');
    this.logger.log('User profile keys:', userKeys);

    const productKeys = await this.redisService.keys('product:*:details');
    this.logger.log('Product detail keys:', productKeys);

    // Clear all user-related cache
    for (const key of userKeys) {
      await this.redisService.del(key);
    }
    this.logger.log('All user profile cache cleared');
  }

  /**
   * Example of cache health monitoring
   */
  async cacheHealthCheck(): Promise<void> {
    const isHealthy = await this.redisService.isHealthy();
    this.logger.log(`Redis health status: ${isHealthy ? 'Healthy' : 'Unhealthy'}`);

    if (isHealthy) {
      // Test basic operations
      const testKey = 'health:test';
      const testData = { test: true, timestamp: new Date() };
      
      await this.redisService.set(testKey, testData, 10);
      const retrieved = await this.redisService.get(testKey);

      if (
        retrieved &&
        typeof retrieved === 'object' &&
        retrieved !== null &&
        'test' in retrieved &&
        (retrieved as { test?: unknown }).test
      ) {
        this.logger.log('Cache operations working correctly');
      } else {
        this.logger.error('Cache operations failed');
      }
      
      await this.redisService.del(testKey);
    }
  }

  /**
   * Simulate delay for demonstration
   */
  private async simulateDelay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
