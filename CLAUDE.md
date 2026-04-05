# LexAI â€” Claude Code Instructions

## VisÃ£o Geral do Projeto

**LexAI** Ã© um SaaS jurÃ­dico B2B com agentes de IA que automatizam tarefas de escritÃ³rios de advocacia: anÃ¡lise de contratos, pesquisa jurisprudencial, geraÃ§Ã£o de peÃ§as processuais e gestÃ£o de prazos.

- **Stack principal:** Node.js (Fastify), Supabase (Postgres + Auth + Storage + Realtime), Gemini API
- **Frontend:** Next.js 14 App Router + Tailwind + shadcn/ui
- **Infra:** Vercel (frontend), Railway/Fly.io (API), Supabase Cloud
- **Modelo de negÃ³cio:** Multi-tenant SaaS com planos por escritÃ³rio (workspace)

---

## Arquitetura de Pastas

```
lexai/
â”œâ”€â”€ apps/
â”‚   â”œâ”€â”€ api/                  # Fastify API
â”‚   â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”‚   â”œâ”€â”€ modules/      # DomÃ­nios (contracts, cases, billing, auth)
â”‚   â”‚   â”‚   â”‚   â””â”€â”€ [module]/
â”‚   â”‚   â”‚   â”‚       â”œâ”€â”€ [module].routes.ts
â”‚   â”‚   â”‚   â”‚       â”œâ”€â”€ [module].service.ts
â”‚   â”‚   â”‚   â”‚       â”œâ”€â”€ [module].schema.ts   # Zod schemas
â”‚   â”‚   â”‚   â”‚       â””â”€â”€ [module].types.ts
â”‚   â”‚   â”‚   â”œâ”€â”€ agents/       # Agentes Gemini (cada arquivo = um agente)
â”‚   â”‚   â”‚   â”œâ”€â”€ shared/       # Utils, middleware, erros, logger
â”‚   â”‚   â”‚   â”œâ”€â”€ lib/          # Clientes externos (supabase, gemini, redis)
â”‚   â”‚   â”‚   â””â”€â”€ app.ts        # Bootstrap Fastify
â”‚   â”‚   â””â”€â”€ package.json
â”‚   â””â”€â”€ web/                  # Next.js frontend
â”‚       â”œâ”€â”€ app/              # App Router
â”‚       â”œâ”€â”€ components/       # UI components
â”‚       â””â”€â”€ lib/              # Hooks, utils, api client
â”œâ”€â”€ packages/
â”‚   â”œâ”€â”€ shared-types/         # Types compartilhados entre apps
â”‚   â””â”€â”€ shared-utils/         # FunÃ§Ãµes puras sem dependÃªncias de runtime
â”œâ”€â”€ supabase/
â”‚   â”œâ”€â”€ migrations/           # SQL migrations versionadas
â”‚   â”œâ”€â”€ functions/            # Edge functions
â”‚   â””â”€â”€ seed.sql
â””â”€â”€ docs/
    â””â”€â”€ adr/                  # Architectural Decision Records
```

---

## Comandos Essenciais

```bash
# Desenvolvimento
pnpm dev              # roda api + web em paralelo (turbo)
pnpm dev:api          # sÃ³ a API na porta 3001
pnpm dev:web          # sÃ³ o frontend na porta 3000

# Supabase local
supabase start        # inicia stack local
supabase db reset     # reseta + aplica migrations + seed
supabase gen types typescript --local > packages/shared-types/supabase.ts

# Testes
pnpm test             # todos os testes
pnpm test:unit        # testes unitÃ¡rios (vitest)
pnpm test:int         # testes de integraÃ§Ã£o
pnpm test:e2e         # playwright

# Build e deploy
pnpm build            # build de todos os apps
pnpm lint             # eslint + tsc --noEmit
```

---

## ConvenÃ§Ãµes de CÃ³digo

### TypeScript
- **Strict mode sempre ativo.** Sem `any` â€” use `unknown` e faÃ§a narrowing.
- Prefira `type` sobre `interface` para tipos de dados; `interface` para contratos extensÃ­veis.
- Schemas de validaÃ§Ã£o com **Zod** em todas as entradas externas (HTTP, Gemini output, webhooks).
- Exports nomeados sempre. Sem default exports (exceto pages Next.js e componentes React).

### Node.js / Fastify
- Toda rota tem schema Zod explÃ­cito para body, params, query e response.
- Middleware de autenticaÃ§Ã£o em `preHandler` â€” nunca inline na rota.
- Erros de negÃ³cio lanÃ§am `AppError` com cÃ³digo e status HTTP (ver `shared/errors.ts`).
- ServiÃ§os sÃ£o classes com injeÃ§Ã£o de dependÃªncia simples via constructor.
- **Sem lÃ³gica de negÃ³cio em routes** â€” routes sÃ³ delegam ao service.

### Supabase
- Toda query usa o cliente `supabase-js` tipado (gerado por `gen types`).
- **RLS Ã© a primeira linha de defesa** â€” toda tabela tem policies ativas.
- OperaÃ§Ãµes admin (bypass RLS) usam `supabaseAdmin` com `service_role` â€” apenas em serviÃ§os backend, nunca no frontend.
- Migrations sÃ£o idempotentes e reversÃ­veis. Use `IF NOT EXISTS` e `IF EXISTS`.
- Ãndices explÃ­citos em todas as foreign keys e colunas de busca frequente.

### Agentes / Gemini
- Cada agente Ã© um mÃ³dulo isolado em `src/agents/` com interface clara.
- Prompts de sistema em arquivos `.txt` separados (nÃ£o hardcoded no cÃ³digo).
- Toda chamada Gemini tem timeout, retry com backoff e tratamento de rate limit.
- Outputs do Gemini **sempre validados com Zod** antes de usar.
- Conversas multi-turn mantidas em tabela `agent_sessions` no Supabase.

### SeguranÃ§a
- JWT validado em **todo** endpoint autenticado â€” sem exceÃ§Ãµes.
- `workspace_id` sempre extraÃ­do do JWT, nunca do body/query.
- Dados sensÃ­veis (documentos jurÃ­dicos) criptografados at-rest no Storage.
- Logs sem PII â€” use IDs em vez de nomes/CPFs.
- Rate limiting em todas as rotas pÃºblicas e de IA.

---

## Multi-tenancy

- Isolamento por `workspace_id` em **todas** as tabelas.
- RLS usa `auth.jwt() ->> ''workspace_id''` para filtrar automaticamente.
- Plano e limites do workspace verificados via `workspaceGuard` middleware.
- Nunca confie em `workspace_id` vindo do cliente â€” sempre do JWT.

---

## Regras para o Claude

1. **Antes de criar qualquer arquivo**, entenda o mÃ³dulo em que estÃ¡ trabalhando e siga a estrutura existente.
2. **Nunca remova tratamento de erros** existente ao refatorar.
3. **Sempre adicione tipos** â€” cÃ³digo sem tipos serÃ¡ rejeitado.
4. **RLS obrigatÃ³rio** em toda migration que cria tabela com dados de usuÃ¡rio.
5. **Zod schema primeiro** â€” defina o schema antes de implementar o service.
6. Ao criar agentes Gemini, **sempre** trate os casos de: timeout, output invÃ¡lido, rate limit e content filter.
7. Ao gerar SQL, sempre teste mentalmente o cenÃ¡rio de dois workspaces diferentes â€” dados nÃ£o podem vazar.
8. **Pergunte antes de deletar** qualquer arquivo ou lÃ³gica que nÃ£o compreenda completamente.
9. Prefira evoluir cÃ³digo existente a reescrever. Preserve o que funciona.
10. Commits semÃ¢nticos: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.

---

## Contexto de DomÃ­nio JurÃ­dico

- **Workspace** = escritÃ³rio de advocacia (tenant)
- **Case** = processo jurÃ­dico
- **Contract** = contrato para anÃ¡lise
- **Document** = peÃ§a processual, documento jurÃ­dico
- **Deadline** = prazo processual (crÃ­tico â€” nunca pode ser perdido)
- **Client** = cliente do escritÃ³rio (nÃ£o usuÃ¡rio do SaaS)
- Terminologia: use termos jurÃ­dicos corretos em portuguÃªs brasileiro

---

## O que NÃƒO fazer

- âŒ NÃ£o use `console.log` em produÃ§Ã£o â€” use o logger estruturado (`src/shared/logger.ts`)
- âŒ NÃ£o faÃ§a queries SQL raw sem RLS â€” sempre via supabase-js tipado
- âŒ NÃ£o exponha `service_role` key no frontend ou em logs
- âŒ NÃ£o armazene documentos jurÃ­dicos em texto puro sem criptografia
- âŒ NÃ£o crie endpoints sem autenticaÃ§Ã£o (exceto `/health` e `/auth/*`)
- âŒ NÃ£o use `setTimeout` para "esperar" operaÃ§Ãµes assÃ­ncronas
- âŒ NÃ£o ignore erros de validaÃ§Ã£o Zod â€” faÃ§a parse explÃ­cito com `.safeParse()`
