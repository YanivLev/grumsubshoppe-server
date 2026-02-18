import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useLogger(app.get(Logger))
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip properties that do not have any decorators
    forbidNonWhitelisted: true, // Reject requests with unknown properties
    transform: true, // Automatically transform payloads to DTO instances
  }));
  app.enableCors();
  await app.listen(app.get(ConfigService).getOrThrow('PORT'));
}
bootstrap();
