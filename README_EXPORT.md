README - Como exportar todo o banco e empacotar o projeto

Objetivo
- Fornecer comandos prontos para exportar o banco PostgreSQL do Supabase e criar um pacote com todo o código do repositório.

Aviso de segurança
- NUNCA cole chaves secretas em canais públicos. Use `service_role` ou usuário com permissões via terminal local.

1) Gerar zip de todo o repositório (local)
PowerShell:

```powershell
# Execute a partir da pasta do projeto
Compress-Archive -Path * -DestinationPath ..\GRAOx-full-backup.zip
```

2) Exportar banco remoto com `pg_dump` (recomendado)
- Requer `pg_dump` (Postgres client). Use `service_role` ou usuário com permissão para ler todo o banco.

PowerShell (Windows):

```powershell
# Defina senha temporariamente em variável de ambiente
$env:PGPASSWORD = "SUA_SENHA_AQUI"
pg_dump -h SEU_HOST -p 5432 -U SEU_USUARIO -d SEU_DATABASE -F c -b -v -f ..\graox_database_dump.dump
# ou para SQL plaintext
pg_dump -h SEU_HOST -p 5432 -U SEU_USUARIO -d SEU_DATABASE -F p -v -f ..\graox_database_dump.sql
# Remova a variável por segurança
Remove-Item Env:\PGPASSWORD
```

Linux/macOS:

```bash
export PGPASSWORD="SUA_SENHA_AQUI"
pg_dump -h SEU_HOST -p 5432 -U SEU_USUARIO -d SEU_DATABASE -F c -b -v -f ../graox_database_dump.dump
# ou SQL plaintext
pg_dump -h SEU_HOST -p 5432 -U SEU_USUARIO -d SEU_DATABASE -F p -v -f ../graox_database_dump.sql
unset PGPASSWORD
```

3) Exportar via Supabase CLI (alternativa)
- Instale `supabase` CLI e autentique.

```bash
# instalar (exemplo)
npm install -g supabase
supabase login
# listar projetos
supabase projects list
# exportar DB (se suportado pela versão da CLI)
supabase db dump --file graox_dump.sql
```

4) Exportar dados do Storage (imagens)
- Supabase Storage é separado do DB. Para baixar todo o bucket `profile-images` você pode usar a API HTTP ou a CLI / SDK.

Opção simples (curl + lista):
- No console Supabase, gere um `public` URL para o bucket ou use o service role para listar objetos via API.
- Para backup manual, acesse o painel Storage e baixe o conteúdo do bucket.

5) Restaurar em outro PostgreSQL
- Para arquivo custom (`.dump`):

```bash
pg_restore -h NOVO_HOST -p 5432 -U NOVO_USUARIO -d NOVO_DATABASE -v ../graox_database_dump.dump
```

- Para SQL plaintext:

```bash
psql -h NOVO_HOST -p 5432 -U NOVO_USUARIO -d NOVO_DATABASE -f ../graox_database_dump.sql
```

6) Checklist rápido antes de migrar
- [ ] Gerar dump do DB e validar tamanho
- [ ] Baixar conteúdo do Storage (imagens)
- [ ] Exportar schema e dados (verificar objetos: tables, functions, triggers, policies)
- [ ] Anotar roles e chaves usadas
- [ ] Atualizar `.env` da nova instância com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` apropriados

7) Se quiser que eu te guie em tempo real
- Forneça HOST, DATABASE e USER (sem senha) ou execute os comandos acima e cole qualquer erro que aparecer. Não compartilhe senhas/chaves aqui; se precisar, cole apenas erros/outputs e eu te oriento.

---
Arquivo gerado automaticamente por assistente para facilitar migração.
