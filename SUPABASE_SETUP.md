# Configuração do Supabase

## Passo 1: Criar uma conta no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "Start your project"
3. Faça login com GitHub ou crie uma conta
4. Crie uma novo projeto

## Passo 2: Obter as chaves de API

1. No painel do Supabase, vá para **Settings** > **API**
2. Copie:
   - **Project URL** (será usado como VITE_SUPABASE_URL)
   - **anon public** key (será usado como VITE_SUPABASE_ANON_KEY)

## Passo 3: Criar e Configurar o Bucket de Armazenamento (Storage)

1. No painel lateral do Supabase, vá para **Storage**.
2. Clique em **New bucket** (ou **Create a new bucket**).
3. Nome do bucket: `profile-images`
4. **IMPORTANTE:** Certifique-se de **desativar** a opção **"Restrict it to authenticated users"** (deixando o bucket **Público**).
5. Clique em **Create bucket**.

### ⚠️ ADICIONAR POLÍTICA DE UPLOAD (CRÍTICO para evitar erros):
Por padrão, o Supabase bloqueia uploads externos de imagens. Para permitir que os usuários enviem fotos de perfil, siga estes passos:
1. Ainda na aba **Storage**, clique em **Policies** (no menu lateral esquerdo sob a seção Storage).
2. Na tabela de políticas para o bucket `profile-images`, clique no botão **New policy** (do lado de **Object policies**).
3. Escolha a opção **"Get started quickly"** (Criar a partir de modelos prontos).
4. Selecione o modelo **"Give users access to all operations"** (ou escolha "Give anonymous users write access" se preferir).
5. Certifique-se de que os campos **SELECT**, **INSERT**, **UPDATE** e **DELETE** estejam marcados.
6. Clique em **Use this template**, depois em **Review** e por fim em **Save policy**.

Pronto! Agora o Supabase permitirá o upload e substituição de fotos de perfil com sucesso!

## Passo 4: Configurar .env

Crie um arquivo `.env` na raiz do projeto com:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

Substitua os valores pelos seus:
- `seu-projeto` é o ID do seu projeto (encontrado na URL do Supabase)
- `sua-chave-anonima-aqui` é a chave pública do Supabase

## Passo 5: Criar a tabela users (opcional)

Se desejar armazenar os dados também no banco de dados:

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  phone TEXT,
  bio TEXT,
  profile_image TEXT,
  user_type TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Código SQL para criar a tabela completa:

```sql
-- Criar tabela users
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  phone TEXT,
  bio TEXT,
  profile_image TEXT,
  user_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar índices para melhor performance
CREATE INDEX users_email_idx ON users(email);
CREATE INDEX users_user_type_idx ON users(user_type);
```

## Estrutura do bucket:

O bucket `profile-images` armazena as imagens no seguinte padrão:
```
profile-images/
  ├── [user-id]-[timestamp].jpg
  ├── [user-id]-[timestamp].png
  └── ...
```

## Como usar

Após configurar o `.env` e reiniciar o servidor (`npm run dev`), você poderá:

1. Clicar no botão "Editar Perfil"
2. Clicar em "Escolher Imagem"
3. Selecionar uma imagem do seu computador
4. A imagem será automaticamente enviada para o Supabase
5. Clicar em "Salvar Alterações"

A foto será armazenada no Supabase Storage e a URL será salva no contexto de autenticação.
