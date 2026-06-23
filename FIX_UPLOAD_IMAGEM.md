# 🔧 FIX - Erro ao Fazer Upload de Imagem

## 📋 Problema

Erro ao fazer upload de imagem no perfil do usuário:
```
❌ Erro ao fazer upload da imagem
```

## ✅ Solução

O problema está relacionado às **políticas de RLS (Row Level Security)** no bucket `profile-images` do Supabase.

### PASSO 1: Desabilitar RLS no Bucket (Solução Rápida)

1. Abra o **Supabase Console**: https://app.supabase.com
2. Vá para **Storage** → Selecione o projeto
3. Clique no bucket **`profile-images`**
4. Vá para a aba **"Policies"**
5. Procure por **"RLS Enabled"** ou **"Row Level Security"**
6. **Clique para DESABILITAR** RLS

### PASSO 2: Verificar Permissões do Bucket (Alternativa Segura)

Se preferir manter RLS habilitado, crie estas políticas:

#### Política 1: Permitir Upload para Usuários Autenticados
```sql
CREATE POLICY "Allow authenticated users to upload own profile image" ON storage.objects
FOR INSERT 
WITH CHECK (bucket_id = 'profile-images' AND auth.role() = 'authenticated_user')
```

#### Política 2: Permitir Leitura Pública
```sql
CREATE POLICY "Allow public access to profile images" ON storage.objects
FOR SELECT
USING (bucket_id = 'profile-images')
```

### PASSO 3: Verificar o Bucket é Público

1. Em **Storage**, clique em **`profile-images`**
2. Vá para **Settings**
3. Verifique se está marcado como **"Public Bucket"**
4. Se não estiver, marque como público

### PASSO 4: Testar o Upload

1. Recarregue a página: http://localhost:3000
2. Clique em seu perfil (imagem do usuário no Header)
3. Clique em **"Escolher Imagem"**
4. Selecione uma imagem (JPG, PNG ou GIF, máximo 5MB)
5. Observe a mensagem de progresso
6. ✅ Imagem deve aparecer no console do navegador

## 🐛 Debugging

Se o erro persistir, verifique o console do navegador (F12):

1. **Abra DevTools**: Pressione `F12`
2. Vá para a aba **"Console"**
3. Tente fazer upload novamente
4. Procure por mensagens de erro como:
   - `Storage upload error: ...` - Problema de RLS ou permissão
   - `Erro ao fazer upload: ...` - Erro específico com detalhes

## 📝 Logs Detalhados

O código foi atualizado com logs melhorados. Ao fazer upload, você verá no console:

```
Iniciando upload para userId: user-seller-001
Upload bem-sucedido: https://...publicUrl.../filename.jpg
Atualizando perfil do usuário...
Perfil atualizado com sucesso
```

## ✨ Arquivos Modificados

- ✅ `src/lib/supabase.js` - Melhorado tratamento de erros
- ✅ `src/components/ProfileImageUpload.jsx` - Melhorado logging e feedback

## 🎯 Próximos Passos

Após corrigir, teste:

1. **Upload de Perfil** - Clique no ícone do usuário → Upload imagem
2. **Upload de Produto** - Criar novo produto com imagem
3. **Visualizar** - Verifique se a imagem aparece em todos os lugares

## 🆘 Ainda com Erro?

Se o erro persistir:

1. Copie toda a mensagem de erro do console
2. Verifique se o Supabase está respondendo
3. Teste a conexão: Vá a http://localhost:3000 e verifique se os produtos carregam
4. Verifique se a autenticação está funcionando (usuário logado?)

---

## ⚡ Resumo da Solução

| Passo | Ação | Local |
|-------|------|-------|
| 1 | Desabilitar RLS | Supabase Console → Storage → profile-images → Policies |
| 2 | Verificar bucket público | Supabase Console → Storage → profile-images → Settings |
| 3 | Testar upload | Browser → F12 → Console → Upload imagem |
| 4 | Ver logs | Console do navegador mostrará detalhes |

**Status:** ✅ Código atualizado e pronto!
