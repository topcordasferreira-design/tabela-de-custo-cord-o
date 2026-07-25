import React from 'react';
import { PricingCalculation } from '../types';
import { formatCurrency, formatPercent } from '../lib/calculations';

interface CostChartProps {
  calculation: PricingCalculation;
}

export const CostChart: React.FC<CostChartProps> = ({ calculation }) => {
  const price = calculation.effectivePrice || 1;
  
  const directPct = Math.min(100, Math.max(0, (calculation.totalDirectCostSum / price) * 100));
  const fixedPct = Math.min(100, Math.max(0, (calculation.fixedCostAmount / price) * 100));
  const feesPct = Math.min(100, Math.max(0, (calculation.totalFeesAmount / price) * 100));
  const profitPct = Math.max(0, (calculation.netProfitAmount / price) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 text-slate-100">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Distribuição Percentual do Preço Final
        </h4>
        <span className="text-xs font-semibold text-emerald-400">
          Total: {formatCurrency(price)}
        </span>
      </div>

      {/* Visual Stacked Progress Bar */}
      <div className="w-full h-5 bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
        <div
          style={{ width: `${directPct}%` }}
          className="bg-blue-500 h-full rounded-l-full transition-all duration-500"
          title={`Custos Diretos: ${formatPercent(directPct)}`}
        />
        <div
          style={{ width: `${fixedPct}%` }}
          className="bg-purple-500 h-full transition-all duration-500"
          title={`Rateio Fixo: ${formatPercent(fixedPct)}`}
        />
        <div
          style={{ width: `${feesPct}%` }}
          className="bg-amber-500 h-full transition-all duration-500"
          title={`Impostos e Taxas: ${formatPercent(feesPct)}`}
        />
        <div
          style={{ width: `${profitPct}%` }}
          className="bg-emerald-500 h-full rounded-r-full transition-all duration-500"
          title={`Lucro Líquido: ${formatPercent(profitPct)}`}
        />
      </div>

      {/* Legend Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
        
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-blue-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            <span>Custos Diretos</span>
          </div>
          <p className="font-mono text-slate-200 font-bold">{formatCurrency(calculation.totalDirectCostSum)}</p>
          <p className="text-[10px] text-slate-400">{formatPercent(directPct)} do preço</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-purple-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
            <span>Rateio Custos Fixos</span>
          </div>
          <p className="font-mono text-slate-200 font-bold">{formatCurrency(calculation.fixedCostAmount)}</p>
          <p className="text-[10px] text-slate-400">{formatPercent(fixedPct)} do preço</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>Impostos e Taxas</span>
          </div>
          <p className="font-mono text-slate-200 font-bold">{formatCurrency(calculation.totalFeesAmount)}</p>
          <p className="text-[10px] text-slate-400">{formatPercent(feesPct)} do preço</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-emerald-500/30 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span>Lucro Líquido</span>
          </div>
          <p className="font-mono text-emerald-400 font-extrabold">{formatCurrency(calculation.netProfitAmount)}</p>
          <p className="text-[10px] text-emerald-300 font-semibold">{formatPercent(profitPct)} do preço</p>
        </div>

      </div>
    </div>
  );
};
