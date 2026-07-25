export const SUPABASE_SQL_SCRIPT = `-- ================================================================
-- SCRIPT DE MIGRAÇÃO SQL PARA SUPABASE
-- Cole este script no SQL Editor do seu projeto Supabase
-- (Painel do Supabase -> SQL Editor -> New Query -> Run)
-- ================================================================

-- 1. Criar extensão UUID caso não esteja ativa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabela de Produtos com Custos e Configuração de Margem de Lucro
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT,
  category TEXT,
  description TEXT,
  target_unit_quantity NUMERIC DEFAULT 1,
  unit_of_measure TEXT DEFAULT 'unidade',
  cost_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  tax_rate_percent NUMERIC DEFAULT 0,
  sales_commission_percent NUMERIC DEFAULT 0,
  card_fee_percent NUMERIC DEFAULT 0,
  fixed_cost_allocation_percent NUMERIC DEFAULT 10,
  target_margin_percent NUMERIC DEFAULT 50,
  margin_type TEXT DEFAULT 'margin_on_sales',
  custom_price NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Habilitar segurança em nível de linha (RLS) com acesso aberto para leitura/escrita anon
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 4. Criar política de acesso público para teste/prototipagem rápida
DROP POLICY IF EXISTS "Acesso total produtos" ON public.products;
CREATE POLICY "Acesso total produtos" ON public.products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 5. Atualização automática do campo updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_products_updated_at ON public.products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
`;
