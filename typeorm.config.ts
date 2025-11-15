import { DataSource, DataSourceOptions } from 'typeorm';
import { getDatabaseConfig } from './src/infrastructure/config/database.config';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';

dotenv.config();

const configService = new ConfigService();

export const AppDataSource = new DataSource(
  getDatabaseConfig(configService) as DataSourceOptions,
);
