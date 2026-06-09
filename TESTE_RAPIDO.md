# 🧪 GUIA RÁPIDO DE TESTE - VERIFICAR SE TUDO FUNCIONA

## ✅ CHECKLIST EM 10 MINUTOS

### 1️⃣ PREPARAÇÃO (2 minutos)

```bash
# Terminal 1 - Inicie o servidor
npm run dev

# Deve aparecer algo como:
# VITE v4.x.x ready in xxx ms
# ➜  Local:   http://localhost:5173/
```

---

### 2️⃣ TESTE DE BANCO DE DADOS (3 minutos)

**Supabase Console:**
1. Vá para: supabase.com → Seu projeto
2. **SQL Editor** → Cole TODO o conteúdo de `DATABASE_COMPLETO_NOVO.sql`
3. Clique em **Run**
4. Você deve ver ✅ Success com 0 errors

**Verificar dados:**
1. Vá para **Table Editor**
2. Clique em tabela `users`
3. Você deve ver 4 usuários:
   - mayknaua@gmail.com ✓
   - agro.premium@example.com ✓
   - terra.verde@example.com ✓
   - comprador@example.com ✓

---

### 3️⃣ TESTE DE LOGIN (2 minutos)

**No navegador:**
1. Abra: http://localhost:5173
2. Clique em **Vendedor** (ou **Cliente**)
3. Insira:
   - Email: `mayknaua@gmail.com`
   - Senha: `123456`
4. Clique em **Entrar na Plataforma**

**Resultado esperado:**
- ✅ Login bem-sucedido
- ✅ Redirecionado para a página principal
- ✅ Nome do usuário aparece no menu

---

### 4️⃣ TESTE DE FOTO (2 minutos)

**No navegador (já logado):**
1. Vá para seu **Perfil** ou **Editar Perfil**
2. Clique em **Escolher Imagem**
3. Selecione qualquer foto do seu computador
4. Aguarde o upload (deve dizer "Enviando...")

**Resultado esperado:**
- ✅ Preview da foto aparece
- ✅ Upload completa sem erros
- ✅ Foto persiste após F5 (refresh)

**Verificar no Supabase:**
1. Vá para **Table Editor** → `users`
2. Procure pelo usuário `mayknaua@gmail.com`
3. Clique na coluna `profile_image`
4. Você deve ver uma URL como: 
   ```
   https://seu-projeto.supabase.co/storage/v1/object/public/profile-images/user-admin-001-1234567890.jpg
   ```

---

### 5️⃣ TESTE DE SIGNUP (1 minuto)

**No navegador:**
1. Logout (se estiver logado)
2. Clique em **Vendedor** (ou **Cliente**)
3. Clique em **"Ainda não possui uma conta? Cadastre-se"**
4. Preencha:
   - Nome: Seu Nome
   - Email: testemail@example.com
   - Senha: 123456
   - Confirmar Senha: 123456
5. Clique em **Criar minha conta**

**Resultado esperado:**
- ✅ Conta criada com sucesso
- ✅ Mensagem de sucesso aparece
- ✅ Redirecionado para a home

**Verificar no Supabase:**
1. Vá para **Table Editor** → `users`
2. Procure pelo email que acabou de cadastrar
3. Você deve ver a nova linha ✓

---

## 🔴 SE ALGO NÃO FUNCIONAR

### ❌ Login falha com "Usuário não encontrado"
```
CAUSAS POSSÍVEIS:
1. ✓ O banco SQL não foi executado
2. ✓ O usuário não existe na tabela
3. ✓ Email ou senha incorretos

SOLUÇÃO:
1. Vá para Supabase SQL Editor
2. Execute TODO o conteúdo de DATABASE_COMPLETO_NOVO.sql novamente
3. Limpe cache do navegador (Ctrl+Shift+Delete)
4. Tente fazer login novamente
```

### ❌ Foto não faz upload (erro no console)
```
CAUSAS POSSÍVEIS:
1. ✓ Bucket não é PUBLIC
2. ✓ Políticas RLS não configuradas
3. ✓ CORS issue

SOLUÇÃO:
1. Vá para Supabase → Storage
2. Clique em profile-images → Editar bucket
3. Certifique-se de que é PUBLIC (não privado)
4. Vá para Policies e adicione permissões
5. Limpe cache e tente novamente
```

### ❌ Erro "VITE_SUPABASE_URL não definido"
```
SOLUÇÃO:
1. Crie arquivo .env na raiz:
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
2. Reinicie o servidor (Ctrl+C, depois npm run dev)
```

### ❌ Foto não persiste após refresh (F5)
```
CAUSA: Dados em localStorage, não no Supabase
SOLUÇÃO:
1. Verifique no Supabase se a URL foi salva (Table Editor)
2. Se não estiver, é um bug no updateProfile()
3. Limpe localStorage: F12 → Application → localStorage → Delete all
4. Faça login novamente
```

---

## 📊 TESTE COMPLETO (Tabela de Verificação)

Copie e verifique cada item:

```
TESTE                          STATUS    NOTA
═════════════════════════════════════════════════════
1. Banco SQL executado         ☐ ✓      Sem erros
2. Tabela users tem dados      ☐ ✓      4 usuários presentes
3. Login funciona              ☐ ✓      Credenciais corretas
4. Foto faz upload             ☐ ✓      Sem erros
5. Foto aparece na preview     ☐ ✓      Imagem visível
6. Foto persiste após F5       ☐ ✓      Still there
7. URL salva em DB             ☐ ✓      Supabase tem URL
8. Signup cria novo usuário    ☐ ✓      Novo email registrado
9. Novo usuário em DB          ☐ ✓      Aparece na tabela users
10. Menu mostra nome do user   ☐ ✓      Seu nome visível
═════════════════════════════════════════════════════
```

Se todos marcados com ✓, seu site está **100% FUNCIONANDO**! 🎉

---

## 🔗 LINKS ÚTEIS

- [Supabase Console](https://supabase.com/dashboard)
- [Seu Projeto Supabase](https://supabase.com) → Seu projeto → Table Editor
- [DevTools](chrome://devtools) - F12 para abrir

---

## 💡 DICA PROFISSIONAL

**Sempre que mexer em código:**
1. Limpe cache: Ctrl+Shift+Delete
2. Restart server: Ctrl+C → npm run dev
3. Hard refresh: Ctrl+Shift+R (Chrome/Firefox)
4. Se não funcionar, verifique:
   - Console (F12 → Console tab)
   - Network (F12 → Network tab)
   - Supabase logs

---

🚀 **BOA SORTE! Você consegue!** 🚀

