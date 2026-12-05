import {
    IsString,
    IsNotEmpty,
    MaxLength,
    IsOptional,
    IsDateString,
    IsArray,
    ArrayMinSize,
    ArrayUnique,
    IsIn,
} from 'class-validator';

export const CODIGOS_MATERIAIS = [
    'PLASTICO',
    'PAPEL',
    'VIDRO',
    'METAL',
    'ELETRONICO',
] as const;

export class CriarColetaDto {
    @IsString({ message: 'Logradouro deve ser um texto' })
    @IsNotEmpty({ message: 'Logradouro é obrigatório' })
    @MaxLength(150, { message: 'Logradouro deve ter no máximo 150 caracteres' })
    logradouro: string;

    @IsString({ message: 'Número deve ser um texto' })
    @IsNotEmpty({ message: 'Número é obrigatório' })
    @MaxLength(10, { message: 'Número deve ter no máximo 10 caracteres' })
    numero: string;

    @IsOptional()
    @IsString({ message: 'Complemento deve ser um texto' })
    @MaxLength(100, { message: 'Complemento deve ter no máximo 100 caracteres' })
    complemento?: string;

    @IsString({ message: 'Bairro deve ser um texto' })
    @IsNotEmpty({ message: 'Bairro é obrigatório' })
    @MaxLength(80, { message: 'Bairro deve ter no máximo 80 caracteres' })
    bairro: string;

    @IsDateString({}, { message: 'Data e hora preferida inválida' })
    dataHoraPreferida: string;

    @IsOptional()
    @IsString({ message: 'Observações deve ser um texto' })
    observacoes?: string;

    @IsArray({ message: 'Materiais deve ser uma lista' })
    @ArrayMinSize(1, { message: 'Selecione pelo menos um material' })
    @ArrayUnique({ message: 'Materiais não podem se repetir' })
    @IsIn(CODIGOS_MATERIAIS, { each: true, message: 'Material inválido' })
    materiais: string[];
}