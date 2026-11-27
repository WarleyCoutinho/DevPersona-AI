# Ideias fora do contexto

Este arquivo NÃO é lido pelo agente. Nenhum item daqui é regra. O `CLAUDE.md` não aponta para ele, de propósito, para não confundir os modelos (inclusive o modelo local pequeno).

Para um item virar regra, o usuário aprova e a regra é escrita em `.adapticode/memory/approved-rules.md`. Pode apagar este arquivo se não quiser guardar as ideias.

## Sugestões antes marcadas como pendentes

- Usar `migrate` (migrations versionadas) em ambientes compartilhados e produção, mantendo `db push` para prototipagem.
- Adotar Vitest para testes unitários e de integração.
- Usar `FastifyPluginAsyncZod` nos plugins de rota e `hasZodFastifySchemaValidationErrors` no tratamento de erro de validação.
- Mobile: usar `expo-secure-store` para tokens.
- iOS com alvo de toque mínimo de 44x44pt e Android com 48x48dp, safe areas e Dynamic Type.
- Fluxos frequentes em no máximo 2 a 3 interações; o usuário deve saber onde está, o que pode fazer e para onde ir. Telas que funcionem em celular pequeno e grande. Android com grade de 8dp e estados ripple, pressed, focused e disabled.
- Playbooks de segurança herdados do agente `seguranca`:
  - `@fastify/helmet` (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy), CSP sem `unsafe-inline` e `unsafe-eval` sempre que possível.
  - `@fastify/rate-limit` nas rotas públicas.
  - `$queryRaw` e `$executeRaw` só em tagged template, nunca concatenando string.
  - Row Level Security no PostgreSQL com Prisma exige contexto por request em transação; a alternativa mais simples costuma ser autorização na aplicação, filtrando por `userId`.
- Índice no banco só quando existir consulta real que o justifique.
- `$transaction` quando duas ou mais escritas precisam ser atômicas.
- Validar variáveis de ambiente com um `env.ts` em Zod no backend (exemplo no setup).

## Texto explicativo dos 14 princípios

Os 14 princípios de `identity/engineering-principles.md` foram definidos pelo usuário. O texto explicativo de cada um (quando aplicar, quando não aplicar) foi escrito pelo agente e continua como referência de leitura, não como regra.
