import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ClassificarDto {
  @IsString({ message: 'Descrição deve ser um texto' })
  @IsNotEmpty({ message: 'Descrição é obrigatória' })
  @MinLength(3, { message: 'Descrição deve ter pelo menos 3 caracteres' })
  // Limite de tamanho: cada caractere enviado à LLM custa tokens (e cota)
  @MaxLength(300, { message: 'Descrição deve ter no máximo 300 caracteres' })
  descricao: string;
}
