import { PrismaClient, TipoPonto } from '@prisma/client';

const prisma = new PrismaClient();

/*
 * Fatores de CO2 (campo fator_co2): kg de CO2e evitado por kg reciclado.
 *
 * Fonte: EPA, WARM (Waste Reduction Model) v16, dez/2023, EPA-530-R-23-018,
 * "Management Practices Chapters", Exhibit 2-2 (Emission Factor for Recycling,
 * MTCO2E por short ton). Conversão: x 1000 / 907,185 = x 1,1023 (kg/kg).
 *
 *   PLASTICO    Mixed Plastics                      0,93  -> 1,025
 *   PAPEL       Mixed Paper (primarily residential) 3,55  -> 3,913
 *   VIDRO       Glass                               0,28  -> 0,309
 *   METAL       Mixed Metals                        4,39  -> 4,839
 *   ELETRONICO  Mixed Electronics                   0,90  -> 0,992
 *
 * Limitações (para a arguição): são médias dos EUA, não do Brasil; o valor do
 * papel inclui o efeito de armazenamento de carbono em florestas; e foi usada
 * só a coluna "Net Recycling", sem descontar o cenário de aterro.
 */
const materiais = [
  {
    codigo: 'PLASTICO',
    nome: 'Plástico',
    icone: 'cup-soda',
    descricao:
      'Garrafas PET, embalagens de produtos de limpeza e higiene, potes, copos e sacolas plásticas.',
    comoSeparar:
      'Esvazie, enxágue rapidamente e deixe escorrer. Amasse as garrafas para ocupar menos espaço e mantenha as tampas.',
    naoAceito:
      'Embalagens com muita gordura ou resto de comida, fraldas e materiais hospitalares.',
    fatorCo2: '1.025',
  },
  {
    codigo: 'PAPEL',
    nome: 'Papel e papelão',
    icone: 'file-text',
    descricao:
      'Jornais, revistas, folhas de caderno, caixas de papelão e embalagens de papel.',
    comoSeparar:
      'Mantenha seco e limpo. Desmonte e dobre as caixas de papelão.',
    naoAceito:
      'Papel engordurado ou molhado, papel higiênico, guardanapos usados, papel carbono e etiquetas adesivas.',
    fatorCo2: '3.913',
  },
  {
    codigo: 'VIDRO',
    nome: 'Vidro',
    icone: 'wine',
    descricao: 'Garrafas, potes e frascos de vidro.',
    comoSeparar:
      'Enxágue e retire as tampas. Embrulhe cacos em jornal ou coloque em caixa fechada e avise que há vidro quebrado.',
    naoAceito:
      'Espelhos, vidros de janela e de box, cerâmica, porcelana, lâmpadas e tubos de TV.',
    fatorCo2: '0.309',
  },
  {
    codigo: 'METAL',
    nome: 'Metal',
    icone: 'container',
    descricao:
      'Latas de alumínio e de aço (refrigerante, cerveja, conservas), tampas de metal, panelas e utensílios velhos.',
    comoSeparar:
      'Esvazie e enxágue as latas. Amasse as de alumínio. Não precisa tirar o rótulo.',
    naoAceito:
      'Latas de tinta, verniz ou solvente, aerossóis com conteúdo, pilhas e baterias.',
    fatorCo2: '4.839',
  },
  {
    codigo: 'ELETRONICO',
    nome: 'Eletrônicos',
    icone: 'cpu',
    descricao:
      'Celulares, carregadores, teclados, mouses, computadores, rádios, TVs e pequenos eletrodomésticos.',
    comoSeparar:
      'Entregue o aparelho inteiro, sem desmontar. Retire pilhas e baterias e apague seus dados pessoais antes.',
    naoAceito:
      'Pilhas e baterias soltas, lâmpadas e aparelhos com vazamento.',
    fatorCo2: '0.992',
  },
];

/*
 * Pontos de coleta de Fortaleza.
 * Só entram dados que a equipe confirmou. Conferir endereço, telefone e
 * horário em fonte oficial (site, Instagram, ligação) antes de preencher.
 */
const pontos = [
  {
    nome: 'SOCRELP - Sociedade Comunitária de Reciclagem de Lixo do Pirambu',
    tipo: TipoPonto.COOPERATIVA,
    endereco: 'Rua Costa Matos, 8A', // fonte: Unifor (ação ECOnemo, 2022)
    bairro: 'Jacarecanga',
    telefone: null,
    horario: null,
    materiaisAceitos: null,
    site: null,
  },
  {
    nome: 'CATPICI',
    tipo: TipoPonto.COOPERATIVA,
    endereco: 'Rua Joaquim Manuel de Macedo, 129',
    bairro: 'Pici',
    telefone: '(85) 98501-8340',
    horario: 'segunda a sábado, das 8h às 12h e das 14h às 17h',
    materiaisAceitos: null,
    site: null,
  },
  // TODO equipe: completar com outras associações/ecopontos de Fortaleza
];

async function main() {
  // materiais: upsert pelo código (a tabela é referenciada por coleta_materiais)
  for (const m of materiais) {
    await prisma.material.upsert({
      where: { codigo: m.codigo },
      update: m,
      create: m,
    });
  }

  // pontos_coleta: ninguém referencia, então dá para recriar a cada seed
  await prisma.pontoColeta.deleteMany();
  await prisma.pontoColeta.createMany({ data: pontos });

  console.log(`Seed ok: ${materiais.length} materiais, ${pontos.length} pontos de coleta.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());