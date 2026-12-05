import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// Global: os outros módulos usam o PrismaService sem precisar importar este módulo.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}