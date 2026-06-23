-- ============================================================
-- CORREÇÃO DE RLS - SIMPLIFICAR PARA DESENVOLVIMENTO
-- ============================================================

-- Desabilitar RLS em todas as tabelas (mais simples para dev)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE auto_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE notification_logs DISABLE ROW LEVEL SECURITY;

-- Remover todas as políticas existentes
DROP POLICY IF EXISTS "Allow users to view all users" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Allow all to view products" ON products;
DROP POLICY IF EXISTS "Sellers can insert products" ON products;
DROP POLICY IF EXISTS "Sellers can update their products" ON products;
DROP POLICY IF EXISTS "Allow all to view comments" ON comments;
DROP POLICY IF EXISTS "Allow inserting comments" ON comments;
DROP POLICY IF EXISTS "Allow all to view orders" ON orders;
DROP POLICY IF EXISTS "Allow inserting orders" ON orders;
DROP POLICY IF EXISTS "Users can view their cart" ON cart_items;
DROP POLICY IF EXISTS "Users can manage their cart" ON cart_items;
DROP POLICY IF EXISTS "Users can update their cart" ON cart_items;
DROP POLICY IF EXISTS "Users can delete from cart" ON cart_items;
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversations;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Sellers can manage their own auto messages" ON auto_messages;
DROP POLICY IF EXISTS "Users can view their own notifications" ON notification_logs;

-- Verificar dados salvos corretamente
SELECT email, password, user_type FROM users ORDER BY created_at;
