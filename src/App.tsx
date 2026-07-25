/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, SupabaseConfig, MarginType } from './types';
import { calculateProductPricing, formatCurrency, formatPercent } from './lib/calculations';
import {
  getSavedSupabaseCredentials,
  getSupabaseClient,
  fetchAllProducts,
  saveProduct,
  deleteProduct,
} from './lib/supabase';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';
import { Header } from './components/Header';
import { SupabaseModal } from './components/SupabaseModal';
import { ProductForm } from './components/ProductForm';
import { PricingSummaryCard } from './components/PricingSummaryCard';
import { CostChart } from './components/CostChart';
import { ProductList } from './components/ProductList';
import { ExportModal } from './components/ExportModal';
import {
  Calculator,
  Plus,
  List,
  Edit3,
  Layers,
  Sparkles,
  TrendingUp,
  FileText,
  Database,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function App() {
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(() => {
    const creds = getSavedSupabaseCredentials();
    return {
      url: creds.url,
      anonKey: creds.anonKey,
      isConnected: false,
    };
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');
  const [activeView, setActiveView] = useState<'editor' | 'list'>('editor');
  
  // Selected or active product draft being edited/calculated
  const [activeProduct, setActiveProduct] = useState<Product>(SAMPLE_PRODUCTS[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [exportProduct, setExportProduct] = useState<Product | null>(null);

  // Load products & verify Supabase connection on startup
  const loadProducts = async () => {
    setIsSyncing(true);
    const res = await fetchAllProducts();
    setIsSyncing(false);

    setDataSource(res.source);
    setSupabaseConfig(prev => ({ ...prev, isConnected: res.source === 'supabase' }));

    if (res.products && res.products.length > 0) {
      setProducts(res.products);
      if (!activeProduct.name) {
        setActiveProduct(res.products[0]);
      }
    } else {
      // Seed with sample products if empty
      setProducts(SAMPLE_PRODUCTS);
      setActiveProduct(SAMPLE_PRODUCTS[0]);
      // Save samples locally
      for (const p of SAMPLE_PRODUCTS) {
        await saveProduct(p);
      }
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleConfigUpdated = () => {
    loadProducts();
  };

  const handleSaveProduct = async (productToSave: Product) => {
    setIsSaving(true);
    const result = await saveProduct(productToSave);
    setIsSaving(false);

    if (result.product) {
      setActiveProduct(result.product);
      await loadProducts();
      alert(`Produto "${result.product.name}" salvo com sucesso ${result.source === 'supabase' ? 'no Supabase!' : 'localmente!'}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    await deleteProduct(productId);
    const updated = products.filter(p => p.id !== productId);
    setProducts(updated);
    if (activeProduct.id === productId) {
      if (updated.length > 0) {
        setActiveProduct(updated[0]);
      } else {
        handleCreateNewProduct();
      }
    }
  };

  const handleCreateNewProduct = () => {
    const newProd: Product = {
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
      targetMarginPercent: 50, // 50% default requested
      marginType: 'margin_on_sales',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      costItems: [
        {
          id: `item-${Date.now()}-1`,
          name: 'Matéria-Prima Principal',
          category: 'material',
          quantity: 1,
          unit: 'unid',
          unitCost: 15.00,
          totalCost: 15.00,
        },
      ],
    };
    setActiveProduct(newProd);
    setActiveView('editor');
  };

  const handleDuplicateProduct = (sourceProd: Product) => {
    const duplicated: Product = {
      ...sourceProd,
      id: `prod-${Date.now()}`,
      name: `${sourceProd.name} (Cópia)`,
      code: sourceProd.code ? `${sourceProd.code}-COP` : '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      costItems: sourceProd.costItems.map(item => ({
        ...item,
        id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      })),
    };
    setActiveProduct(duplicated);
    setActiveView('editor');
  };

  const calculation = calculateProductPricing(activeProduct);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Bar Header */}
      <Header
        supabaseConfig={supabaseConfig}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onNewProduct={handleCreateNewProduct}
        onSync={loadProducts}
        isSyncing={isSyncing}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-2 rounded-2xl shadow-lg">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveView('editor')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeView === 'editor'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Edit3 className="w-4 h-4" /> Calculadora & Tabela de Custos
            </button>

            <button
              onClick={() => setActiveView('list')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeView === 'list'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <List className="w-4 h-4" /> Meus Produtos ({products.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setExportProduct(activeProduct)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ficha Técnica / Exportar</span>
            </button>
          </div>
        </div>

        {/* View Switcher */}
        {activeView === 'editor' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Cost Form (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <ProductForm
                initialProduct={activeProduct}
                onSave={handleSaveProduct}
                isSaving={isSaving}
                onUpdateDraft={(updated) => setActiveProduct(updated)}
              />
            </div>

            {/* Right Column: Pricing Summary & Real-time Analytics (5 cols) */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
              <PricingSummaryCard
                product={activeProduct}
                calculation={calculation}
                onMarginChange={(margin) => setActiveProduct({ ...activeProduct, targetMarginPercent: margin })}
                onMarginTypeChange={(type) => setActiveProduct({ ...activeProduct, marginType: type })}
                onCustomPriceChange={(price) => setActiveProduct({ ...activeProduct, customPrice: price })}
              />

              <CostChart calculation={calculation} />
            </div>

          </div>
        ) : (
          <ProductList
            products={products}
            source={dataSource}
            onSelectProduct={(p) => {
              setActiveProduct(p);
              setActiveView('editor');
            }}
            onEditProduct={(p) => {
              setActiveProduct(p);
              setActiveView('editor');
            }}
            onDuplicateProduct={handleDuplicateProduct}
            onDeleteProduct={handleDeleteProduct}
            onNewProduct={handleCreateNewProduct}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} PrecificaPro — Gestor de Custos com Margem de Lucro de 50% & Supabase</p>
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-mono">
              Status: {supabaseConfig.isConnected ? '🟢 Supabase Ativo' : '🟡 Armazenamento Local'}
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        config={supabaseConfig}
        onConfigUpdated={handleConfigUpdated}
        onRefreshProducts={loadProducts}
      />

      <ExportModal
        product={exportProduct}
        onClose={() => setExportProduct(null)}
      />

    </div>
  );
}
