import React, { useState } from 'react';
import { X, Database, CheckCircle2, AlertCircle, Copy, Check, ExternalLink, RefreshCw, Terminal, Layers } from 'lucide-react';
import { SupabaseConfig } from '../types';
import { saveSupabaseCredentials, testSupabaseConnection, pushLocalProductsToSupabase } from '../lib/supabase';
import { SUPABASE_SQL_SCRIPT } from '../lib/sqlScript';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SupabaseConfig;
  onConfigUpdated: () => void;
  onRefreshProducts: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  config,
  onConfigUpdated,
  onRefreshProducts,
}) => {
  const [url, setUrl] = useState(config.url);
  const [anonKey, setAnonKey] = useState(config.anonKey);
  const [activeTab, setActiveTab] = useState<'credentials' | 'sql'>('credentials');
  const [testResult, setTestResult] = useState<{ loading: boolean; success?: boolean; message?: string }>({ loading: false });
  const [copiedSql, setCopiedSql] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTestResult({ loading: true });
    const res = await testSupabaseConnection(url, anonKey);
    setTestResult({ loading: false, success: res.success, message: res.message });
  };

  const handleSave = async () => {
    saveSupabaseCredentials(url, anonKey);
    onConfigUpdated();
    
    // Auto test on save
    setTestResult({ loading: true });
    const res = await testSupabaseConnection(url, anonKey);
    setTestResult({ loading: false, success: res.success, message: res.message });
  };

  const handlePushLocalToSupabase = async () => {
    setSyncing(true);
    setSyncMessage(null);
    const result = await pushLocalProductsToSupabase();
    setSyncing(false);

    if (result.error) {
      setSyncMessage(`Erro: ${result.error}`);
    } else {
      setSyncMessage(`Sucesso! ${result.syncedCount} produtos sincronizados para o Supabase.`);
      onRefreshProducts();
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Conexão com Supabase</h2>
              <p className="text-xs text-slate-400">Armazene e sincronize suas tabelas de custos na nuvem</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 pt-2">
          <button
            onClick={() => setActiveTab('credentials')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'credentials'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" /> Configuração de Credenciais
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'sql'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" /> Script SQL (Criar Tabela)
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'credentials' ? (
            <div className="space-y-4">
              
              {/* Info banner */}
              <div className="p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-300 flex items-start gap-3">
                <Layers className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-200 mb-0.5">Como conectar o Supabase:</p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-400">
                    <li>Crie um projeto gratuito em <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-400 underline inline-flex items-center gap-0.5">supabase.com <ExternalLink className="w-3 h-3" /></a></li>
                    <li>Vá em <strong>Project Settings -&gt; API</strong> para copiar a <strong>Project URL</strong> e a <strong>anon public key</strong>.</li>
                    <li>Cole os dados nos campos abaixo e clique em <strong>Salvar & Testar</strong>.</li>
                    <li>Execute o <strong>Script SQL</strong> na aba ao lado no SQL Editor do Supabase.</li>
                  </ol>
                </div>
              </div>

              {/* URL Input */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Project URL do Supabase
                </label>
                <input
                  type="url"
                  placeholder="https://xyzxyzxyz.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>

              {/* Anon Key Input */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Chave Pública (anon key)
                </label>
                <textarea
                  rows={2}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>

              {/* Connection Test Output */}
              {testResult.message && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    testResult.success
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              {/* Push Local Sync Output */}
              {syncMessage && (
                <div className="p-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200">
                  {syncMessage}
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                <button
                  onClick={handleTestConnection}
                  disabled={testResult.loading || !url}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testResult.loading ? 'animate-spin' : ''}`} />
                  Testar Conexão
                </button>

                <div className="flex gap-2">
                  {config.isConnected && (
                    <button
                      onClick={handlePushLocalToSupabase}
                      disabled={syncing}
                      className="px-3 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                      Sincronizar Locais para Supabase
                    </button>
                  )}
                  <button
                    onClick={handleSave}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                  >
                    Salvar Credenciais
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">Script PostgreSQL para Supabase</h3>
                  <p className="text-xs text-slate-400">Cria a tabela de produtos e política de acesso no seu projeto Supabase</p>
                </div>
                <button
                  onClick={handleCopySql}
                  className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSql ? 'Copiado!' : 'Copiar Script SQL'}
                </button>
              </div>

              <div className="relative">
                <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-emerald-400 overflow-x-auto max-h-80 select-all leading-relaxed">
                  {SUPABASE_SQL_SCRIPT}
                </pre>
              </div>

              <div className="p-3.5 bg-slate-800/60 border border-slate-700/60 rounded-xl text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-slate-200">Passo a passo no Supabase:</p>
                <p>1. No painel do seu projeto Supabase, clique em <strong>SQL Editor</strong> no menu lateral esquerdo.</p>
                <p>2. Clique em <strong>New Query</strong> e cole todo o conteúdo acima.</p>
                <p>3. Clique no botão <strong>Run</strong> no canto inferior direito.</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-950/80 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
