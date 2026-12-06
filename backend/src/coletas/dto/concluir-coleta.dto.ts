import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    ArrayUnique,
    IsArray,
    IsInt,
    IsNumber,
    IsPositive,
    Max,
    ValidateNested,
} from 'class-validator';

export class PesoMaterialDto {
    @IsInt({ message: 'Material inválido' })
    materialId: number;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Peso deve ser um número com no máximo 2 casas decimais' })
    @IsPositive({ message: 'Peso deve ser maior que zero' })
    @Max(999999.99, { message: 'Peso acima do limite permitido' })
    pesoKg: number;
}

export class ConcluirColetaDto {
    @IsArray({ message: 'Pesos deve ser uma lista' })
    @ArrayMinSize(1, { message: 'Informe o peso de pelo menos um material' })
    @ArrayUnique((p: PesoMaterialDto) => p.materialId, { message: 'Material repetido na lista de pesos' })
    @ValidateNested({ each: true })
    @Type(() => PesoMaterialDto)
    pesos: PesoMaterialDto[];
}