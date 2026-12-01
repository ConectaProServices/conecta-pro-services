import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { DomainHttpExceptionFilter } from './common/filters/domain-http-exception.filter.js';
import { getFrontendOrigin } from './common/security/frontend-origin.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new DomainHttpExceptionFilter());
  app.enableCors({ origin: getFrontendOrigin(), credentials: true });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
