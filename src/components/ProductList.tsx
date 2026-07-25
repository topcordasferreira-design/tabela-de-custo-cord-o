import React, { useState } from 'react';
import { Search, Plus, Edit2, Copy, Trash2, Database, DollarSign, Filter, Sparkles, ArrowRight, Eye } from 'lucide-react';
import { Product } from '../types';
import { calculateProductPricing, formatCurrency, formatPercent } from '../lib/calculations';

interface ProductListProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDuplicateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onNewProduct: () => void;
  source: 'supabase' | 'local';
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  onSelectProduct,
  onEditProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onNewProduct,
  source,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = Array.from(
    new Set(products.map(p => p.category).filter(Boolean))
  ) as string[];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 text-slate-100">
      
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm text-slate-100">Produtos Precificados</h3>
            <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full font-mono">
              {filteredProducts.length}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {source === 'supabase' ? '🟢 Dados sincronizados do Supabase' : '🟡 Salvos no armazenamento local'}
          </p>
        </div>

        <button
          onClick={onNewProduct}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
        >
          <Plus className="w-3.5 h-3.5" /> Novo Produto
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">Todas Categorias</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Grid / Table */}
      {filteredProducts.length === 0 ? (
        <div className="p-8 text-center bg-slate-950 border border-slate-800/80 rounded-xl space-y-2">
          <p className="text-xs text-slate-400 font-medium">Nenhum produto encontrado.</p>
          <button
            onClick={onNewProduct}
            className="text-xs text-emerald-400 hover:underline font-semibold inline-flex items-center gap-1"
          >
            Cadastrar primeiro produto <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredProducts.map(prod => {
            const calc = calculateProductPricing(prod);

            return (
              <div
                key={prod.id}
                className="bg-slate-950 hover:bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 rounded-xl p-4 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                
                {/* Product Name & SKU */}
                <div className="space-y-1 max-w-sm">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-100 group-hover:text-emerald-400 transition-colors">
                      {prod.name}
                    </h4>
                    {prod.code && (
                      <span className="bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[10px] px-1.5 py-0.5 rounded">
                        {prod.code}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {prod.category && (
                      <span className="text-slate-400 bg-slate-900 px-2 py-0.5 rounded text-[11px]">
                        {prod.category}
                      </span>
                    )}
                    <span>{prod.targetUnitQuantity} {prod.unitOfMeasure}</span>
                  </div>
                </div>

                {/* Pricing Metrics */}
                <div className="grid grid-cols-3 gap-3 text-xs bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/60">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Custo Total</span>
                    <span className="font-mono font-bold text-slate-200">
                      {formatCurrency(calc.totalBaseCost)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-emerald-400 block uppercase">Preço Venda</span>
                    <span className="font-mono font-extrabold text-emerald-400">
                      {formatCurrency(calc.suggestedPrice)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Lucro ({formatPercent(calc.netProfitMarginPercent)})</span>
                    <span className="font-mono font-bold text-emerald-300">
                      {formatCurrency(calc.netProfitAmount)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 self-end md:self-center">
                  <button
                    onClick={() => onSelectProduct(prod)}
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                    title="Visualizar Tabela de Custos"
                  >
                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                    <span className="hidden sm:inline">Ver</span>
                  </button>

                  <button
                    onClick={() => onEditProduct(prod)}
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-medium transition-colors"
                    title="Editar Tabela de Custos"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
                  </button>

                  <button
                    onClick={() => onDuplicateProduct(prod)}
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-medium transition-colors"
                    title="Duplicar Produto"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Tem certeza que deseja excluir "${prod.name}"?`)) {
                        onDeleteProduct(prod.id);
                      }
                    }}
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-800 rounded-lg text-xs font-medium transition-colors"
                    title="Excluir Produto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
