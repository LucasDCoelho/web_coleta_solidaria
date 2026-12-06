export interface ImpactoPorMaterial {
  codigo: string;
  nome: string;
  pesoKg: number;
  co2EvitadoKg: number;
}

export interface Impacto {
  totalKg: number;
  co2EvitadoKg: number;
  pontos: number;
  porMaterial: ImpactoPorMaterial[];
}