import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { config } from '../config/configuration';

/**
 * Database initialization service
 * Creates the database if it doesn't exist
 */
@Injectable()
export class DatabaseInitService {
  private readonly logger = new Logger(DatabaseInitService.name);

  /**
   * Initialize database - create if not exists
   */
  async initializeDatabase(): Promise<void> {
    const dbConfig = config().database;
    
    try {
      // First, connect to the default 'postgres' database to check if our database exists
      const adminDataSource = new DataSource({
        type: 'postgres',
        host: dbConfig.host,
        port: dbConfig.port,
        username: dbConfig.username,
        password: dbConfig.password,
        database: 'postgres', // Connect to default postgres database
        synchronize: false,
        logging: false,
      });

      await adminDataSource.initialize();
      this.logger.log('Connected to PostgreSQL admin database');

      // Check if our database exists
      const result = await adminDataSource.query(
        `SELECT 1 FROM pg_database WHERE datname = '${dbConfig.name}'`
      );

      if (result.length === 0) {
        // Database doesn't exist, create it
        this.logger.log(`Creating database: ${dbConfig.name}`);
        await adminDataSource.query(`CREATE DATABASE "${dbConfig.name}"`);
        this.logger.log(`Database '${dbConfig.name}' created successfully`);
      } else {
        this.logger.log(`Database '${dbConfig.name}' already exists`);
      }

      await adminDataSource.destroy();
    } catch (error) {
      this.logger.error('Failed to initialize database:', error);
      throw error;
    }
  }
}
