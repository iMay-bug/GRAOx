# 📸 Sistema de Upload de Foto de Perfil com Supabase

## 🎯 O que foi implementado

✅ Upload de foto de perfil diretamente no modal de edição  
✅ Armazenamento das fotos no Supabase Storage  
✅ Exibição da foto no Header (com initial como fallback)  
✅ Exibição da foto no Dashboard do Vendedor  
✅ Validação de tipos de arquivo (apenas imagens)  
✅ Limite de tamanho (máximo 5MB)  
✅ Preview antes do upload  
✅ Interface responsiva com dark mode

---

## 🚀 Como Usar

### 1. Configurar Supabase

Siga o arquivo **SUPABASE_SETUP.md** para:
- Criar uma conta no Supabase
- Obter as chaves de API
- Criar o bucket `profile-images`

### 2. Configurar .env

Edite o arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

### 3. Criar a Tabela (Opcional)

Se desejar armazenar os dados no banco de dados também, execute o SQL do arquivo **DATABASE_SCHEMA.sql** no Supabase.

### 4. Usar o Sistema

#### Para Clientes:
1. Clique na foto de perfil no header (ou no ícone com sua inicial)
2. Clique em "Escolher Imagem"
3. Selecione uma imagem do seu computador
4. Clique em "Salvar Alterações"

#### Para Vendedores:
1. Clique no botão "Editar Perfil" no dashboard
2. Clique em "Escolher Imagem"
3. Selecione uma imagem
4. Clique em "Salvar Alterações"

---

## 📁 Arquivos Criados/Modificados

### Novos Arquivos:

```
├── .env                          # Credenciais do Supabase (você preenche)
├── .env.example                  # Exemplo do .env
├── src/lib/supabase.js          # Configuração do Supabase
├── src/components/ProfileImageUpload.jsx  # Componente de upload
├── SUPABASE_SETUP.md            # Guia de configuração do Supabase
└── DATABASE_SCHEMA.sql          # Schema SQL para o banco de dados
```

### Arquivos Modificados:

```
├── src/context/AuthContext.jsx          # Adicionado profileImage ao estado
├── src/components/EditProfileModal.jsx  # Adicionado upload de imagem
├── src/components/Header.jsx            # Exibe foto de perfil
└── src/pages/SellerDashboard.jsx       # Exibe foto do vendedor
```

---

## 🔧 Estrutura do Supabase

### Bucket (Storage):

```
profile-images/
├── abc123xyz-1701234567890.jpg
├── def456uvw-1701234567891.png
└── ghi789tsr-1701234567892.gif
```

**Padrão de nomenclatura:** `{user-id}-{timestamp}.{extensão}`

### Tabela Users (Opcional):

```sql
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
```

---

## 📝 Funcionamento

### Fluxo de Upload:

1. Usuário clica em "Editar Perfil"
2. Abre o modal de edição
3. Clica em "Escolher Imagem"
4. Seleciona uma imagem do computador
5. Preview da imagem é exibido
6. Clica em "Salvar Alterações"
7. Imagem é enviada para Supabase Storage
8. URL é retornada e salva no contexto
9. Perfil é atualizado no localStorage
10. Foto aparece no header e/ou dashboard

### Validações:

- ✅ Apenas arquivos de imagem (jpg, png, gif, etc)
- ✅ Máximo 5MB
- ✅ Preview local antes do upload
- ✅ Mensagens de erro clara

---

## 🎨 Componentes

### ProfileImageUpload.jsx

Componente reutilizável para upload de imagem:

```jsx
<ProfileImageUpload
  userId={user?.id}
  currentImage={formData.profileImage}
  onImageChange={handleImageChange}
/>
```

**Props:**
- `userId`: ID do usuário (necessário para nomenclatura do arquivo)
- `currentImage`: URL da imagem atual (para preview)
- `onImageChange`: Callback quando imagem é alterada

---

## 💾 Armazenamento

### localStorage:

O perfil é salvo no localStorage com:
```json
{
  "id": "abc123xyz",
  "email": "joao@example.com",
  "userType": "buyer",
  "name": "João Silva",
  "phone": "(11) 98765-4321",
  "bio": "Sou um cliente",
  "profileImage": "https://seu-projeto.supabase.co/storage/v1/object/public/profile-images/abc123xyz-1701234567890.jpg",
  "createdAt": "2026-06-02T11:28:14.258Z"
}
```

### Supabase Storage:

Imagens são salvas em `/profile-images/` com URL pública:
```
https://seu-projeto.supabase.co/storage/v1/object/public/profile-images/{filename}
```

---

## 🔐 Segurança

- ✅ Validação de tipo de arquivo no frontend
- ✅ Limite de tamanho (5MB)
- ✅ Supabase Storage com acesso público controlado
- ✅ Nomes de arquivo únicos (user-id + timestamp)

---

## 🐛 Troubleshooting

### "net::ERR_BLOCKED_BY_ORB" para imagens externas

Isso é esperado para imagens do Unsplash. As fotos de perfil do Supabase funcionarão normalmente.

### Imagem não aparece após upload

1. Verifique se o bucket `profile-images` foi criado
2. Verifique se o bucket está com acesso público
3. Verifique se as credenciais no `.env` estão corretas
4. Recarregue a página (F5)

### Erro "Upload error"

1. Verifique se o arquivo é uma imagem válida
2. Verifique se o arquivo tem menos de 5MB
3. Verifique a conexão com a internet
4. Abra o console (F12) para ver o erro detalhado

---

## 📚 Documentos Inclusos

- **SUPABASE_SETUP.md** - Guia completo de configuração do Supabase
- **DATABASE_SCHEMA.sql** - Schema SQL com exemplos
- **README.md** - Este arquivo

---

## ✨ Próximos Passos (Opcionais)

- [ ] Integrar com banco de dados (salvar também no Supabase)
- [ ] Permitir edição de foto sem abrir modal completo
- [ ] Adicionar crop/resize de imagem
- [ ] Integrar com autenticação do Supabase
- [ ] Adicionar histórico de fotos
- [ ] Permitir múltiplas fotos de perfil

---

## 📞 Suporte

Se encontrar algum problema:

1. Verifique o arquivo `.env`
2. Recarregue a página
3. Verifique o console (F12) para erros
4. Revise o SUPABASE_SETUP.md

---

**Pronto para usar! 🎉**
