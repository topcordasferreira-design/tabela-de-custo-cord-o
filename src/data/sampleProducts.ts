import { Product } from '../types';

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'sample-001',
    name: 'Bolo de Chocolate Artesanal (1kg)',
    code: 'BOL-CHOC-01',
    category: 'Confeitaria',
    description: 'Bolo artesanal com ganache de chocolate meio amargo e confeitos especiais. Rendimento 1kg.',
    targetUnitQuantity: 1,
    unitOfMeasure: 'kg',
    taxRatePercent: 6, // Simples Nacional
    salesCommissionPercent: 5, // Vendedor / App
    cardFeePercent: 3.5, // Taxa de cartão débito/crédito
    fixedCostAllocationPercent: 10, // Aluguel, gás, água, luz
    targetMarginPercent: 50, // 50% Margem de Lucro solicitada
    marginType: 'margin_on_sales',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncedToSupabase: false,
    costItems: [
      {
        id: 'c1',
        name: 'Farinha de Trigo Especial',
        category: 'material',
        quantity: 0.35, // 350g
        unit: 'kg',
        unitCost: 6.50, // R$6.50/kg -> R$2.28
        totalCost: 2.28,
      },
      {
        id: 'c2',
        name: 'Chocolate Meio Amargo 70%',
        category: 'material',
        quantity: 0.30, // 300g
        unit: 'kg',
        unitCost: 48.00, // R$48.00/kg -> R$14.40
        totalCost: 14.40,
      },
      {
        id: 'c3',
        name: 'Ovos caipiras frescos',
        category: 'material',
        quantity: 6,
        unit: 'unid',
        unitCost: 0.85, // R$0.85 cada -> R$5.10
        totalCost: 5.10,
      },
      {
        id: 'c4',
        name: 'Manteiga Extra sem sal',
        category: 'material',
        quantity: 0.20, // 200g
        unit: 'kg',
        unitCost: 38.00, // -> R$7.60
        totalCost: 7.60,
      },
      {
        id: 'c5',
        name: 'Açúcar Refinado e Cacau em Pó',
        category: 'material',
        quantity: 0.25,
        unit: 'kg',
        unitCost: 12.00, // -> R$3.00
        totalCost: 3.00,
      },
      {
        id: 'c6',
        name: 'Mão de Obra do Confeiteiro',
        category: 'labor',
        quantity: 1.5, // 1h 30m
        unit: 'horas',
        unitCost: 18.00, // R$18/h -> R$27.00
        totalCost: 27.00,
      },
      {
        id: 'c7',
        name: 'Embalagem Reforçada com Laço',
        category: 'variable',
        quantity: 1,
        unit: 'unid',
        unitCost: 4.50,
        totalCost: 4.50,
      },
    ],
  },
  {
    id: 'sample-002',
    name: 'Camiseta Algodão Egípcio Estampada',
    code: 'CAM-ALG-02',
    category: 'Vestuário',
    description: 'Camiseta 100% algodão egípcio com estampa em silk-screen frente e costas.',
    targetUnitQuantity: 1,
    unitOfMeasure: 'unidade',
    taxRatePercent: 4.5,
    salesCommissionPercent: 8,
    cardFeePercent: 3.0,
    fixedCostAllocationPercent: 12,
    targetMarginPercent: 50,
    marginType: 'margin_on_sales',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncedToSupabase: false,
    costItems: [
      {
        id: 'm1',
        name: 'Tecido Algodão Egípcio',
        category: 'material',
        quantity: 0.8,
        unit: 'metros',
        unitCost: 28.00,
        totalCost: 22.40,
      },
      {
        id: 'm2',
        name: 'Tinta Silk Screen & Emulsão',
        category: 'material',
        quantity: 1,
        unit: 'unid',
        unitCost: 3.50,
        totalCost: 3.50,
      },
      {
        id: 'm3',
        name: 'Etiqueta de Marca & Composição',
        category: 'material',
        quantity: 1,
        unit: 'unid',
        unitCost: 0.80,
        totalCost: 0.80,
      },
      {
        id: 'm4',
        name: 'Corte, Costura & Acabamento',
        category: 'labor',
        quantity: 0.5,
        unit: 'horas',
        unitCost: 24.00,
        totalCost: 12.00,
      },
      {
        id: 'm5',
        name: 'Embalagem Plástica Ziplock',
        category: 'variable',
        quantity: 1,
        unit: 'unid',
        unitCost: 1.20,
        totalCost: 1.20,
      },
    ],
  }
];
