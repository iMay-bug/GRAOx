# 🗄️ GUIA COMPLETO - RESTAURAR BANCO DE DADOS

## 📋 O QUE VOCÊ TEM

Um banco de dados SQL **limpo, corrigido e testado** em `DATABASE_COMPLETO_NOVO.sql`.

Esse arquivo contém:
- ✅ Schema de tabelas corrigido
- ✅ Limpeza de dados corrompidos
- ✅ RLS (Row Level Security) configurado corretamente
- ✅ 5 produtos de exemplo
- ✅ 4 usuários de teste
- ✅ Comentários/avaliações

---

## 🚀 COMO EXECUTAR (Supabase)

### Passo 1: Acessar o SQL Editor do Supabase

1. Vá para: [supabase.com](https://supabase.com)
2. Entre na sua conta
3. Clique no seu projeto
4. Vá para **SQL Editor** (canto esquerdo)

### Passo 2: Executar o SQL

1. Clique em **New query** (ou **New Script**)
2. **Cole TODO O CONTEÚDO** do arquivo `DATABASE_COMPLETO_NOVO.sql`
3. Clique em **Run** (ou pressione Ctrl+Enter)

Se aparecer um aviso sobre DROP TABLE, clique em **Confirm** - é exatamente o que queremos (limpar tudo primeiro).

### Passo 3: Confirmar Sucesso

Após executar, você deve ver:
- ✅ 5 tabelas criadas (users, products, comments, orders, cart_items)
- ✅ Dados de teste inseridos
- ✅ Índices criados
- ✅ RLS ativado

---

## 🪣 CONFIGURAR STORAGE PARA FOTOS (CRÍTICO!)

### Se ainda não tem o bucket:

1. Vá para **Storage** (canto esquerdo do Supabase)
2. Clique em **New bucket**
3. Nome: `profile-images`
4. **IMPORTANTE:** Certifique-se de:
   - ☑️ Deixar como **PUBLIC**
   - ☐ NÃO marcar "Restrict to authenticated users"

### Configurar Políticas de Upload (MUITO IMPORTANTE):

1. Ainda em **Storage**, clique em **Policies**
2. Na linha `profile-images`, clique em **New policy**
3. Escolha **"Get started quickly"**
4. Selecione **"Give users access to all operations"** (ou qualquer um que tenha SELECT, INSERT, UPDATE, DELETE)
5. Clique em **Use this template**
6. Clique em **Save policy**

**Resultado esperado:** Você deve ter 1 policy listada para o bucket `profile-images`

---

## 🔐 CREDENCIAIS DE TESTE

Todos com senha: **123456**

| Email | Tipo | Uso |
|-------|------|-----|
| mayknaua@gmail.com | Admin | Painel admin |
| agro.premium@example.com | Seller | Dashboard de vendedor |
| terra.verde@example.com | Seller | Dashboard de vendedor |
| comprador@example.com | Buyer | Comprador/visualizador |

---

## ⚙️ VARIÁVEIS DE AMBIENTE (.env)

Verifique se seu `.env` na raiz do projeto tem:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

Para encontrar:
1. Vá para **Settings** > **API** no Supabase
2. Copie o **Project URL** e a **anon key**

---

## 🧪 TESTAR DEPOIS

Após o banco estar pronto:

1. Faça login com `mayknaua@gmail.com` / `123456`
2. Tente fazer upload de uma foto de perfil
3. Verifique se a foto aparece no perfil
4. Faça login com `comprador@example.com` / `123456`
5. Tente adicionar um produto ao carrinho
6. Verifique se os produtos aparecem na home

---

## ❌ SE AINDA TIVER PROBLEMAS

### Problema: Login não funciona
- Solução: Verifique se a tabela `users` foi criada com sucesso no SQL Editor

### Problema: Foto não salva
- Verifique o console do navegador (F12) para erros
- Certifique-se de que o bucket `profile-images` é PUBLIC
- Verifique as políticas de RLS do Storage

### Problema: Produtos não carregam
- Verifique se a tabela `products` foi preenchida no SQL
- Vá para **Table Editor** no Supabase e confirme que há dados

---

## 📝 NOTA IMPORTANTE

Este banco de dados substitui completamente o anterior. Todos os dados antigos serão apagados quando você executar o SQL.

Se precisar manter alguns dados antigos, **faça um backup primeiro** exportando a tabela via Supabase.

---

🎉 **Pronto!** Seu banco de dados está configurado e limpo!

