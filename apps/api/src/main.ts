import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000' });
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
};

await bootstrap();
