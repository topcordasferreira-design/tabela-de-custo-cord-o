import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product } from '../types';

const STORAGE_KEY_URL = 'supabase_project_url';
const STORAGE_KEY_ANON = 'supabase_anon_key';
const STORAGE_KEY_PRODUCTS = 'product_costs_local_v1';

export function getSavedSupabaseCredentials() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envAnon = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = localStorage.getItem(STORAGE_KEY_URL) || envUrl;
  const localAnon = localStorage.getItem(STORAGE_KEY_ANON) || envAnon;

  return {
    url: localUrl.trim(),
    anonKey: localAnon.trim(),
  };
}

export function saveSupabaseCredentials(url: string, anonKey: string) {
  localStorage.setItem(STORAGE_KEY_URL, url.trim());
  localStorage.setItem(STORAGE_KEY_ANON, anonKey.trim());
}

export function clearSupabaseCredentials() {
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_ANON);
}

let cachedClient: SupabaseClient | null = null;
let cachedClientUrl = '';
let cachedClientKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSavedSupabaseCredentials();

  if (!url || !anonKey || !url.startsWith('http')) {
    return null;
  }

  if (cachedClient && cachedClientUrl === url && cachedClientKey === anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
      },
    });
    cachedClientUrl = url;
    cachedClientKey = anonKey;
    return cachedClient;
  } catch (err) {
    console.error('Erro ao inicializar Supabase:', err);
    return null;
  }
}

export async function testSupabaseConnection(url?: string, anonKey?: string): Promise<{ success: boolean; message: string }> {
  const targetUrl = url !== undefined ? url : getSavedSupabaseCredentials().url;
  const targetKey = anonKey !== undefined ? anonKey : getSavedSupabaseCredentials().anonKey;

  if (!targetUrl || !targetKey || !targetUrl.startsWith('http')) {
    return { success: false, message: 'URL ou Chave Anon do Supabase não configuradas.' };
  }

  try {
    const tempClient = createClient(targetUrl, targetKey, { auth: { persistSession: false } });
    const { data, error } = await tempClient.from('products').select('id').limit(1);

    if (error) {
      if (error.code === '42P01') {
        return {
          success: false,
          message: 'Conectado ao Supabase! Porém a tabela "products" ainda não existe. Execute o script SQL no Supabase.',
        };
      }
      return { success: false, message: `Erro no Supabase (${error.code}): ${error.message}` };
    }

    return { success: true, message: 'Conexão com o Supabase estabelecida com sucesso!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Falha ao conectar com o Supabase.' };
  }
}

// Map database snake_case to Product TypeScript interface
function mapRowToProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name || 'Produto Sem Nome',
    code: row.code || '',
    category: row.category || '',
    description: row.description || '',
    targetUnitQuantity: Number(row.target_unit_quantity) || 1,
    unitOfMeasure: row.unit_of_measure || 'unidade',
    costItems: Array.isArray(row.cost_items) ? row.cost_items : [],
    taxRatePercent: Number(row.tax_rate_percent) || 0,
    salesCommissionPercent: Number(row.sales_commission_percent) || 0,
    cardFeePercent: Number(row.card_fee_percent) || 0,
    fixedCostAllocationPercent: Number(row.fixed_cost_allocation_percent) || 0,
    targetMarginPercent: Number(row.target_margin_percent) ?? 50,
    marginType: row.margin_type === 'markup_on_cost' ? 'markup_on_cost' : 'margin_on_sales',
    customPrice: row.custom_price ? Number(row.custom_price) : undefined,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
    syncedToSupabase: true,
  };
}

function mapProductToRow(product: Product) {
  return {
    id: product.id.includes('-') && product.id.length > 20 ? product.id : undefined, // let Postgres generate UUID if local temp
    name: product.name,
    code: product.code || '',
    category: product.category || '',
    description: product.description || '',
    target_unit_quantity: product.targetUnitQuantity,
    unit_of_measure: product.unitOfMeasure,
    cost_items: product.costItems,
    tax_rate_percent: product.taxRatePercent,
    sales_commission_percent: product.salesCommissionPercent,
    card_fee_percent: product.cardFeePercent,
    fixed_cost_allocation_percent: product.fixedCostAllocationPercent,
    target_margin_percent: product.targetMarginPercent,
    margin_type: product.marginType,
    custom_price: product.customPrice || null,
    updated_at: new Date().toISOString(),
  };
}

// Local Storage Fallback Helpers
export function getLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Erro ao ler produtos do localStorage:', err);
    return [];
  }
}

export function saveLocalProducts(products: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  } catch (err) {
    console.error('Erro ao salvar produtos no localStorage:', err);
  }
}

// Unified CRUD Operations with Automatic Supabase + Local Storage Sync
export async function fetchAllProducts(): Promise<{ products: Product[]; source: 'supabase' | 'local'; error?: string }> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const mapped = data.map(mapRowToProduct);
        saveLocalProducts(mapped); // cache locally
        return { products: mapped, source: 'supabase' };
      }
      if (error) {
        console.warn('Supabase fetch error, fallback to local:', error.message);
      }
    } catch (err: any) {
      console.warn('Supabase fetch exception, fallback to local:', err.message);
    }
  }

  // Fallback to local storage
  const local = getLocalProducts();
  return { products: local, source: 'local' };
}

export async function saveProduct(product: Product): Promise<{ product: Product; source: 'supabase' | 'local'; error?: string }> {
  const supabase = getSupabaseClient();
  let savedProduct = { ...product, updatedAt: new Date().toISOString() };

  if (supabase) {
    try {
      const rowData = mapProductToRow(product);
      const { data, error } = await supabase
        .from('products')
        .upsert(rowData)
        .select()
        .single();

      if (!error && data) {
        savedProduct = mapRowToProduct(data);
        // update local list
        const localList = getLocalProducts();
        const index = localList.findIndex(p => p.id === product.id || p.id === savedProduct.id);
        if (index >= 0) {
          localList[index] = savedProduct;
        } else {
          localList.unshift(savedProduct);
        }
        saveLocalProducts(localList);
        return { product: savedProduct, source: 'supabase' };
      } else if (error) {
        console.error('Erro ao salvar no Supabase:', error.message);
      }
    } catch (err: any) {
      console.error('Exceção ao salvar no Supabase:', err.message);
    }
  }

  // Fallback / Save Local
  savedProduct.syncedToSupabase = false;
  const localList = getLocalProducts();
  const index = localList.findIndex(p => p.id === product.id);
  if (index >= 0) {
    localList[index] = savedProduct;
  } else {
    localList.unshift(savedProduct);
  }
  saveLocalProducts(localList);

  return { product: savedProduct, source: 'local' };
}

export async function deleteProduct(productId: string): Promise<{ success: boolean; source: 'supabase' | 'local' }> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      await supabase.from('products').delete().eq('id', productId);
    } catch (err) {
      console.error('Erro ao deletar no Supabase:', err);
    }
  }

  // Always delete from local list
  const localList = getLocalProducts().filter(p => p.id !== productId);
  saveLocalProducts(localList);

  return { success: true, source: supabase ? 'supabase' : 'local' };
}

export async function pushLocalProductsToSupabase(): Promise<{ syncedCount: number; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { syncedCount: 0, error: 'Supabase não conectado' };

  const localList = getLocalProducts();
  if (localList.length === 0) return { syncedCount: 0 };

  let count = 0;
  for (const prod of localList) {
    try {
      const rowData = mapProductToRow(prod);
      const { error } = await supabase.from('products').upsert(rowData);
      if (!error) count++;
    } catch (err) {
      console.error('Erro ao sincronizar item:', err);
    }
  }

  return { syncedCount: count };
}
