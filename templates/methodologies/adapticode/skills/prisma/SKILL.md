---
name: prisma
description: Use ao modelar dados, alterar o schema Prisma, criar relacionamentos, índices, transações, consultas e migrations com PostgreSQL, na configuração do usuário (Prisma 7 com adapter-pg, datas em UTC com Timestamptz, PII marcada).
---

# Skill: Prisma e PostgreSQL

Fonte canônica das regras: `.adapticode/memory/approved-rules.md`. Em caso de divergência, vale o `approved-rules.md`.

## Objetivo

Modelar e consultar dados com integridade, performance e conformidade com a LGPD, na stack do usuário: PostgreSQL 16, Prisma 7 e `@prisma/adapter-pg`.

## Quando usar

- Nova entidade, relacionamento, índice ou constraint.
- Alteração de schema e regeneração do client.
- Consulta lenta, transação ou migração.
- Marcação de dados pessoais.

## Conhecimentos necessários

Mudanças do Prisma 7 confirmadas no guia oficial de upgrade (`VERIFICAR NA DOC OFICIAL: https://www.prisma.io/docs/guides/upgrade-guides/upgrading-versions/upgrading-to-prisma-7`):

- O gerador usa `provider = "prisma-client"` e o campo `output` é obrigatório. O client não é mais gerado em `node_modules`; o import vem do caminho gerado (por exemplo, `../generated/prisma/client.js`).
- É preciso um driver adapter para criar o `PrismaClient` (`@prisma/adapter-pg` para PostgreSQL).
- A URL do banco e a configuração da CLI ficam em `prisma.config.ts`; as variáveis de ambiente precisam ser carregadas explicitamente (por exemplo, `dotenv`).
- `prisma db push` e `prisma migrate dev` não rodam `prisma generate` automaticamente. Rode `prisma generate` à parte.
- O guia oficial menciona também o Prisma ORM 8. Antes de qualquer upgrade, `VERIFICAR NA DOC OFICIAL: https://www.prisma.io/docs` quais versões existem e o que muda.

Conceitos: relacionamentos 1:N e N:N, `onDelete`, `@@index`, `@@unique`, transações (`$transaction`), `select` e `include`, paginação, `$queryRaw` em tagged template.

## Padrões recomendados (resumo das regras do usuário)

- Datas em UTC, com `@db.Timestamptz()`. A conversão de fuso acontece só na apresentação.
- Depois de mudar o schema: `prisma db push` e `prisma generate`.
- Toda consulta de recurso do usuário filtra por `userId`.
- Dados pessoais marcados com `// PII` no schema.
- Dado sensível com criptografia adicional; dados anonimizados em desenvolvimento e staging.
- Conexão em `lib/db.ts` com `PrismaPg` e o client reutilizado fora de produção (padrão do setup).

## Padrões a evitar

- `$queryRaw` ou `$executeRaw` concatenando string. Só tagged template.
- Consulta sem `userId` em recurso de usuário.
- Apagar ou alterar dados existentes sem confirmação do usuário.
- Senha de exemplo do `docker-compose` (`password`) fora do ambiente local.
- Dado pessoal real em dev ou staging.

## Procedimento: alterar o schema

1. Ler o schema atual e descrever a mudança em linguagem natural, com o impacto em dados existentes.
2. Editar `prisma/schema.prisma`: campos, relacionamentos, `@db.Timestamptz()` nas datas, `// PII` nos dados pessoais, índices justificados.
3. Aplicar com `pnpm prisma db push` (ou migration, se o usuário aprovar) e confirmar a saída real.
4. Rodar `pnpm prisma generate`.
5. Conferir com `pnpm prisma studio` ou consulta de teste.
6. Avisar o `backend` sobre mudança de tipos e o `frontend` se o contrato da API mudar.

## Validações obrigatórias

- `prisma generate` sem erro e `pnpm build` do backend limpo.
- Nenhuma perda de dados sem confirmação.
- `// PII` presente em todo campo pessoal novo.
- Consultas novas testadas com dados de exemplo anonimizados.

## Exemplos curtos

Modelo ilustrativo (o domínio Product é só exemplo; `User` vem do Better Auth):

```prisma
model Product {
  id        String   @id @default(uuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @db.Timestamptz()
  updatedAt DateTime @updatedAt @db.Timestamptz()

  @@index([userId, createdAt])
}
```

Conexão no formato do setup do usuário. `VERIFICAR` se o caminho do import bate com o `output` do `generator` no schema:

```ts
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

## Referências oficiais

- Prisma: https://www.prisma.io/docs
- Upgrade para a versão 7: https://www.prisma.io/docs/guides/upgrade-guides/upgrading-versions/upgrading-to-prisma-7
- Prisma Config: https://www.prisma.io/docs/orm/reference/prisma-config-reference
- Prisma Migrate: https://www.prisma.io/docs/orm/prisma-migrate
- PostgreSQL: https://www.postgresql.org/docs/
