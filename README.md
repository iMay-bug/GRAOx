# 🌾 Vendas Agro - Plataforma de Vendas

Um site moderno de vendas de produtos agrícolas desenvolvido em React.js com Tailwind CSS, apresentando autenticação de usuários, gestão de produtos e modo claro/escuro.

## 🎯 Recursos Principais

### 👥 Autenticação de Usuários
- Login e cadastro com seleção de tipo (Cliente ou Vendedor)
- Gestão de sessões com localStorage
- Proteção de rotas autenticadas

### 🛒 Cliente
- Visualizar catálogo de produtos
- Buscar produtos por nome ou vendedor
- Ver detalhes completos com preço e frete
- Adicionar produtos ao carrinho
- Gerenciar carrinho (adicionar, remover, alterar quantidade)
- Visualizar resumo de compra

### 🏪 Vendedor
- Dashboard com estatísticas
- Cadastro de novos produtos
- Edição de produtos existentes
- Exclusão de produtos
- Gestão de preços e fretes

### 🌓 Modo Claro/Escuro
- Toggle de tema em tempo real
- Persistência de preferência do usuário
- Design responsivo em ambos os modos

## 🚀 Instalação e Uso

### Pré-requisitos
- Node.js 16+ instalado
- npm ou yarn

### Passo 1: Instalar Dependências
```bash
npm install
```

### Passo 2: Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```

O site abrirá automaticamente em `http://localhost:3000`

### Passo 3: Fazer Build para Produção
```bash
npm run build
```

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── Header.jsx           # Cabeçalho com navegação e dark mode
│   └── ProtectedRoute.jsx   # Componente para proteger rotas
├── context/
│   ├── AuthContext.jsx      # Contexto de autenticação
│   └── ProductContext.jsx   # Contexto de produtos
├── pages/
│   ├── Login.jsx            # Página de login/cadastro
│   ├── Home.jsx             # Listagem de produtos
│   ├── ProductDetail.jsx    # Detalhes do produto
│   ├── Cart.jsx             # Carrinho de compras
│   └── SellerDashboard.jsx  # Dashboard do vendedor
├── App.jsx                  # Componente principal
├── main.jsx                 # Ponto de entrada
└── index.css                # Estilos globais
```

## 🧪 Como Testar

### Teste como Cliente
1. Clique em "Cliente" na página inicial
2. Cadastre-se com qualquer email e senha
3. Navegue pelo catálogo
4. Clique em "Ver Detalhes" para ver informações completas do produto
5. Adicione produtos ao carrinho
6. Acesse o carrinho para revisar e finalizar compra

### Teste como Vendedor
1. Clique em "Vendedor" na página inicial
2. Cadastre-se com qualquer email e senha
3. Acesse o Dashboard
4. Clique em "Novo Produto" para cadastrar produtos
5. Edite ou delete seus produtos

## 🎨 Tecnologias Utilizadas

- **React.js** - Biblioteca UI
- **React Router** - Navegação entre páginas
- **Tailwind CSS** - Framework de estilos
- **Lucide React** - Ícones
- **Vite** - Bundler e dev server

## 🔒 Segurança

- Autenticação baseada em Context API
- Dados armazenados em localStorage (development)
- Senhas com validação mínima (min 6 caracteres)
- Proteção de rotas por tipo de usuário

## 📱 Responsividade

O site é totalmente responsivo e funciona perfeitamente em:
- Desktop
- Tablet
- Mobile

## 🌓 Modo Claro/Escuro

O botão de alternância está no cabeçalho. A preferência é salva automaticamente no navegador.

## 📦 Produtos Padrão

O sistema vem com 3 produtos de exemplo:
1. Sementes de Milho - R$ 245,90
2. Fertilizante NPK 10-10-10 - R$ 89,50
3. Defensivo Agrícola - R$ 120,00

## 🚀 Próximas Funcionalidades (Ideias)

- [ ] Integração com gateway de pagamento
- [ ] Sistema de avaliações e comentários
- [ ] Histórico de pedidos
- [ ] Notificações de pedidos
- [ ] Chat entre cliente e vendedor
- [ ] Filtros avançados de produtos
- [ ] Sistema de wishlist
- [ ] Rastreamento de frete

## 📝 Licença

Este projeto é de código aberto e pode ser modificado livremente.

## 👨‍💻 Autor

Desenvolvido como uma plataforma SaaS de vendas agrícolas.

---

**Desenvolvido com ❤️ em React.js e Tailwind CSS**
