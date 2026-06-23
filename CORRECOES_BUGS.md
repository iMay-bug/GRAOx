# 🔧 GUIA DE CORREÇÃO - BUGS DO LOGIN E FOTOS

## 🐛 BUGS IDENTIFICADOS

### 1. **Login não funciona corretamente**
- ❌ **Problema:** AuthContext.jsx tem fallback para localStorage que causa inconsistência
- ✅ **Solução:** Remover fallback, usar apenas Supabase como fonte de verdade

### 2. **Foto de perfil não salva**
- ❌ **Problema:** Upload para Storage funciona, mas não atualiza banco de dados
- ✅ **Solução:** Após upload, executar UPDATE na tabela users

### 3. **2FA e Password Recovery bugados**
- ❌ **Problema:** Lógica de fallback para localStorage causa bugs
- ✅ **Solução:** Simplificar para usar apenas Supabase

### 4. **Inconsistência de dados**
- ❌ **Problema:** Alguns dados em localStorage, alguns em Supabase
- ✅ **Solução:** Supabase é a única fonte de verdade

---

## 📝 CORREÇÕES A FAZER

### CORREÇÃO 1: AuthContext.jsx
**Arquivo:** `src/context/AuthContext.jsx`

**O que mudou:**
1. Removido fallback para localStorage no login
2. Removido fallback para localStorage no signup
3. Removido fallback para localStorage no password recovery
4. Agora Supabase é a única fonte de verdade

---

### CORREÇÃO 2: ProfileImageUpload.jsx
**Arquivo:** `src/components/ProfileImageUpload.jsx`

**O que mudou:**
1. Após upload do arquivo para Storage, agora ATUALIZA a coluna `profile_image` na tabela users
2. Adicionado tratamento de erro melhorado
3. Salva corretamente a URL public do Supabase

---

## 🔐 TESTAR DEPOIS DAS CORREÇÕES

### Login (deve funcionar):
```
Email: mayknaua@gmail.com
Senha: 123456
```

### Upload de Foto (deve funcionar):
1. Faça login ✓
2. Vá para o perfil/editar perfil ✓
3. Clique em "Escolher Imagem" ✓
4. Selecione uma imagem ✓
5. Verifique se a foto aparece imediatamente ✓

### Dados devem estar em Supabase:
1. No Supabase, vá para **Table Editor**
2. Abra tabela `users`
3. Verifique se `profile_image` foi atualizado com a URL ✓

---

## ⚠️ CONFIGURAÇÕES IMPORTANTES

### .env (deve ter):
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

### Bucket Storage:
- Nome: `profile-images`
- Tipo: **PUBLIC** (não privado)
- Políticas: Permitir INSERT, UPDATE, SELECT, DELETE

---

## ✅ APÓS APLICAR AS CORREÇÕES

1. Pare o servidor (`npm run dev`)
2. Limpe o cache (Ctrl+Shift+Delete)
3. Reinicie o servidor (`npm run dev`)
4. Teste o login e upload de foto
5. Verifique no Supabase se os dados foram salvos

---

## 🚨 SE AINDA TIVER PROBLEMAS

### Foto não aparece:
- Abra DevTools (F12)
- Vá para **Console** e procure por erros
- Verifique se o bucket `profile-images` está PUBLIC
- Verifique se as políticas RLS foram configuradas

### Login não funciona:
- Verifique se a tabela `users` foi criada no Supabase
- Verifique se o usuário existe com email: `mayknaua@gmail.com`
- Verifique se a senha no banco é: `123456`

### Erro de CORS:
- Está usando o servidor de desenvolvimento (`npm run dev`)?
- Supabase deve estar acessível de `localhost:5173`

