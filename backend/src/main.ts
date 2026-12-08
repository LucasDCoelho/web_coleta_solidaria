import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Na Vercel a API é publicada em /api/* e o caminho chega sem corte,
  // então as rotas do Nest precisam do mesmo prefixo.
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  // Em produção front e API dividem o mesmo domínio (sem CORS);
  // localmente o front roda em outra porta.
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000' });
  await app.listen(process.env.PORT ?? 3333);
}
await bootstrap();
