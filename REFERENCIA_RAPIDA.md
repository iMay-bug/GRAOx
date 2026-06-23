# ⚡ GUIA DE REFERÊNCIA RÁPIDA

## 🎯 EM 3 MINUTOS

### NÃO TENHO TEMPO
Faça EXATAMENTE isso nesta ordem:

```bash
# 1. Abra Supabase
URL: https://supabase.com/dashboard

# 2. SQL Editor → New query
# 3. Cole TODO o conteúdo de: DATABASE_COMPLETO_NOVO.sql
# 4. Clique: RUN

# 5. Aguarde: Success ✓

# 6. Terminal: npm run dev

# 7. Navegador: http://localhost:5173

# 8. Login:
Email: mayknaua@gmail.com
Senha: 123456

# 9. Teste foto upload

# PRONTO! ✅
```

**Tempo total: 5 minutos**

---

## 📋 CHECKLIST DE 10 MINUTOS

Copie e marque conforme faz:

```
☐ Abri Supabase
☐ Executei DATABASE_COMPLETO_NOVO.sql
☐ SQL rodou sem erros (Success ✓)
☐ Verifiquei tabela users (4 usuários)
☐ Verifiquei tabela products (5 produtos)
☐ npm run dev está rodando
☐ Abri http://localhost:5173
☐ Fiz login com mayknaua@gmail.com
☐ Tentei fazer upload de foto
☐ Foto apareceu! ✓
```

Se todos marcados = **FUNCIONA!** 🎉

---

## 🔧 COMANDOS IMPORTANTES

```bash
# Iniciar servidor
npm run dev

# Parar servidor
Ctrl+C

# Limpar cache navegador
Ctrl+Shift+Delete

# Hard refresh
Ctrl+Shift+R (Firefox/Chrome)

# DevTools
F12

# Ver console erros
F12 → Console tab
```

---

## 📁 ARQUIVOS IMPORTANTES

```
📂 Seu projeto
├─ 📄 DATABASE_COMPLETO_NOVO.sql      ← Execute no Supabase
├─ 📄 README_LEIA_PRIMEIRO.md          ← LEIA PRIMEIRO
├─ 📄 TESTE_RAPIDO.md                  ← Teste em 10min
├─ 📄 RESUMO_FINAL.md                  ← Visão geral
├─ 📄 STATUS_PROJETO.md                ← Dashboard visual
├─ 📄 RESTAURAR_BANCO_DADOS.md         ← Passo a passo
├─ 📄 CORRECOES_BUGS.md                ← Técnico
├─ 📄 ANTES_DEPOIS_VISUAL.md           ← Comparação
└─ 📂 src/
   ├─ 📝 context/AuthContext.jsx       ← Corrigido ✓
   └─ 📝 components/ProfileImageUpload.jsx ← Corrigido ✓
```

---

## 🌐 LINKS ÚTEIS

```
Supabase:           https://supabase.com/dashboard
Seu Projeto:        [seu-link-supabase]
Localhost:          http://localhost:5173
DevTools:           F12
```

---

## 🔐 CREDENCIAIS RÁPIDAS

```
Email:    mayknaua@gmail.com
Senha:    123456
Tipo:     Admin/Seller

(Use para testar)
```

---

## ❌ SE ALGO DER ERRO

### Erro: "Usuário não encontrado"
```
1. Abra Supabase → SQL Editor
2. Execute DATABASE_COMPLETO_NOVO.sql novamente
3. Limpe cache (Ctrl+Shift+Delete)
4. Tente login novamente
```

### Erro: "Upload falhou"
```
1. Verificar se Storage é PUBLIC
2. DevTools (F12) → Console
3. Ver mensagem de erro
4. Reiniciar servidor (Ctrl+C → npm run dev)
```

### Erro: "VITE_SUPABASE_URL not defined"
```
1. Criar .env na raiz com:
   VITE_SUPABASE_URL=seu-url
   VITE_SUPABASE_ANON_KEY=sua-chave
2. Reiniciar servidor
```

### Nada funciona?
```
1. Limpar cache (Ctrl+Shift+Delete)
2. Limpar localStorage (F12 → Application → localStorage → Clear all)
3. Reiniciar servidor (Ctrl+C → npm run dev)
4. Hard refresh (Ctrl+Shift+R)
5. Testar novamente
```

---

## ✅ VERIFICAÇÃO FINAL

Faça 3 testes:

### ✅ TESTE 1: LOGIN
```
1. Página inicial
2. Clique Vendedor
3. Email: mayknaua@gmail.com
4. Senha: 123456
5. Clicar Entrar

Resultado esperado: ✓ Logar com sucesso
```

### ✅ TESTE 2: FOTO
```
1. Já logado
2. Ir para Perfil/Editar
3. Clicar "Escolher Imagem"
4. Selecionar foto
5. Aguardar upload

Resultado esperado: ✓ Foto aparece, persiste
```

### ✅ TESTE 3: BANCO
```
1. Supabase → Table Editor
2. users → procurar mayknaua@gmail.com
3. Ver coluna profile_image
4. Deve ter URL (se fez upload)

Resultado esperado: ✓ URL salva no banco
```

---

## 📞 NEED HELP?

| Problema | Solução |
|----------|---------|
| Login não funciona | Execute SQL novamente |
| Foto não salva | Verifique Storage é PUBLIC |
| Erro console | Leia a mensagem de erro |
| Nada funciona | Limpe cache + restart |

---

## 🎯 PRÓXIMO PASSO

1. Execute o SQL
2. Teste conforme acima
3. Se tudo ok → Você está pronto!
4. Se erro → Veja "NEED HELP?" acima

---

## 💡 DICA PRO

Sempre que mexer no código:
1. Ctrl+S (salvar)
2. Ctrl+C (parar server)
3. npm run dev (reiniciar)
4. Ctrl+Shift+R (hard refresh)
5. F12 (verificar console)

---

## ⏱️ TEMPO ESTIMADO

```
Setup:          5 min
Teste:          5 min
Exploration:    10 min
───────────────────
Total:          20 min
```

---

🚀 **BOA SORTE!** 🚀

Você consegue! 💪

