import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsEmail,
  MinLength,
  IsEnum,
} from 'class-validator';
import { PerfilUsuario } from '@prisma/client';

export class CadastroDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;
  @IsEmail()
  email: string;
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  senha: string;
  @IsEnum(PerfilUsuario)
  perfil: PerfilUsuario;
}
