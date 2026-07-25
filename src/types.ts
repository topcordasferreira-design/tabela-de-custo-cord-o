export type CostCategory = 'material' | 'labor' | 'variable' | 'overhead';

export interface CostItem {
  id: string;
  name: string;
  category: CostCategory;
  quantity: number;
  unit: string;
  unitCost: number; // Cost per unit
  totalCost: number; // calculated: quantity * unitCost
}

export type MarginType = 'margin_on_sales' | 'markup_on_cost';

export interface Product {
  id: string;
  name: string;
  code?: string;
  category?: string;
  description?: string;
  targetUnitQuantity: number; // e.g. 1 unit, 1kg, 100 batch
  unitOfMeasure: string;
  
  // Cost items
  costItems: CostItem[];
  
  // Percentage / Extra Fees
  taxRatePercent: number; // e.g. 6% Simples Nacional
  salesCommissionPercent: number; // e.g. 5%
  cardFeePercent: number; // e.g. 3.5%
  fixedCostAllocationPercent: number; // e.g. 10%
  
  // Target Profit Margin
  targetMarginPercent: number; // default 50%
  marginType: MarginType; // 'margin_on_sales' (Margem de Lucro) or 'markup_on_cost' (Markup)
  
  // Override / Final Custom Price if user chooses manually
  customPrice?: number;
  
  createdAt: string;
  updatedAt: string;
  syncedToSupabase?: boolean;
}

export interface PricingCalculation {
  totalDirectCost: number;
  totalLaborCost: number;
  totalVariableCost: number;
  totalMaterialCost: number;
  totalDirectCostSum: number;
  
  fixedCostAmount: number;
  totalBaseCost: number; // Direct Costs + Fixed Allocation
  
  // Suggested Price
  suggestedPrice: number;
  effectivePrice: number;
  
  // Fees
  taxAmount: number;
  commissionAmount: number;
  cardFeeAmount: number;
  totalFeesAmount: number;
  totalFeesPercent: number;
  
  // Profit
  netProfitAmount: number;
  netProfitMarginPercent: number; // Net profit / Effective Price
  markupRealPercent: number; // Net profit / Total Base Cost
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}
