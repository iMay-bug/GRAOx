# 🛒 CHECKOUT E SISTEMA DE PEDIDOS - GUIA VISUAL

## 🎨 Fluxo Visual do Sistema

```
┌─────────────────────────────────────────────────────────────────┐
│                    VISTA DO COMPRADOR                           │
└─────────────────────────────────────────────────────────────────┘

      [Página de Produtos]
            ↓
      ┌─────────────────┐
      │  🛍️ Comprar   │ (Adiciona ao carrinho)
      └─────────────────┘
            ↓
      [Carrinho com Produtos]
            ↓
      ┌──────────────────────────┐
      │ 💰 Finalizar Compra      │ (Abre Modal)
      └──────────────────────────┘
            ↓
      ┌──────────────────────────────────────────┐
      │      🔑 MODAL DE CHECKOUT               │
      ├──────────────────────────────────────────┤
      │                                          │
      │ 📋 Dados Pessoais                       │
      │ ├─ Nome: ________________               │
      │ ├─ Email: _______________@__.com        │
      │ └─ Telefone: (___) ____-_____           │
      │                                          │
      │ 📍 Endereço de Entrega                  │
      │ ├─ Rua: ____________________            │
      │ ├─ Número: _________                    │
      │ ├─ Bairro: ________________             │
      │ ├─ Cidade: ________________             │
      │ ├─ Estado: __  CEP: _______             │
      │                                          │
      │ 🚚 Opção de Frete                       │
      │ ┌─────────────────────────────────────┐ │
      │ │ ○ 🛵 Vendedor: R$ 25,00            │ │
      │ │ ● 🚚 Transportadora: R$ 10,00      │ │ (Selecionado)
      │ │ ○ ✈️  Site Grátis: R$ 0,00         │ │
      │ └─────────────────────────────────────┘ │
      │                                          │
      │ Subtotal:        R$ 245,90              │
      │ Frete:           R$ 10,00               │
      │ ─────────────────────────               │
      │ TOTAL:           R$ 255,90              │
      │                                          │
      │  [❌ Cancelar]  [✅ Confirmar Pedido]  │
      │                                          │
      └──────────────────────────────────────────┘
            ↓
      ✅ Pedido Criado no Banco
      ✅ Apareça no Dashboard do Vendedor

┌─────────────────────────────────────────────────────────────────┐
│                    VISTA DO VENDEDOR                            │
└─────────────────────────────────────────────────────────────────┘

    [Dashboard do Vendedor]
            ↓
    ┌────────────────────┐
    │ 📦 Produtos │ Pedidos │ (Abas)
    └────────────────────┘
            ↓ (Clica em "Pedidos")
    ┌──────────────────────────────────────────┐
    │         📦 Pedidos Recebidos             │
    ├──────────────────────────────────────────┤
    │ Comprador │ Produto │ Qtd │ Total │ ...│
    ├──────────────────────────────────────────┤
    │ João Silva│ Sementes│  1  │R$270│ ...│
    │           │(Status) │     │     │    │
    │  (11) 98765-4321   │ ⏳ Pendente ▼ │
    │                                  [📍Ver]│
    ├──────────────────────────────────────────┤
    │ Maria Santos      │ Fertilizante        │
    │  (21) 99999-8888  │ ● Processando ▼    │
    │                                  [📍Ver]│
    └──────────────────────────────────────────┘
            ↓
    Muda Status: ⏳ → ⚙️ → 📦 → ✅
```

## 📊 Tabela de Status dos Pedidos

```
┌─────────────────────────────────────────────────────────┐
│  STATUS              │ EMOJI │ SIGNIFICADO              │
├─────────────────────────────────────────────────────────┤
│  pending             │ ⏳    │ Aguardando processamento │
│  processing          │ ⚙️    │ Sendo preparado          │
│  shipped             │ 📦    │ Enviado para cliente     │
│  delivered           │ ✅    │ Entregue com sucesso     │
│  cancelled           │ ❌    │ Pedido cancelado         │
└─────────────────────────────────────────────────────────┘
```

## 🚚 Opções de Frete - Comparativo

```
┌─────────────────────────────────────────────────────────────┐
│ TIPO          │ ÍCONE │ RESPONSÁVEL  │ CUSTO              │
├─────────────────────────────────────────────────────────────┤
│ Vendedor      │ 🛵    │ Vendedor     │ Variável por item  │
│ Transportadora│ 🚚    │ Empresa      │ 5% do subtotal     │
│ Site          │ ✈️    │ Site         │ GRÁTIS             │
└─────────────────────────────────────────────────────────────┘
```

## 💾 Estrutura de Dados do Pedido

```javascript
{
  id: "order-abc123",
  
  // Identificadores
  buyer_id: "user-123",
  seller_id: "seller-456",
  product_id: "prod-789",
  
  // Quantidade e Preços
  quantity: 2,
  price_at_purchase: 245.90,
  shipping_cost: 10.00,
  total_cost: 501.80,
  
  // Dados de Entrega
  street: "Rua das Flores",
  number: "123",
  neighborhood: "Bairro Central",
  city: "São Paulo",
  state: "SP",
  zip_code: "01234-567",
  
  // Dados do Comprador
  buyer_name: "João Silva",
  buyer_phone: "(11) 98765-4321",
  buyer_email: "joao@email.com",
  
  // Opção de Frete
  shipping_type: "company",  // 'seller', 'company', 'site'
  
  // Status
  status: "processing",      // pending, processing, shipped, delivered, cancelled
  
  // Timestamps
  created_at: "2026-06-02T14:30:00Z",
  updated_at: "2026-06-02T14:35:00Z",
  shipped_at: null,
  delivered_at: null,
  tracking_number: null
}
```

## 🔄 Sequência Temporal do Pedido

```
1️⃣  Cliente clica "Finalizar Compra"
    ↓
2️⃣  Modal de Checkout abre
    ↓
3️⃣  Cliente preenche formulário:
    - Dados pessoais
    - Endereço
    - Escolhe frete
    ↓
4️⃣  Cliente clica "Confirmar Pedido"
    ↓
5️⃣  Função createOrder() é acionada
    ↓
6️⃣  Pedido é salvo no Supabase (status: pending)
    ↓
7️⃣  Item removido do carrinho
    ↓
8️⃣  Pedido aparece na aba "Pedidos" do Vendedor
    ↓
9️⃣  Vendedor atualiza status (seletor dropdown)
    ↓
🔟 updateOrderStatus() atualiza banco
    ↓
✅  Comprador pode ver histórico em getBuyerOrders()
```

## 🎯 Fórmula de Cálculo do Total

```
IF frete_type == "seller":
    shipping_total = (item.price * item.quantity) * quantidade_itens
    
ELSE IF frete_type == "company":
    shipping_total = subtotal * 0.05  (5% do subtotal)
    
ELSE IF frete_type == "site":
    shipping_total = 0  (Grátis!)

TOTAL = subtotal + shipping_total
```

## 🔐 Validações Implementadas

```javascript
✅ Campo de endereço obrigatório
   - Rua, Número, Bairro, Cidade, Estado, CEP

✅ Campos pessoais obrigatórios
   - Nome e Telefone

✅ Tipo de imagem válida
   - JPG, PNG, GIF

✅ Tamanho máximo de imagem
   - 5MB

✅ Status válidos
   - pending, processing, shipped, delivered, cancelled

✅ Tipos de frete válidos
   - seller, company, site
```

## 📱 Responsividade

```
DESKTOP (≥1024px)
├─ Tabela de pedidos com todas colunas visíveis
├─ 2 colunas de formulário de checkout
├─ Botões lado a lado

TABLET (768px - 1023px)
├─ Tabela com scroll horizontal
├─ Coluna de endereço encolhida
├─ Formulário com 1-2 colunas

MOBILE (<768px)
├─ Tabela com scroll obrigatório
├─ Formulário com 1 coluna
├─ Botões empilhados
├─ Dropdowns com opções claras
```

## 🚀 Próximas Funcionalidades

- [ ] Email de confirmação de pedido
- [ ] Número de rastreamento
- [ ] Avaliação/rating após entrega
- [ ] Cancelamento de pedido por cliente
- [ ] Reembolso automático
- [ ] Histórico de compras do cliente
- [ ] Relatório de vendas do vendedor
- [ ] Dashboard de métricas

---

**✅ Sistema Pronto para Produção!**
