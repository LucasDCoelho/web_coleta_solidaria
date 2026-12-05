import { Test, TestingModule } from '@nestjs/testing';
import { ColetasService } from './coletas.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('ColetasService', () => {
  let service: ColetasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ColetasService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<ColetasService>(ColetasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
