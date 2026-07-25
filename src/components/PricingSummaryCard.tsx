import React from 'react';
import { TrendingUp, DollarSign, PieChart, ShieldAlert, CheckCircle2, Percent, Calculator, HelpCircle } from 'lucide-react';
import { Product, PricingCalculation, MarginType } from '../types';
import { formatCurrency, formatPercent } from '../lib/calculations';

interface PricingSummaryCardProps {
  product: Product;
  calculation: PricingCalculation;
  onMarginChange: (margin: number) => void;
  onMarginTypeChange: (type: MarginType) => void;
  onCustomPriceChange: (price: number | undefined) => void;
}

export const PricingSummaryCard: React.FC<PricingSummaryCardProps> = ({
  product,
  calculation,
  onMarginChange,
  onMarginTypeChange,
  onCustomPriceChange,
}) => {
  const isTarget50 = product.targetMarginPercent === 50;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5 text-slate-100">
      
      {/* Header Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Formação de Preço & Margem</h3>
            <p className="text-xs text-slate-400">Resumo financeiro e lucratividade por unidade</p>
          </div>
        </div>

        {isTarget50 && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Margem de 50%
          </div>
        )}
      </div>

      {/* Main Suggested Selling Price Highlight Box */}
      <div className="bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-5 relative overflow-hidden shadow-lg shadow-emerald-950/40">
        <div className="absolute top-0 right-0 p-3 opacity-10 text-emerald-400">
          <DollarSign className="w-28 h-28" />
        </div>

        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Preço Final Sugerido
            </span>
            <span className="text-xs text-slate-400 font-mono">
              / {product.targetUnitQuantity || 1} {product.unitOfMeasure || 'unid'}
            </span>
          </div>

          <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {formatCurrency(calculation.suggestedPrice)}
          </div>

          {/* Custom Price override option */}
          <div className="pt-2 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2 border-t border-emerald-500/20">
            <span className="text-slate-400">
              Custo Base de Produção: <strong className="text-slate-200">{formatCurrency(calculation.totalBaseCost)}</strong>
            </span>
            <span className="text-emerald-400 font-bold">
              Lucro Líquido: {formatCurrency(calculation.netProfitAmount)} ({formatPercent(calculation.netProfitMarginPercent)})
            </span>
          </div>
        </div>
      </div>

      {/* Target Margin Controls */}
      <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <Percent className="w-4 h-4 text-emerald-400" />
            Margem de Lucro Desejada (%)
          </label>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onMarginChange(50)}
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-all ${
                product.targetMarginPercent === 50
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Fixar 50%
            </button>
            <input
              type="number"
              min="0"
              max="95"
              step="1"
              value={product.targetMarginPercent}
              onChange={(e) => onMarginChange(parseFloat(e.target.value) || 0)}
              className="w-20 px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-sm font-bold text-center text-emerald-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Margin Type Selector (Margem sobre Venda vs Markup) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onMarginTypeChange('margin_on_sales')}
            className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
              product.marginType === 'margin_on_sales'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 font-semibold'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-bold flex items-center gap-1">
              Margem sobre a Venda
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
              Lucro % calculado em relação ao Preço Final de Venda
            </p>
          </button>

          <button
            type="button"
            onClick={() => onMarginTypeChange('markup_on_cost')}
            className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
              product.marginType === 'markup_on_cost'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 font-semibold'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="font-bold flex items-center gap-1">
              Markup sobre o Custo
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
              Adiciona % diretamente sobre o Custo Base
            </p>
          </button>
        </div>

        {/* Informative Explanation Box */}
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-start gap-2.5">
          <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px]">
            {product.marginType === 'margin_on_sales' ? (
              <span>
                <strong>Entendendo a Margem sobre Venda ({product.targetMarginPercent}%):</strong> Se o produto for vendido por {formatCurrency(calculation.suggestedPrice)}, o lucro líquido de {formatCurrency(calculation.netProfitAmount)} representará exatamente {formatPercent(calculation.netProfitMarginPercent)} do valor pago pelo cliente.
              </span>
            ) : (
              <span>
                <strong>Entendendo o Markup ({product.targetMarginPercent}%):</strong> O preço final é calculado adicionando {product.targetMarginPercent}% ao custo total de {formatCurrency(calculation.totalBaseCost)}, acrescido de impostos/taxas.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Financial Breakdown Table */}
      <div className="space-y-2 pt-1 text-xs">
        <h4 className="font-semibold text-slate-300 text-xs tracking-wider uppercase flex items-center gap-1.5">
          <PieChart className="w-3.5 h-3.5 text-emerald-400" /> Detalhamento de Composição do Preço
        </h4>

        <div className="bg-slate-950 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          
          <div className="p-2.5 flex justify-between items-center text-slate-300">
            <span>(+) Matérias-Primas e Insumos</span>
            <span className="font-mono font-medium">{formatCurrency(calculation.totalMaterialCost)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center text-slate-300">
            <span>(+) Mão de Obra Direta</span>
            <span className="font-mono font-medium">{formatCurrency(calculation.totalLaborCost)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center text-slate-300">
            <span>(+) Custos Variáveis / Embalagens</span>
            <span className="font-mono font-medium">{formatCurrency(calculation.totalVariableCost)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center bg-slate-900/60 font-semibold text-slate-200">
            <span>(=) Subtotal Custos Diretos</span>
            <span className="font-mono">{formatCurrency(calculation.totalDirectCostSum)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center text-slate-300">
            <span>(+) Rateio de Custo Fixo ({product.fixedCostAllocationPercent || 0}%)</span>
            <span className="font-mono text-slate-300">{formatCurrency(calculation.fixedCostAmount)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center bg-slate-900 font-bold text-slate-100 border-t border-slate-700/80">
            <span>(=) Custo Total do Produto</span>
            <span className="font-mono text-emerald-400">{formatCurrency(calculation.totalBaseCost)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center text-slate-400">
            <span>(-) Impostos, Comissões e Taxas ({calculation.totalFeesPercent}%)</span>
            <span className="font-mono text-amber-400">-{formatCurrency(calculation.totalFeesAmount)}</span>
          </div>

          <div className="p-2.5 flex justify-between items-center bg-emerald-950/40 text-emerald-300 font-bold">
            <span>(=) LUCRO LÍQUIDO FINAL</span>
            <span className="font-mono text-sm">{formatCurrency(calculation.netProfitAmount)}</span>
          </div>

        </div>
      </div>

      {/* Manual Custom Price Input Optional */}
      <div className="pt-2 border-t border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <label className="text-slate-400 font-medium">Preço Praticado Manual (opcional)</label>
          {product.customPrice ? (
            <button
              onClick={() => onCustomPriceChange(undefined)}
              className="text-[11px] text-emerald-400 hover:underline"
            >
              Usar preço sugerido ({formatCurrency(calculation.suggestedPrice)})
            </button>
          ) : null}
        </div>
        <input
          type="number"
          step="0.01"
          placeholder={`Preço calculado: ${formatCurrency(calculation.suggestedPrice)}`}
          value={product.customPrice || ''}
          onChange={(e) => onCustomPriceChange(e.target.value ? parseFloat(e.target.value) : undefined)}
          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
        />
      </div>

    </div>
  );
};
