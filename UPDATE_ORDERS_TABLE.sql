-- ============================================================
-- ATUALIZAR TABELA ORDERS COM NOVOS CAMPOS
-- ============================================================

-- Adicionar novos campos à tabela orders se ainda não existirem
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS shipping_type TEXT DEFAULT 'seller' CHECK (shipping_type IN ('seller', 'company', 'site')),
ADD COLUMN IF NOT EXISTS street TEXT,
ADD COLUMN IF NOT EXISTS number TEXT,
ADD COLUMN IF NOT EXISTS neighborhood TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS state TEXT,
ADD COLUMN IF NOT EXISTS zip_code TEXT,
ADD COLUMN IF NOT EXISTS buyer_name TEXT,
ADD COLUMN IF NOT EXISTS buyer_phone TEXT,
ADD COLUMN IF NOT EXISTS buyer_email TEXT,
ADD COLUMN IF NOT EXISTS payment_receipt_url TEXT;

-- Atualizar índices para status e seller
CREATE INDEX IF NOT EXISTS orders_seller_status_idx ON orders(seller_id, status);

COMMENT ON TABLE orders IS 'Tabela de pedidos com suporte a múltiplas opções de frete';
COMMENT ON COLUMN orders.shipping_type IS 'Tipo de frete: seller (pelo vendedor), company (pela transportadora), site (pelo site)';
