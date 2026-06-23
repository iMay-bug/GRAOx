# 🚨 CORREÇÕES NECESSÁRIAS - PASSO A PASSO

## ⚠️ Problemas Identificados:
1. ❌ **Login aceitava qualquer email/senha** → Removido fallback localStorage
2. ❌ **Upload de foto: "violates row-level security policy"** → Precisa desabilitar RLS
3. ❌ **Vendedor não vê painel** → Acontece quando user_type não é "seller"

---

## ✅ SOLUÇÃO (Execute em Ordem)

### **PASSO 1: Limpar banco de dados completamente**

Abra **Supabase → SQL Editor** e execute:

```sql
-- Desabilitar RLS em todas as tabelas
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE auto_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE notification_logs DISABLE ROW LEVEL SECURITY;

-- Remover todas as políticas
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

-- Limpar dados antigos
DELETE FROM cart_items;
DELETE FROM orders;
DELETE FROM comments;
DELETE FROM products;
DELETE FROM users;
DELETE FROM conversations;
DELETE FROM messages;
DELETE FROM auto_messages;
DELETE FROM notification_logs;
```

### **PASSO 2: Executar schema completo**

Cole o conteúdo completo de `DATABASE_COMPLETO_NOVO.sql` na mesma aba.

**RESULTADO ESPERADO:**
- ✅ 4 usuários criados (admin, 2 vendedores, 1 comprador)
- ✅ 5 produtos criados
- ✅ 5 comentários criados
- ✅ RLS desabilitado (desenvolvimento)

### **PASSO 3: Verificar no Supabase**

1. Vá para **Storage**
2. Clique em bucket `profile-images`
3. Verifique se está **PUBLIC** (não PRIVATE)

Se não estiver público:
- Clique em ⚙️ (settings)
- Mude para **Public**
- Salve

### **PASSO 4: Testar Localmente**

```bash
# Terminal já deve estar rodando npm run dev
# Se não, execute:
npm run dev
```

Abra: **http://localhost:3000**

### **PASSO 5: Teste o Fluxo Completo**

```
EMAIL: agro.premium@example.com
SENHA: 123456
TIPO: Vendedor
```

✅ **Esperado:**
- [x] Faz login sem erro
- [x] Mostra "Dashboard" no header
- [x] Clica em Dashboard → Vê formulário "Adicionar Produto"
- [x] Edita perfil → Clica "Escolher Imagem" → Seleciona foto
- [x] Faz logout
- [x] Faz login novamente → **Foto está salva!**

---

## 🔧 Se Continuar com Erro de RLS no Storage:

Vá a **Supabase → Storage → profile-images** e execute:

```sql
-- Em Supabase → SQL Editor
DROP POLICY IF EXISTS "Enable read access for all users" ON storage.objects;
DROP POLICY IF EXISTS "Enable insert for users based on user_id" ON storage.objects;

-- Criar políticas simples
CREATE POLICY "Allow all public reads" ON storage.objects FOR SELECT USING (bucket_id = 'profile-images');
CREATE POLICY "Allow all uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'profile-images');
CREATE POLICY "Allow all updates" ON storage.objects FOR UPDATE WITH CHECK (bucket_id = 'profile-images');
CREATE POLICY "Allow all deletes" ON storage.objects FOR DELETE USING (bucket_id = 'profile-images');
```

---

## ✨ Resumo do Que Foi Corrigido:

| Problema | Solução |
|----------|---------|
| Login qualquer email/senha | Removeu fallback localStorage do AuthContext |
| Upload foto não salva | Desabilitou RLS (dev) + UpdateProfile após upload |
| Vendedor não vê Dashboard | Corrigido na página quando user_type = "seller" |
| user_type incorreto | Database SQL atualizado com tipos corretos |

---

**Pronto! Agora deve funcionar tudo! 🎉**
