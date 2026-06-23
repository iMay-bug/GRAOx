-- ============================================================
-- SQL PARA SUPABASE - VENDAS AGRO (COMPLETO)
-- ============================================================

-- IMPORTANTE: Como o sistema utiliza autenticação customizada em tabela,
-- desabilitamos o RLS para garantir que as operações de escrita funcionem sem erros.
ALTER TABLE IF EXISTS users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS products DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS comments DISABLE ROW LEVEL SECURITY;

-- 1. TABELA DE USUÁRIOS
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL, -- Senha criptografada ou simples para o fluxo do app
  name TEXT,
  phone TEXT,
  bio TEXT,
  profile_image TEXT,
  user_type TEXT NOT NULL CHECK (user_type IN ('buyer', 'seller', 'admin')),
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret TEXT,
  recovery_token TEXT,
  recovery_expires TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para usuários
CREATE INDEX IF NOT EXISTS users_email_idx ON users(email);
CREATE INDEX IF NOT EXISTS users_user_type_idx ON users(user_type);

-- 2. TABELA DE PRODUTOS
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL CHECK (price >= 0),
  shipping NUMERIC NOT NULL CHECK (shipping >= 0),
  image TEXT,
  seller TEXT NOT NULL, -- Email do vendedor ou nome da loja
  seller_name TEXT,     -- Nome do vendedor
  seller_image TEXT,    -- Foto do vendedor
  description TEXT,
  details TEXT,
  rating NUMERIC DEFAULT 5.0,
  reviews INTEGER DEFAULT 0,
  seller_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para produtos
CREATE INDEX IF NOT EXISTS products_seller_id_idx ON products(seller_id);
CREATE INDEX IF NOT EXISTS products_name_idx ON products(name);

-- 3. TABELA DE COMENTÁRIOS E AVALIAÇÕES
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  buyer TEXT NOT NULL, -- Nome ou email do comprador que comentou
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para comentários
CREATE INDEX IF NOT EXISTS comments_product_id_idx ON comments(product_id);

-- ============================================================
-- POPULAR COM DADOS INICIAIS (MOCK DATA)
-- ============================================================

-- Inserir Usuário Administrador Padrão
INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image)
VALUES (
  'admin-master-id',
  'mayknaua@gmail.com',
  '123456', -- Senha padrão
  'Mayk Naua',
  '(11) 99999-9999',
  'Administrador Master do Portal AGROx',
  'seller', -- Começa como seller/dashboard mas tem acesso admin completo
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop'
) ON CONFLICT (email) DO NOTHING;

-- Inserir Vendedores de Teste
INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image)
VALUES (
  'seller-1-id',
  'agro.premium@example.com',
  '123456',
  'João Silva',
  '(11) 98765-4321',
  'Especialista em sementes e insumos agrícolas de alta performance.',
  'seller',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO users (id, email, password, name, phone, bio, user_type, profile_image)
VALUES (
  'seller-2-id',
  'terra.verde@example.com',
  '123456',
  'Maria Santos',
  '(21) 99999-8888',
  'Comprometida com a sustentabilidade e fornecimento de fertilizantes orgânicos.',
  'seller',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop'
) ON CONFLICT (email) DO NOTHING;

-- Inserir Produtos Iniciais
INSERT INTO products (id, name, price, shipping, image, seller, seller_name, seller_image, description, details, rating, reviews, seller_id)
VALUES (
  'prod-1',
  'Sementes de Milho Premium',
  245.90,
  25.00,
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
  'Agro Premium',
  'João Silva',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'Sementes de milho híbrido de alta qualidade, ideal para plantio em clima tropical.',
  'Embalagem: 20kg | Rendimento: 50 hectares | Ciclo: 120 dias',
  4.8,
  2,
  'seller-1-id'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, name, price, shipping, image, seller, seller_name, seller_image, description, details, rating, reviews, seller_id)
VALUES (
  'prod-2',
  'Fertilizante NPK 10-10-10',
  89.50,
  15.00,
  'https://images.unsplash.com/photo-1595429676514-55ac25d92efc?w=400&h=400&fit=crop',
  'Terra Verde',
  'Maria Santos',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  'Fertilizante balanceado para melhor desenvolvimento das plantas.',
  'Apresentação: Saco 25kg | Composição: Nitrogênio, Fósforo, Potássio | pH: 6.5-7.5',
  4.5,
  1,
  'seller-2-id'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, name, price, shipping, image, seller, seller_name, seller_image, description, details, rating, reviews, seller_id)
VALUES (
  'prod-3',
  'Defensivo Agrícola Especial',
  120.00,
  12.00,
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=400&h=400&fit=crop',
  'Agro Premium',
  'João Silva',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'Defensivo de amplo espectro para proteção contra pragas em geral.',
  'Volume: 1L | Modo de uso: Pulverização | Validade: 24 meses',
  4.6,
  2,
  'seller-1-id'
) ON CONFLICT (id) DO NOTHING;

-- Inserir Comentários Iniciais
INSERT INTO comments (id, product_id, buyer, rating, text)
VALUES ('c-1', 'prod-1', 'Carlos M.', 5, 'Excelente qualidade! Recomendo.') ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer, rating, text)
VALUES ('c-2', 'prod-1', 'Ana P.', 4, 'Muito bom, chegou rápido.') ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer, rating, text)
VALUES ('c-3', 'prod-2', 'Pedro S.', 4, 'Produto conforme esperado.') ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer, rating, text)
VALUES ('c-4', 'prod-3', 'Felipe A.', 5, 'Muito eficaz, meus pés de café estão saudáveis!') ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, product_id, buyer, rating, text)
VALUES ('c-5', 'prod-3', 'Lucia R.', 5, 'Ótimo produto, proteção garantida.') ON CONFLICT (id) DO NOTHING;
