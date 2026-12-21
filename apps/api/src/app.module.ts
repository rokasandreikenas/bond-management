import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { BondsModule } from './bonds/bonds.module.js';
import { envSchema } from './config/env.js';
import { DatabaseModule } from './db/database.module.js';
import { HttpExceptionFilter } from './http/http-exception.filter.js';
import { validationPipe } from './http/validation.pipe.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config) => envSchema.parse(config),
    }),
    DatabaseModule,
    BondsModule,
  ],
  providers: [
    { provide: APP_PIPE, useValue: validationPipe },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
