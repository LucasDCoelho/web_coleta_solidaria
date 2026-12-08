import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ColetasModule } from './coletas/coletas.module.js';
import { CatalogoModule } from './catalogo/catalogo.module.js';
import { ImpactoModule } from './impacto/impacto.module.js';
import { IaModule } from './ia/ia.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    ColetasModule,
    CatalogoModule,
    ImpactoModule,
    IaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}