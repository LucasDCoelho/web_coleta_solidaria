import { IsString, IsNotEmpty, MaxLength, IsEmail, MinLength, IsIn } from 'class-validator';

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
  @IsIn(['MORADOR', 'CATADOR'])
  perfil: string;
}