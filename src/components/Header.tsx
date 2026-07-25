import React from 'react';
import { Calculator, Database, Plus, FileCode, CheckCircle2, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';
import { SupabaseConfig } from '../types';

interface HeaderProps {
  supabaseConfig: SupabaseConfig;
  onOpenSupabaseModal: () => void;
  onNewProduct: () => void;
  onSync: () => void;
  isSyncing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  supabaseConfig,
  onOpenSupabaseModal,
  onNewProduct,
  onSync,
  isSyncing,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg shadow-emerald-500/20 text-slate-950 font-bold flex items-center justify-center">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-100">PrecificaPro</h1>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Margem 50%
              </span>
            </div>
            <p className="text-xs text-slate-400">Tabela de Custos e Formação de Preço de Venda</p>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          
          {/* Supabase Status Button */}
          <button
            onClick={onOpenSupabaseModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
              supabaseConfig.isConnected
                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/60'
                : 'bg-amber-950/60 border-amber-500/30 text-amber-300 hover:bg-amber-900/60'
            }`}
            title="Configurar Conexão com Banco de Dados Supabase"
          >
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">
              {supabaseConfig.isConnected ? 'Supabase Conectado' : 'Modo Local (Configurar Supabase)'}
            </span>
            <span className="sm:hidden">
              {supabaseConfig.isConnected ? 'Supabase' : 'Local'}
            </span>
            {supabaseConfig.isConnected ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            )}
          </button>

          {/* Manual Sync Button if connected */}
          {supabaseConfig.isConnected && (
            <button
              onClick={onSync}
              disabled={isSyncing}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              title="Sincronizar Dados com Supabase"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden md:inline">Sincronizar</span>
            </button>
          )}

          {/* View SQL Script Button */}
          <button
            onClick={onOpenSupabaseModal}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            <FileCode className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden md:inline">Script SQL</span>
          </button>

          {/* New Product Button */}
          <button
            onClick={onNewProduct}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-1.5 rounded-lg text-xs transition-all shadow-md shadow-emerald-600/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Produto</span>
          </button>

        </div>
      </div>
    </header>
  );
};
