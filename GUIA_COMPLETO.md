# 🌾 Vendas Agro - Site de Vendas Agrícolas

Um **site moderno e responsivo de vendas de produtos agrícolas** desenvolvido em **React.js com Tailwind CSS**, oferecendo uma plataforma completa para clientes e vendedores.

## ✨ Funcionalidades Implementadas

### 🔐 Autenticação
- ✅ Login e Cadastro com seleção de tipo (Cliente ou Vendedor)
- ✅ Proteção de rotas por tipo de usuário
- ✅ Persistência de sessão com localStorage
- ✅ Validação de senhas (mínimo 6 caracteres)

### 🛍️ Área do Cliente
- ✅ Catálogo completo de produtos
- ✅ Busca e filtro de produtos
- ✅ Página de detalhes com:
  - Preço em destaque
  - Frete por unidade
  - Cálculo automático de total (Preço + Frete)
  - Especificações técnicas
  - Avaliações e comentários
  - Controle de quantidade
- ✅ Carrinho de compras com:
  - Adicionar/remover produtos
  - Alterar quantidade
  - Cálculo automático de subtotal + frete + total
  - Persistência de dados
- ✅ Botão de checkout (Finalizar Compra)

### 🏪 Área do Vendedor
- ✅ Dashboard com estatísticas:
  - Total de produtos
  - Total de vendas
  - Avaliação média
- ✅ Gerenciamento de produtos:
  - **Criar** novo produto
  - **Editar** produtos existentes
  - **Deletar** produtos
  - Campos: Nome, Preço, Frete, Descrição, Detalhes Técnicos
- ✅ Tabela com listagem completa de produtos
- ✅ Interface intuitiva com modal

### 🌓 Modo Claro/Escuro
- ✅ Botão toggle no header
- ✅ Persistência de preferência
- ✅ Aplicado em todas as páginas
- ✅ Cores otimizadas para ambos os modos

### 📱 Design e UX
- ✅ **Totalmente responsivo** (Mobile, Tablet, Desktop)
- ✅ Interface moderna e intuitiva
- ✅ Cores harmoniosas (verde e azul)
- ✅ Ícones da Lucide React
- ✅ Feedback visual em interações
- ✅ Transições suaves

## 🛠️ Stack Tecnológico

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| React | 18.2.0 | Framework principal |
| React Router | 6.20.0 | Roteamento |
| Tailwind CSS | 3.4.1 | Estilos |
| Vite | 5.0.8 | Build tool |
| Lucide React | 0.294.0 | Ícones |

## 🚀 Como Começar

### Instalação
```bash
# 1. Entrar na pasta do projeto
cd "SITE VENDAS AGRO"

# 2. Instalar dependências
npm install

# 3. Iniciar servidor de desenvolvimento
npm run dev
```

O site abrirá automaticamente em `http://localhost:3000`

### Build para Produção
```bash
npm run build
```

## 📖 Guia de Uso

### Para Clientes 👤
1. Clique em **"Cliente"** na tela inicial
2. Faça **Cadastro** ou **Login**
3. Navegue pelo catálogo
4. Clique em **"Ver Detalhes"** para ver preço, frete e especificações
5. Use **+/-** para escolher quantidade
6. Clique em **"Adicionar ao Carrinho"**
7. Acesse o **Carrinho** (ícone de bolsa no header)
8. Revise e clique em **"Finalizar Compra"**

### Para Vendedores 🏪
1. Clique em **"Vendedor"** na tela inicial
2. Faça **Cadastro** ou **Login**
3. Acesse o **Dashboard** (link no header)
4. Clique em **"Novo Produto"**
5. Preencha:
   - Nome do produto
   - Preço
   - Frete (por unidade)
   - Descrição
   - Detalhes técnicos
6. Clique em **"Criar Produto"**
7. Gerencie seus produtos: **Editar** ✏️ ou **Deletar** 🗑️

## 🎨 Características de Design

### Cores Principais
- **Primária**: Verde Esmeralda (#10b981)
- **Secundária**: Índigo (#6366f1)
- **Fundo Claro**: Branco e Cinza
- **Fundo Escuro**: Azul Marinho e Cinza Escuro

### Componentes
- Header com navegação e dark mode
- Cards de produtos com hover effects
- Modal para formulários
- Tabelas responsivas
- Estatísticas em cards coloridos
- Botões e inputs com validação

## 📊 Estrutura de Dados

### Contextos (State Management)
- **AuthContext**: Gerencia autenticação e dark mode
- **ProductContext**: Gerencia produtos e carrinho

### Dados de Exemplo
O projeto vem com 3 produtos padrão para testes:
1. Sementes de Milho - R$ 245,90 + R$ 25,00 de frete
2. Fertilizante NPK - R$ 89,50 + R$ 15,00 de frete
3. Defensivo Agrícola - R$ 120,00 + R$ 12,00 de frete

## 🔄 Fluxo de Dados

```
Login/Cadastro
    ↓
Cliente ou Vendedor?
    ↓
   /→ Cliente → Home → Produtos → Detalhes → Carrinho → Checkout
   |
   └→ Vendedor → Dashboard → Gerenciar Produtos
```

## 💾 Persistência de Dados

Todos os dados são salvos em **localStorage**:
- Usuário autenticado
- Preferência de dark mode
- Itens do carrinho
- Produtos cadastrados

## ✅ Testes Realizados

- [x] Cadastro de cliente
- [x] Login de cliente
- [x] Visualização de produtos
- [x] Cálculo de preço + frete
- [x] Adicionar ao carrinho
- [x] Ver resumo do carrinho
- [x] Dark mode toggle
- [x] Cadastro de vendedor
- [x] Criar novo produto
- [x] Editar produto
- [x] Deletar produto
- [x] Dashboard com estatísticas
- [x] Responsividade móvel

## 🎯 Próximos Passos (Ideias)

- [ ] Integração com gateway de pagamento (Stripe/PayPal)
- [ ] Sistema de avaliações com comentários
- [ ] Histórico de pedidos
- [ ] Notificações de pedidos
- [ ] Chat entre cliente e vendedor
- [ ] Filtros avançados (preço, categoria, etc)
- [ ] Sistema de wishlist/favoritos
- [ ] Rastreamento de frete
- [ ] Relatórios de vendas para vendedores
- [ ] Sistema de cupons e descontos

## 🐛 Troubleshooting

### Porta 3000 já em uso
```bash
# Mude a porta no vite.config.js
```

### Problemas com PostCSS
O arquivo `postcss.config.js` já foi configurado para ESM.

### Dados não persistem
Limpe o localStorage:
```javascript
localStorage.clear()
```

## 📞 Suporte

Para dúvidas ou problemas, revise:
1. O arquivo README.md original
2. Exemplos de uso nas páginas
3. Logs do console (F12)

## 📄 Licença

Este projeto é open-source e pode ser modificado livremente.

---

**Desenvolvido com ❤️ usando React.js e Tailwind CSS**

**Versão**: 0.1.0
**Última atualização**: Junho 2026
