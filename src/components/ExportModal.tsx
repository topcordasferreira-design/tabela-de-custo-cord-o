import React from 'react';
import { X, Printer, Download, Calculator, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';
import { calculateProductPricing, formatCurrency, formatPercent } from '../lib/calculations';

interface ExportModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ product, onClose }) => {
  if (!product) return null;

  const calc = calculateProductPricing(product);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900 print:hidden">
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-base">Ficha de Custos e Formação de Preço</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-8 overflow-y-auto space-y-6 bg-slate-950 text-slate-100 print:bg-white print:text-slate-900 print:p-0">
          
          {/* Header */}
          <div className="border-b border-slate-800 print:border-slate-300 pb-4 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-white print:text-slate-900">{product.name}</h1>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Código: {product.code || 'N/A'} | Categoria: {product.category || 'Geral'} | Lote: {product.targetUnitQuantity} {product.unitOfMeasure}
              </p>
              {product.description && (
                <p className="text-xs text-slate-400 print:text-slate-600 mt-1">{product.description}</p>
              )}
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-400 print:text-emerald-700 font-bold uppercase block">
                Preço Final Sugerido
              </span>
              <span className="text-2xl font-extrabold text-emerald-400 print:text-emerald-700 font-mono">
                {formatCurrency(calc.suggestedPrice)}
              </span>
            </div>
          </div>

          {/* Cost Items Table */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase text-slate-400 print:text-slate-700 tracking-wider">
              1. Composição de Insumos e Custos Diretos
            </h3>
            <table className="w-full text-left text-xs border border-slate-800 print:border-slate-300 rounded-lg overflow-hidden">
              <thead className="bg-slate-900 print:bg-slate-100 text-slate-300 print:text-slate-800 font-bold">
                <tr>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300">Tipo</th>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300">Item</th>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300">Qtd</th>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300">Unidade</th>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300">Custo Unit.</th>
                  <th className="p-2 border-b border-slate-800 print:border-slate-300 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                {product.costItems.map((item) => (
                  <tr key={item.id}>
                    <td className="p-2 capitalize font-medium text-slate-400 print:text-slate-600">
                      {item.category === 'material' ? 'Matéria-Prima' : item.category === 'labor' ? 'Mão de Obra' : 'Outro'}
                    </td>
                    <td className="p-2 font-semibold text-slate-200 print:text-slate-800">{item.name}</td>
                    <td className="p-2 font-mono">{item.quantity}</td>
                    <td className="p-2">{item.unit}</td>
                    <td className="p-2 font-mono">{formatCurrency(item.unitCost)}</td>
                    <td className="p-2 font-mono font-bold text-right">{formatCurrency(item.quantity * item.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Math Summary */}
          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            
            <div className="space-y-1.5 bg-slate-900 print:bg-slate-50 p-4 rounded-xl border border-slate-800 print:border-slate-200">
              <h4 className="font-bold text-slate-300 print:text-slate-800 uppercase text-[11px]">Resumo de Custos</h4>
              <div className="flex justify-between text-slate-400 print:text-slate-600">
                <span>Subtotal Custos Diretos:</span>
                <span className="font-mono">{formatCurrency(calc.totalDirectCostSum)}</span>
              </div>
              <div className="flex justify-between text-slate-400 print:text-slate-600">
                <span>Rateio Custos Fixos ({product.fixedCostAllocationPercent}%):</span>
                <span className="font-mono">{formatCurrency(calc.fixedCostAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-200 print:text-slate-900 border-t border-slate-800 print:border-slate-200 pt-1">
                <span>Custo Base Total:</span>
                <span className="font-mono">{formatCurrency(calc.totalBaseCost)}</span>
              </div>
            </div>

            <div className="space-y-1.5 bg-slate-900 print:bg-slate-50 p-4 rounded-xl border border-slate-800 print:border-slate-200">
              <h4 className="font-bold text-slate-300 print:text-slate-800 uppercase text-[11px]">Margem de Lucro & Retorno</h4>
              <div className="flex justify-between text-slate-400 print:text-slate-600">
                <span>Margem Alvo Aplicada:</span>
                <span className="font-bold text-emerald-400 print:text-emerald-700">{product.targetMarginPercent}%</span>
              </div>
              <div className="flex justify-between text-slate-400 print:text-slate-600">
                <span>Deduções (Impostos/Taxas):</span>
                <span className="font-mono">{calc.totalFeesPercent}% ({formatCurrency(calc.totalFeesAmount)})</span>
              </div>
              <div className="flex justify-between font-bold text-emerald-400 print:text-emerald-700 border-t border-slate-800 print:border-slate-200 pt-1">
                <span>Lucro Líquido Real:</span>
                <span className="font-mono">{formatCurrency(calc.netProfitAmount)} ({formatPercent(calc.netProfitMarginPercent)})</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
