export interface ColetaDisponivel {
    id: number;
    logradouro: string;
    numero: string;
    bairro: string;
    dataHoraPreferida: string;
    materiais: { material: { nome: string } }[];
}

export interface ColetaAceita {
    id: number;
    logradouro: string;
    numero: string;
    complemento: string | null;
    bairro: string;
    dataHoraPreferida: string;
    observacoes: string | null;
    morador: { nome: string };
    materiais: { materialId: number; material: { nome: string } }[];
}

export function formatarData(iso: string) {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
