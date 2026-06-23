-- ============================================================
-- TABELAS DE MESSAGING - SUPABASE
-- Sistema de comunicação entre compradores e vendedores
-- ============================================================

-- 1. TABELA DE CONVERSAS
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  buyer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  
  subject TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'closed')),
  
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  buyer_read_at TIMESTAMP WITH TIME ZONE,
  seller_read_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(buyer_id, seller_id, product_id)
);

CREATE INDEX conversations_buyer_id_idx ON conversations(buyer_id);
CREATE INDEX conversations_seller_id_idx ON conversations(seller_id);
CREATE INDEX conversations_product_id_idx ON conversations(product_id);
CREATE INDEX conversations_last_message_at_idx ON conversations(last_message_at);

-- 2. TABELA DE MENSAGENS
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  
  type TEXT DEFAULT 'text' CHECK (type IN ('text', 'image', 'auto-reply')),
  content TEXT NOT NULL,
  
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  
  -- Para mensagens automáticas
  is_auto_reply BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX messages_conversation_id_idx ON messages(conversation_id);
CREATE INDEX messages_sender_id_idx ON messages(sender_id);
CREATE INDEX messages_created_at_idx ON messages(created_at);
CREATE INDEX messages_is_read_idx ON messages(is_read);

-- 3. TABELA DE MENSAGENS AUTOMÁTICAS
CREATE TABLE IF NOT EXISTS auto_messages (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('welcome', 'inquiry', 'after-purchase', 'custom')),
  message TEXT NOT NULL,
  is_enabled BOOLEAN DEFAULT TRUE,
  
  -- Para mensagens agendadas
  scheduled_time TIME,
  days_after_order INTEGER,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX auto_messages_seller_id_idx ON auto_messages(seller_id);
CREATE INDEX auto_messages_trigger_type_idx ON auto_messages(trigger_type);
CREATE INDEX auto_messages_is_enabled_idx ON auto_messages(is_enabled);

-- 4. TABELA DE LOG DE NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notification_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  type TEXT NOT NULL,
  title TEXT,
  content TEXT,
  related_conversation_id TEXT REFERENCES conversations(id) ON DELETE SET NULL,
  
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX notification_logs_user_id_idx ON notification_logs(user_id);
CREATE INDEX notification_logs_is_read_idx ON notification_logs(is_read);
CREATE INDEX notification_logs_created_at_idx ON notification_logs(created_at);

-- ============================================================
-- RLS POLICIES (ROW LEVEL SECURITY)
-- (DESABILITADO PARA DESENVOLVIMENTO / LOGIN SIMULADO)
-- ============================================================

ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE auto_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE notification_logs DISABLE ROW LEVEL SECURITY;

-- Como o sistema utiliza um login simulado (tabela customizada de usuários),
-- auth.uid() do Supabase retorna NULL. Por isso, as políticas abaixo não são aplicadas.
-- 
-- CREATE POLICY "Users can view their own conversations"
--   ON conversations FOR SELECT
--   USING (auth.uid()::text = buyer_id OR auth.uid()::text = seller_id);
-- 
-- CREATE POLICY "Users can view messages in their conversations"
--   ON messages FOR SELECT
--   USING (
--     conversation_id IN (
--       SELECT id FROM conversations 
--       WHERE auth.uid()::text = buyer_id OR auth.uid()::text = seller_id
--     )
--   );
-- 
-- CREATE POLICY "Sellers can manage their own auto messages"
--   ON auto_messages FOR ALL
--   USING (auth.uid()::text = seller_id);
-- 
-- CREATE POLICY "Users can view their own notifications"
--   ON notification_logs FOR SELECT
--   USING (auth.uid()::text = user_id);
