import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Package, DollarSign, Percent, Sparkles, Layers, Clock, AlertCircle } from 'lucide-react';
import { Product, CostItem, CostCategory, MarginType } from '../types';
import { calculateProductPricing, formatCurrency } from '../lib/calculations';

interface ProductFormProps {
  initialProduct?: Product | null;
  onSave: (product: Product) => void;
  onCancel?: () => void;
  isSaving?: boolean;
  onUpdateDraft?: (product: Product) => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialProduct,
  onSave,
  onCancel,
  isSaving,
  onUpdateDraft,
}) => {
  const [product, setProduct] = useState<Product>(() => {
    if (initialProduct) return { ...initialProduct };
    return {
      id: `prod-${Date.now()}`,
      name: '',
      code: '',
      category: '',
      description: '',
      targetUnitQuantity: 1,
      unitOfMeasure: 'unidade',
      taxRatePercent: 6,
      salesCommissionPercent: 0,
      cardFeePercent: 3.5,
      fixedCostAllocationPercent: 10,
      targetMarginPercent: 50, // 50% requested default
      marginType: 'margin_on_sales',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      costItems: [
        {
          id: `item-${Date.now()}-1`,
          name: 'Insumo / Matéria-Prima Principal',
          category: 'material',
          quantity: 1,
          unit: 'unid',
          unitCost: 10.00,
          totalCost: 10.00,
        },
      ],
    };
  });

  useEffect(() => {
    if (initialProduct) {
      setProduct({ ...initialProduct });
    }
  }, [initialProduct]);

  // Propagate draft updates to parent container for real-time pricing cards
  const handleProductChange = (updated: Product) => {
    setProduct(updated);
    if (onUpdateDraft) {
      onUpdateDraft(updated);
    }
  };

  const handleAddCostItem = (category: CostCategory = 'material') => {
    const newItem: CostItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: category === 'labor' ? 'Mão de Obra de Produção' : category === 'variable' ? 'Embalagem / Etiqueta' : 'Novo Insumo',
      category,
      quantity: 1,
      unit: category === 'labor' ? 'horas' : 'unid',
      unitCost: 5.00,
      totalCost: 5.00,
    };
    const updated = {
      ...product,
      costItems: [...product.costItems, newItem],
    };
    handleProductChange(updated);
  };

  const handleUpdateCostItem = (id: string, fields: Partial<CostItem>) => {
    const updatedItems = product.costItems.map(item => {
      if (item.id !== id) return item;
      const updated = { ...item, ...fields };
      const qty = Math.max(0, updated.quantity || 0);
      const uCost = Math.max(0, updated.unitCost || 0);
      updated.totalCost = qty * uCost;
      return updated;
    });

    handleProductChange({
      ...product,
      costItems: updatedItems,
    });
  };

  const handleRemoveCostItem = (id: string) => {
    handleProductChange({
      ...product,
      costItems: product.costItems.filter(i => i.id !== id),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.name.trim()) {
      alert('Por favor, informe o nome do produto.');
      return;
    }
    onSave(product);
  };

  const calculation = calculateProductPricing(product);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* 1. DADOS BÁSICOS DO PRODUTO */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-800">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Informações do Produto</h3>
            <p className="text-xs text-slate-400">Identificação e rendimento da produção</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="sm:col-span-2">
            <label className="block text-slate-300 font-semibold mb-1">Nome do Produto *</label>
            <input
              type="text"
              required
              placeholder="Ex: Bolo de Chocolate, Camiseta Algodão..."
              value={product.name}
              onChange={(e) => handleProductChange({ ...product, name: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Código / SKU</label>
            <input
              type="text"
              placeholder="Ex: PRD-001"
              value={product.code || ''}
              onChange={(e) => handleProductChange({ ...product, code: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
            <input
              type="text"
              placeholder="Ex: Confeitaria, Vestuário..."
              value={product.category || ''}
              onChange={(e) => handleProductChange({ ...product, category: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Rendimento (Quantidade)</label>
            <input
              type="number"
              min="0.01"
              step="any"
              value={product.targetUnitQuantity}
              onChange={(e) => handleProductChange({ ...product, targetUnitQuantity: parseFloat(e.target.value) || 1 })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Unidade de Medida</label>
            <select
              value={product.unitOfMeasure}
              onChange={(e) => handleProductChange({ ...product, unitOfMeasure: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="unidade">Unidade (unid)</option>
              <option value="kg">Quilograma (kg)</option>
              <option value="g">Grama (g)</option>
              <option value="litro">Litro (L)</option>
              <option value="ml">Mililitro (ml)</option>
              <option value="metros">Metros (m)</option>
              <option value="pacote">Pacote / Lote</option>
              <option value="horas">Horas</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-slate-300 font-semibold mb-1">Descrição / Observações</label>
            <input
              type="text"
              placeholder="Detalhes adicionais da receita, ficha técnica..."
              value={product.description || ''}
              onChange={(e) => handleProductChange({ ...product, description: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* 2. TABELA DE CUSTOS DIRETOS (INSUMOS, MÃO DE OBRA E VARIÁVEIS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100">Tabela de Custos Diretos</h3>
              <p className="text-xs text-slate-400">Insumos, matérias-primas, mão de obra e embalagens</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddCostItem('material')}
              className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Insumo/Matéria-prima
            </button>
            <button
              type="button"
              onClick={() => handleAddCostItem('labor')}
              className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all"
            >
              <Clock className="w-3.5 h-3.5" /> Mão de Obra
            </button>
            <button
              type="button"
              onClick={() => handleAddCostItem('variable')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Outro Custo
            </button>
          </div>
        </div>

        {/* Cost Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold">
              <tr>
                <th className="py-2.5 px-3">Tipo</th>
                <th className="py-2.5 px-3 min-w-[180px]">Item / Descrição</th>
                <th className="py-2.5 px-3 w-24">Qtd Usada</th>
                <th className="py-2.5 px-3 w-28">Unidade</th>
                <th className="py-2.5 px-3 w-32">Custo Unitário (R$)</th>
                <th className="py-2.5 px-3 w-32 text-right">Custo Total (R$)</th>
                <th className="py-2.5 px-3 w-10 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {product.costItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                    Nenhum item adicionado. Clique nos botões acima para cadastrar matérias-primas e custos.
                  </td>
                </tr>
              ) : (
                product.costItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/40 transition-colors">
                    
                    {/* Category Selector */}
                    <td className="py-2 px-3">
                      <select
                        value={item.category}
                        onChange={(e) => handleUpdateCostItem(item.id, { category: e.target.value as CostCategory })}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border bg-slate-900 focus:outline-none ${
                          item.category === 'material'
                            ? 'text-blue-300 border-blue-500/30'
                            : item.category === 'labor'
                            ? 'text-purple-300 border-purple-500/30'
                            : 'text-amber-300 border-amber-500/30'
                        }`}
                      >
                        <option value="material">Matéria-Prima</option>
                        <option value="labor">Mão de Obra</option>
                        <option value="variable">Embalagem/Variável</option>
                        <option value="overhead">Indireto/Outro</option>
                      </select>
                    </td>

                    {/* Name */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        placeholder="Nome do insumo ou serviço..."
                        value={item.name}
                        onChange={(e) => handleUpdateCostItem(item.id, { name: e.target.value })}
                        className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </td>

                    {/* Quantity */}
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleUpdateCostItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </td>

                    {/* Unit */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        placeholder="kg, g, unid..."
                        value={item.unit}
                        onChange={(e) => handleUpdateCostItem(item.id, { unit: e.target.value })}
                        className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </td>

                    {/* Unit Cost */}
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitCost}
                        onChange={(e) => handleUpdateCostItem(item.id, { unitCost: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </td>

                    {/* Subtotal */}
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-200">
                      {formatCurrency(item.quantity * item.unitCost)}
                    </td>

                    {/* Delete */}
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveCostItem(item.id)}
                        className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Total Direct Costs Footer Summary */}
        <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs">
          <span className="text-slate-400">Total de Custos Diretos (Insumos + Mão de Obra):</span>
          <span className="text-sm font-bold font-mono text-emerald-400">
            {formatCurrency(calculation.totalDirectCostSum)}
          </span>
        </div>

      </div>

      {/* 3. CUSTOS INDIRETOS, IMPOSTOS E TAXAS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        
        <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-800">
          <div className="p-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Custos Indiretos, Taxas & Impostos</h3>
            <p className="text-xs text-slate-400">Rateio de despesas fixas, impostos e comissões</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Rateio de Custo Fixo (%)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.5"
                value={product.fixedCostAllocationPercent}
                onChange={(e) => handleProductChange({ ...product, fixedCostAllocationPercent: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Aluguel, luz, água (aprox. 10%)</p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Imposto de Venda - Simples (%)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={product.taxRatePercent}
              onChange={(e) => handleProductChange({ ...product, taxRatePercent: parseFloat(e.target.value) || 0 })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Simples Nacional ou MEI</p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Comissão de Venda (%)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={product.salesCommissionPercent}
              onChange={(e) => handleProductChange({ ...product, salesCommissionPercent: parseFloat(e.target.value) || 0 })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Comissão vendedor ou iFood/App</p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Taxa de Cartão / Maquininha (%)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={product.cardFeePercent}
              onChange={(e) => handleProductChange({ ...product, cardFeePercent: parseFloat(e.target.value) || 0 })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Taxa de transação débito/crédito</p>
          </div>

        </div>

      </div>

      {/* Save Action Bar */}
      <div className="flex items-center justify-between pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Cancelar
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="ml-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Salvando no Supabase...' : 'Salvar Tabela de Custos'}</span>
        </button>
      </div>

    </form>
  );
};
