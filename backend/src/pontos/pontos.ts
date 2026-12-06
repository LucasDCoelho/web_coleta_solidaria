export interface ItemPontuacao {
    codigo: string;   // PLASTICO, PAPEL, VIDRO, METAL, ELETRONICO
    pesoKg: number;
}

const PONTOS_POR_COLETA = 10;
const PONTOS_POR_KG = 1;

/** RF13: Regra-10 pontos por coleta concluída + 1 ponto por kg (arredondado para baixo). */

export function calcularPontos(itens: ItemPontuacao[]): number {
    let pesoTotal = 0;
    for(const item of itens){
        pesoTotal += item.pesoKg;
    }
    return Math.floor(PONTOS_POR_COLETA + pesoTotal * PONTOS_POR_KG);
}