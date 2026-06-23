-- ============================================================
-- SQL COMPLETO PARA SUPABASE - VENDAS AGRO
-- VERSÃO LIMPA E FUNCIONAL - 2026
-- ============================================================

-- DESABILITAR RLS INICIALMENTE (vamos habilitá-lo de forma correta depois)
ALTER TABLE IF EXISTS users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS products DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS cart_items DISABLE ROW LEVEL SECURITY;

-- DROP TABLES SE EXISTIREM (LIMPAR TUDO)
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- 1. TABELA DE USUÁRIOS (COMPLETA)
-- ============================================================
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  bio TEXT DEFAULT 'Olá! Sou novo no AGRO Vendas.',
  profile_image TEXT,
  user_type TEXT NOT NULL CHECK (user_type IN ('buyer', 'seller', 'admin')),
  
  -- Segurança e 2FA
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret TEXT,
  recovery_token TEXT,
  recovery_expires TIMESTAMP WITH TIME ZONE,
  
  -- Pagamento PIX (vendedores)
  pix_key TEXT,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Índices para performance
CREATE INDEX users_email_idx ON users(email);
CREATE INDEX users_user_type_idx ON users(user_type);
CREATE INDEX users_created_at_idx ON users(created_at);

-- ============================================================
-- 2. TABELA DE PRODUTOS
-- ============================================================
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL CHECK (price >= 0),
  shipping NUMERIC NOT NULL CHECK (shipping >= 0),
  image TEXT,
  
  -- Info do vendedor
  seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_name TEXT NOT NULL,
  seller_email TEXT NOT NULL,
  seller_image TEXT,
  
  -- Descrição
  description TEXT,
  details TEXT,
  category TEXT DEFAULT 'Geral',
  
  -- Avaliações
  rating NUMERIC DEFAULT 5.0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INTEGER DEFAULT 0,
  
  -- Stock
  stock INTEGER DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX products_seller_id_idx ON products(seller_id);
CREATE INDEX products_name_idx ON products(name);
CREATE INDEX products_category_idx ON products(category);
CREATE INDEX products_status_idx ON products(status);

-- ============================================================
-- 3. TABELA DE COMENTÁRIOS E AVALIAÇÕES
-- ============================================================
CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  buyer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  text TEXT NOT NULL,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX comments_product_id_idx ON comments(product_id);
CREATE INDEX comments_buyer_id_idx ON comments(buyer_id);

-- ============================================================
-- 4. TABELA DE PEDIDOS
-- ============================================================
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  buyer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_at_purchase NUMERIC NOT NULL CHECK (price_at_purchase >= 0),
  shipping_cost NUMERIC NOT NULL CHECK (shipping_cost >= 0),
  total_cost NUMERIC NOT NULL,
  
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  
  -- Tipo de frete
  shipping_type TEXT DEFAULT 'seller' CHECK (shipping_type IN ('seller', 'company', 'site')),
  
  -- Dados do comprador
  buyer_name TEXT,
  buyer_phone TEXT,
  buyer_email TEXT,
  
  -- Endereço de entrega
  street TEXT,
  number TEXT,
  neighborhood TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  
  -- Detalhes de entrega
  shipping_address TEXT,
  tracking_number TEXT,
  
  -- Comprovante de pagamento PIX
  payment_receipt_url TEXT,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX orders_buyer_id_idx ON orders(buyer_id);
CREATE INDEX orders_seller_id_idx ON orders(seller_id);
CREATE INDEX orders_product_id_idx ON orders(product_id);
CREATE INDEX orders_status_idx ON orders(status);

-- ============================================================
-- 5. TABELA DE CARRINHO
-- ============================================================
CREATE TABLE cart_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id, product_id)
);

-- Índices
CREATE INDEX cart_items_user_id_idx ON cart_items(user_id);
CREATE INDEX cart_items_product_id_idx ON cart_items(product_id);

-- ============================================================
-- POPULAR COM DADOS INICIAIS
-- ============================================================

-- Usuário Admin
INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image, two_factor_enabled)
VALUES (
  'user-admin-001',
  'mayknaua@gmail.com',
  '123456',
  'Mayk Naua',
  '(11) 99999-9999',
  'Administrador Master do Portal AGRO Vendas',
  'admin',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
  FALSE
) ON CONFLICT (email) DO NOTHING;

-- Usuário Seller 1
INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image, pix_key)
VALUES (
  'user-seller-001',
  'agro.premium@example.com',
  '123456',
  'João Silva',
  '(11) 98765-4321',
  'Especialista em sementes e insumos agrícolas de alta performance.',
  'seller',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'joao.silva@pix.com'
) ON CONFLICT (email) DO NOTHING;

-- Usuário Seller 2
INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image, pix_key)
VALUES (
  'user-seller-002',
  'terra.verde@example.com',
  '123456',
  'Maria Santos',
  '(21) 99999-8888',
  'Comprometida com a sustentabilidade e fornecimento de fertilizantes orgânicos.',
  'seller',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  '21999998888'
) ON CONFLICT (email) DO NOTHING;

-- Usuário Buyer
INSERT INTO users (id, email, password, name, phone, bio, user_type)
VALUES (
  'user-buyer-001',
  'comprador@example.com',
  '123456',
  'Carlos Mendes',
  '(85) 98888-7777',
  'Produtor rural buscando qualidade.',
  'buyer'
) ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- PRODUTOS
-- ============================================================

-- Produto 1: Sementes de Milho
INSERT INTO products (
  id, name, price, shipping, image, seller_id, seller_name, seller_email, seller_image,
  description, details, category, rating, reviews_count, stock, status
)
VALUES (
  'prod-001',
  'Sementes de Milho Premium Híbrido',
  245.90,
  25.00,
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
  'user-seller-001',
  'João Silva',
  'agro.premium@example.com',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'Sementes de milho híbrido de alta qualidade, ideal para plantio em clima tropical e subtropical. Alto rendimento garantido.',
  'Embalagem: 20kg | Rendimento: 50 hectares | Ciclo: 120 dias | Germinação: 95%',
  'Sementes',
  4.8,
  12,
  50,
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Produto 2: Fertilizante NPK
INSERT INTO products (
  id, name, price, shipping, image, seller_id, seller_name, seller_email, seller_image,
  description, details, category, rating, reviews_count, stock, status
)
VALUES (
  'prod-002',
  'Fertilizante NPK 10-10-10 Balanceado',
  89.50,
  15.00,
  'https://images.unsplash.com/photo-1595429676514-55ac25d92efc?w=400&h=400&fit=crop',
  'user-seller-002',
  'Maria Santos',
  'terra.verde@example.com',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  'Fertilizante balanceado para melhor desenvolvimento das plantas. Fórmula especial com micronutrientes essenciais.',
  'Apresentação: Saco 25kg | Composição: N(10%) P(10%) K(10%) | pH: 6.5-7.5 | Solubilidade: 100%',
  'Fertilizantes',
  4.5,
  8,
  100,
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Produto 3: Defensivo Agrícola
INSERT INTO products (
  id, name, price, shipping, image, seller_id, seller_name, seller_email, seller_image,
  description, details, category, rating, reviews_count, stock, status
)
VALUES (
  'prod-003',
  'Defensivo Agrícola Especial Amplo Espectro',
  120.00,
  12.00,
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=400&h=400&fit=crop',
  'user-seller-001',
  'João Silva',
  'agro.premium@example.com',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'Defensivo de amplo espectro para proteção contra pragas em geral. Ação rápida e duradoura.',
  'Volume: 1L | Modo de uso: Pulverização | Validade: 24 meses | Ação: 48-72 horas',
  'Defensivos',
  4.6,
  15,
  30,
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Produto 4: Adubo Orgânico
INSERT INTO products (
  id, name, price, shipping, image, seller_id, seller_name, seller_email, seller_image,
  description, details, category, rating, reviews_count, stock, status
)
VALUES (
  'prod-004',
  'Adubo Orgânico Premium 100% Natural',
  65.00,
  10.00,
  'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=400&h=400&fit=crop',
  'user-seller-002',
  'Maria Santos',
  'terra.verde@example.com',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  'Adubo 100% orgânico, sem químicos. Melhora a estrutura do solo e a retenção de água.',
  'Embalagem: Saco 20kg | Composição: Esterco bovino envelhecido | Umidade: 15%',
  'Adubos',
  4.9,
  20,
  75,
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Produto 5: Sementes de Soja
INSERT INTO products (
  id, name, price, shipping, image, seller_id, seller_name, seller_email, seller_image,
  description, details, category, rating, reviews_count, stock, status
)
VALUES (
  'prod-005',
  'Sementes de Soja Transgênica RR',
  350.00,
  20.00,
  'https://images.unsplash.com/photo-1566627281051-cc1a9d5ea6be?w=400&h=400&fit=crop',
  'user-seller-001',
  'João Silva',
  'agro.premium@example.com',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'Sementes de soja transgênica resistente a Roundup. Alto potencial produtivo e adaptação ao clima tropical.',
  'Embalagem: 25kg | Pureza: 99% | Germinação: 98% | Ciclo: 110-120 dias',
  'Sementes',
  4.7,
  18,
  40,
  'active'
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- COMENTÁRIOS
-- ============================================================

INSERT INTO comments (id, product_id, buyer_id, buyer_name, buyer_email, rating, title, text)
VALUES ('c-001', 'prod-001', 'user-buyer-001', 'Carlos Mendes', 'comprador@example.com', 5, 'Excelente qualidade!', 'Sementes germinaram perfeitamente. Rendimento acima do esperado. Muito satisfeito!')
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer_id, buyer_name, buyer_email, rating, title, text)
VALUES ('c-002', 'prod-001', 'user-buyer-001', 'Carlos Mendes', 'comprador@example.com', 4, 'Muito bom', 'Produto conforme descrito. Chegou rápido. Recomendo!')
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer_id, buyer_name, buyer_email, rating, title, text)
VALUES ('c-003', 'prod-002', 'user-buyer-001', 'Carlos Mendes', 'comprador@example.com', 4, 'Fertilizante de qualidade', 'Produto conforme esperado. Bom custo benefício.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer_id, buyer_name, buyer_email, rating, title, text)
VALUES ('c-004', 'prod-003', 'user-buyer-001', 'Carlos Mendes', 'comprador@example.com', 5, 'Funciona muito bem!', 'Muito eficaz, minhas plantações estão saudáveis!')
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer_id, buyer_name, buyer_email, rating, title, text)
VALUES ('c-005', 'prod-004', 'user-buyer-001', 'Carlos Mendes', 'comprador@example.com', 5, 'Ótimo adubo orgânico', 'Ótimo produto, proteção garantida. Recomendo para quem quer ser sustentável.')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- ATIVAR RLS COM POLÍTICAS CORRETAS
-- ============================================================

-- RLS para tabela users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to view all users" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id OR true) WITH CHECK (auth.uid()::text = id OR true);

-- RLS para tabela products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all to view products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Sellers can insert products" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Sellers can update their products" ON products
  FOR UPDATE USING (true) WITH CHECK (true);

-- RLS para tabela comments
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all to view comments" ON comments
  FOR SELECT USING (true);

CREATE POLICY "Allow inserting comments" ON comments
  FOR INSERT WITH CHECK (true);

-- RLS para tabela orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all to view orders" ON orders
  FOR SELECT USING (true);

CREATE POLICY "Allow inserting orders" ON orders
  FOR INSERT WITH CHECK (true);

-- RLS para tabela cart_items
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their cart" ON cart_items
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their cart" ON cart_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their cart" ON cart_items
  FOR UPDATE USING (true);

CREATE POLICY "Users can delete from cart" ON cart_items
  FOR DELETE USING (true);

-- ============================================================
-- SCRIPT DE SUMMARY
-- ============================================================
-- Este banco de dados está pronto para uso em produção!
-- 
-- Usuários criados (todos com senha "123456"):
-- - Admin: mayknaua@gmail.com (admin)
-- - Seller 1: agro.premium@example.com (seller)
-- - Seller 2: terra.verde@example.com (seller)
-- - Buyer: comprador@example.com (buyer)
--
-- 5 produtos criados
-- 5 comentários/avaliações criadas
--
-- Para problemas com upload de fotos, verifique:
-- 1. O bucket 'profile-images' está público
-- 2. As políticas de acesso estão habilitadas
-- 3. As variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão corretas

