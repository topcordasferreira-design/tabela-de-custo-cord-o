import { Product, PricingCalculation } from '../types';

export function calculateProductPricing(product: Product): PricingCalculation {
  const materials = product.costItems.filter(i => i.category === 'material');
  const labor = product.costItems.filter(i => i.category === 'labor');
  const variables = product.costItems.filter(i => i.category === 'variable' || i.category === 'overhead');

  const totalMaterialCost = materials.reduce((acc, i) => acc + (i.quantity * i.unitCost), 0);
  const totalLaborCost = labor.reduce((acc, i) => acc + (i.quantity * i.unitCost), 0);
  const totalVariableCost = variables.reduce((acc, i) => acc + (i.quantity * i.unitCost), 0);

  const totalDirectCost = totalMaterialCost + totalLaborCost + totalVariableCost;

  // Fixed costs allocation as % of direct cost
  const fixedCostAllocationPercent = Math.max(0, product.fixedCostAllocationPercent || 0);
  const fixedCostAmount = totalDirectCost * (fixedCostAllocationPercent / 100);

  const totalBaseCost = totalDirectCost + fixedCostAmount;

  // Percentage fees
  const taxRatePercent = Math.max(0, product.taxRatePercent || 0);
  const salesCommissionPercent = Math.max(0, product.salesCommissionPercent || 0);
  const cardFeePercent = Math.max(0, product.cardFeePercent || 0);
  const totalFeesPercent = taxRatePercent + salesCommissionPercent + cardFeePercent;

  const targetMarginPercent = Math.max(0, product.targetMarginPercent ?? 50);

  let suggestedPrice = 0;

  if (product.marginType === 'margin_on_sales') {
    // Formula: Price = Cost / (1 - Margin% - Fees%)
    const denominatorPercent = 100 - targetMarginPercent - totalFeesPercent;
    if (denominatorPercent > 0) {
      suggestedPrice = totalBaseCost / (denominatorPercent / 100);
    } else {
      // Fallback if total margin + fees exceed 100%
      suggestedPrice = totalBaseCost * (1 + (targetMarginPercent / 100)) / Math.max(0.05, 1 - (totalFeesPercent / 100));
    }
  } else {
    // Markup formula: Price = Cost * (1 + Markup%) / (1 - Fees%)
    const baseWithMarkup = totalBaseCost * (1 + (targetMarginPercent / 100));
    const feeDenominator = 100 - totalFeesPercent;
    if (feeDenominator > 0) {
      suggestedPrice = baseWithMarkup / (feeDenominator / 100);
    } else {
      suggestedPrice = baseWithMarkup * 1.5;
    }
  }

  const effectivePrice = product.customPrice && product.customPrice > 0 
    ? product.customPrice 
    : suggestedPrice;

  // Calculate actual fee amounts based on effective price
  const taxAmount = effectivePrice * (taxRatePercent / 100);
  const commissionAmount = effectivePrice * (salesCommissionPercent / 100);
  const cardFeeAmount = effectivePrice * (cardFeePercent / 100);
  const totalFeesAmount = taxAmount + commissionAmount + cardFeeAmount;

  // Net Profit
  const netProfitAmount = effectivePrice - totalBaseCost - totalFeesAmount;
  const netProfitMarginPercent = effectivePrice > 0 ? (netProfitAmount / effectivePrice) * 100 : 0;
  const markupRealPercent = totalBaseCost > 0 ? (netProfitAmount / totalBaseCost) * 100 : 0;

  return {
    totalDirectCost,
    totalLaborCost,
    totalVariableCost,
    totalMaterialCost,
    totalDirectCostSum: totalDirectCost,
    fixedCostAmount,
    totalBaseCost,
    suggestedPrice,
    effectivePrice,
    taxAmount,
    commissionAmount,
    cardFeeAmount,
    totalFeesAmount,
    totalFeesPercent,
    netProfitAmount,
    netProfitMarginPercent,
    markupRealPercent,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value || 0) + '%';
}
