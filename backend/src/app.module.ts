import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { CatalogoModule } from './catalogo/catalogo.module.js';

@Module({
  imports: [AuthModule, PrismaModule, CatalogoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}