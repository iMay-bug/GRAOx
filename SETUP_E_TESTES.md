# 🔧 SETUP E TESTES - CHECKOUT SYSTEM

## ⚠️ PASSO 1: EXECUTAR SQL NO SUPABASE (OBRIGATÓRIO!)

### Como Fazer:

1. **Abra o Supabase**
   - Vá para: https://app.supabase.com
   - Faça login em sua conta
   - Selecione seu projeto

2. **Acesse o SQL Editor**
   - No menu lateral, clique em "SQL Editor"
   - Ou: "SQL" → "SQL Editor"

3. **Cole o SQL**
   - Clique em "New Query" ou "+"
   - Cole o conteúdo do arquivo: `UPDATE_ORDERS_TABLE.sql`
   - Arquivo localizado em: `c:\Users\Mayk\Desktop\SITE VENDAS AGRO\UPDATE_ORDERS_TABLE.sql`

4. **Execute o Script**
   - Clique em botão ▶️ "Run" (verde, no topo)
   - Aguarde a mensagem "Success" ✅

5. **Verifique os Campos**
   - Vá em: "Tables" → "orders"
   - Veja se os novos campos aparecem:
     ✅ shipping_type
     ✅ street, number, neighborhood, city, state, zip_code
     ✅ buyer_name, buyer_phone, buyer_email

### SQL a Executar:
```sql
-- ============================================================
-- ATUALIZAR TABELA ORDERS COM NOVOS CAMPOS
-- ============================================================

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS shipping_type TEXT DEFAULT 'seller' CHECK (shipping_type IN ('seller', 'company', 'site')),
ADD COLUMN IF NOT EXISTS street TEXT,
ADD COLUMN IF NOT EXISTS number TEXT,
ADD COLUMN IF NOT EXISTS neighborhood TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS state TEXT,
ADD COLUMN IF NOT EXISTS zip_code TEXT,
ADD COLUMN IF NOT EXISTS buyer_name TEXT,
ADD COLUMN IF NOT EXISTS buyer_phone TEXT,
ADD COLUMN IF NOT EXISTS buyer_email TEXT;

CREATE INDEX IF NOT EXISTS orders_seller_status_idx ON orders(seller_id, status);
```

---

## ✅ PASSO 2: TESTAR CHECKOUT COMO CLIENTE

### Preparar:

1. **Abrir navegador**
   - URL: `http://localhost:3000`

2. **Limpar dados antigos (Opcional)**
   - Abra DevTools (F12)
   - Console → Execute:
   ```javascript
   localStorage.clear()
   ```

### Fluxo de Teste 1: Adicionar ao Carrinho

1. **Na Home (http://localhost:3000)**
   - Veja lista de produtos
   - Clique em "🛍️ Comprar" em qualquer produto

2. **Verifique o Carrinho**
   - Clique no ícone do carrinho (topo direito)
   - Deve ver o produto adicionado

### Fluxo de Teste 2: Finalizar Compra

1. **Abra o Carrinho**
   - URL: `http://localhost:3000/cart`
   - Ou clique no ícone do carrinho

2. **Clique "Finalizar Compra"**
   - Botão verde no canto inferior direito
   - Deve abrir Modal de Checkout ✅

3. **Preencha o Formulário**

   **Dados Pessoais:**
   ```
   Nome: João Silva (ou seu nome)
   Email: joao@email.com (preenchido automaticamente)
   Telefone: (11) 98765-4321
   ```

   **Endereço:**
   ```
   Rua: Rua das Flores
   Número: 123
   Bairro: Centro
   Cidade: São Paulo
   Estado: SP
   CEP: 01234-567
   ```

   **Frete (Selecione uma opção):**
   - ○ 🛵 Frete pelo Vendedor
   - ● 🚚 Frete pela Transportadora (SELECIONADO)
   - ○ ✈️ Frete Grátis do Site

4. **Clique "Confirmar Pedido"**
   - Botão verde com valor total
   - Exemplo: `Confirmar Pedido - R$ 255.90`

5. **Verifique o Resultado**
   - ✅ Alert: "✅ Pedido realizado com sucesso!"
   - ✅ Modal fecha
   - ✅ Carrinho fica vazio
   - ✅ Pedido salvo no Supabase

### Verificar no Supabase

1. **Vá para Supabase**
2. **Tables** → **orders**
3. **Veja a linha nova com:**
   - buyer_name: "João Silva"
   - buyer_email: "joao@email.com"
   - buyer_phone: "(11) 98765-4321"
   - street: "Rua das Flores"
   - number: "123"
   - city: "São Paulo"
   - status: "pending"
   - shipping_type: "company"

---

## 🎯 PASSO 3: TESTAR COMO VENDEDOR

### Requisitos:

1. **Login como Vendedor**
   - Email: `agro.premium@example.com`
   - Senha: `123456`

2. **Vá ao Dashboard**
   - URL: `http://localhost:3000/seller/dashboard`
   - Ou clique em "Dashboard" no menu

### Fluxo: Ver Pedidos

1. **No Dashboard, veja as abas:**
   ```
   📦 Produtos (3)  |  Pedidos (1)
   ```

2. **Clique na aba "Pedidos"**
   - Deve ver tabela com pedido que criou como cliente

3. **Verifique as Colunas:**
   - ✅ Comprador: "João Silva"
   - ✅ Produto: "prod-001" (ou ID)
   - ✅ Qtd: "1"
   - ✅ Total: "R$ 270.90"
   - ✅ Frete: "🚚 R$ 10.00"
   - ✅ Status: Dropdown com "⏳ Pendente" selecionado
   - ✅ Ações: Botão "📍 Ver"

### Fluxo: Atualizar Status

1. **Na tabela de pedidos, encontre o pedido**

2. **Clique no dropdown de Status**
   - Opções:
     - ⏳ Pendente (atual)
     - ⚙️ Processando
     - 📦 Enviado
     - ✅ Entregue
     - ❌ Cancelado

3. **Selecione "⚙️ Processando"**
   - Deve atualizar na tabela
   - Deve salvar no Supabase automaticamente

4. **Verifique no Supabase**
   - Tables → orders
   - Campo "status" deve ter mudado para "processing"

5. **Clique "📍 Ver" para Ver Endereço**
   - Popup exibe:
   ```
   Detalhes do pedido:

   Endereço: Rua das Flores, 123
   Centro, São Paulo - SP
   CEP: 01234-567

   Email: joao@email.com
   ```

---

## 🧪 TESTES AVANÇADOS

### Teste 1: Múltiplos Produtos no Carrinho

1. **Home → Comprar 3 produtos diferentes**
2. **Ir ao carrinho**
3. **Finalizar compra**
4. **Preencher dados**
5. **Confirmar**

**Resultado Esperado:**
- ✅ 3 pedidos criados (um para cada produto)
- ✅ Cada pedido aparece na tabela do vendedor

### Teste 2: Diferentes Tipos de Frete

1. **Primeira compra:**
   - Escolher: 🛵 Vendedor
   - Total deve ser: Produto + Frete Vendedor

2. **Segunda compra (novo carrinho):**
   - Escolher: 🚚 Transportadora
   - Total deve ser: Produto + (5% do produto)

3. **Terceira compra (novo carrinho):**
   - Escolher: ✈️ Grátis
   - Total deve ser: Apenas Produto (Frete = 0)

**Verifique no Supabase:**
- Cada pedido tem `shipping_type` correto
- `shipping_cost` calculado corretamente

### Teste 3: Validações de Formulário

1. **Abra modal de checkout**

2. **Tente submeter sem dados:**
   - Deixe campos em branco
   - Clique "Confirmar Pedido"
   - ❌ Deve mostrar erro: "Por favor, preencha todos os campos"

3. **Teste com dados incompletos:**
   - Preencha nome mas deixe endereço vazio
   - Clique "Confirmar Pedido"
   - ❌ Deve mostrar erro: "Por favor, preencha todos os campos de endereço"

### Teste 4: Múltiplos Vendedores

1. **Crie pedido de produto do vendedor A**
2. **Crie pedido de produto do vendedor B**
3. **Como Vendedor A:**
   - Vá ao Dashboard
   - Abra aba "Pedidos"
   - ✅ Deve ver APENAS pedidos seus

4. **Como Vendedor B:**
   - Vá ao Dashboard
   - Abra aba "Pedidos"
   - ✅ Deve ver APENAS pedidos seus (diferentes do A)

---

## ❌ TROUBLESHOOTING

### Problema: "Modal não abre ao clicar Finalizar Compra"

**Solução:**
1. Abra DevTools (F12)
2. Aba Console
3. Verifique se há erros vermelhos
4. Execute: `localStorage.clear()`
5. Recarregue página (Ctrl+Shift+R)

### Problema: "Não consigo ver a aba de Pedidos"

**Verificar:**
1. Você está logado como vendedor? ✅
2. URL é `/seller/dashboard`? ✅
3. Há pelo menos 1 pedido criado? ✅

**Se ainda não aparecer:**
1. DevTools → Console → `localStorage.clear()`
2. Recarregue página (Ctrl+Shift+R)
3. Tente novamente

### Problema: "Erro ao confirmar pedido"

**Verificar:**
1. Supabase está online? (Status.supabase.com)
2. RLS está desabilitado? (Supabase → Tables → orders → RLS: OFF)
3. Todos os campos foram preenchidos?

**Solução:**
1. F12 → Console → veja erro exato
2. Copie erro e envie para debug

### Problema: "Pedido não aparece no Supabase"

**Verificar:**
1. Você clicou "Confirmar Pedido"?
2. Esperou alert de sucesso?
3. O modal fechou?

**Se ainda não aparecer:**
1. Verifique no Supabase → Tables → orders
2. Ordene por data (created_at DESC)
3. Deve estar lá com status "pending"

---

## 📊 Checklist de Testes

- [ ] SQL executado com sucesso no Supabase
- [ ] Novos campos aparecem em `orders`
- [ ] Cliente consegue abrir modal de checkout
- [ ] Formulário valida corretamente
- [ ] Pedido é criado após "Confirmar Pedido"
- [ ] Pedido aparece no Supabase com todos os dados
- [ ] Vendedor vê o pedido na aba "Pedidos"
- [ ] Vendedor consegue alterar status
- [ ] Status é salvo corretamente
- [ ] Botão "Ver" mostra endereço do comprador
- [ ] Diferentes tipos de frete funcionam
- [ ] Múltiplos produtos geram múltiplos pedidos
- [ ] Cada vendedor vê apenas seus pedidos

---

✅ **Tudo OK? Seu sistema de checkout está 100% funcional!** 🎉
