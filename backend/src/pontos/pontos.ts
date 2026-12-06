export interface ItemPontuacao {
    codigo: string;   // PLASTICO, PAPEL, VIDRO, METAL, ELETRONICO
    pesoKg: number;
}

/**
 * Calcula os pontos de uma coleta concluída.
 * Deve retornar um número inteiro maior ou igual a zero.
 *
 * TODO RF13 (Myrla): substituir pela regra de pontuação definitiva.
 */
export function calcularPontos(itens: ItemPontuacao[]): number {
    void itens;
    return 0;
}