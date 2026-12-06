import { calcularPontos } from './pontos.js';

describe('calcularPontos', () => {
    it('dá 10 pontos de base mais 1 por kg', () => {
        const pontos = calcularPontos([
            { codigo: 'PLASTICO', pesoKg: 3 },
            { codigo: 'PAPEL', pesoKg: 2 },
        ]);
        expect(pontos).toBe(15);
    });

    it('arredonda o peso quebrado para baixo', () => {
        const pontos = calcularPontos([{ codigo: 'VIDRO', pesoKg: 2.7 }]);
        expect(pontos).toBe(12);
    });

    it('coleta sem itens ganha só a base', () => {
        const pontos = calcularPontos([]);
        expect(pontos).toBe(10);
    });
});