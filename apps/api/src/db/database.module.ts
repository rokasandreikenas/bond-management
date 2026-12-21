import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import type { Env } from '../config/env.js';
import { sequelizeOptions } from './sequelize.js';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...sequelizeOptions,
        uri: config.get('DATABASE_URL', { infer: true }),
        synchronize: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
