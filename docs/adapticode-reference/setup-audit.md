# Auditoria dos setups originais (backend e frontend)

Escopo: apenas o que está nos dois documentos de setup. Nenhum arquivo original foi alterado. Valores pessoais encontrados não são reproduzidos aqui.

Classificação: **Confirmado** (está no texto do documento), **Precisa de teste**, **Recomendação** e **Dependente de documentação oficial**. Severidade: 🔴 crítico, 🟡 atenção, 🟢 melhoria.

## Confirmado

| # | Sev. | Onde | Problema | Correção proposta |
| --- | --- | --- | --- | --- |
| B1 | 🔴 | Backend, handler de `/api/auth/*` | O catch contém `app.log.error;`, que só referencia a função e não registra nada; a chamada real está comentada. O erro é engolido. | `app.log.error(error);` |
| B8 | 🔴 | Backend, seção 3 | O `.gitignore` criado só tem `node_modules`. O `.env` é criado depois (seção 13) sem instrução para ignorá-lo, e ele recebe `DATABASE_URL` e `BETTER_AUTH_SECRET`. O setup de frontend, ao contrário, ignora `.env*`. | Incluir `.env` e `.env.*` (com `!.env.example`) no `.gitignore` já na seção 3, e criar `.env.example` sem valores. |
| B2 | 🟡 | Backend, CORS e `trustedOrigins` | Origem fixa em `http://localhost:3000` nos dois lugares. | Origens por ambiente, vindas de env validada com Zod. CORS e `trustedOrigins` são configurações distintas e precisam ser ajustadas as duas. |
| B3 | 🟡 | Backend, seção 16 | `docker compose up -d` aparece duas vezes. O segundo deveria ser o passo que cria as tabelas. | Trocar o segundo por `pnpm prisma db push` e, em seguida, `pnpm prisma generate`. Em Prisma 7, `db push` não gera o client sozinho. |
| B4 | 🟡 | Backend, geral | O setup não inclui rate limiting nem headers de segurança. | Avaliar `@fastify/rate-limit` e `@fastify/helmet` (ver "Dependente de documentação oficial"). |
| B5 | 🟢 | Backend, seção 5 | O script `test` tem aspas quebradas (`echo\"Error...`). | Ajustar para um comando válido, sem sugerir que existem testes. |
| B7 | 🟡 | Backend, seção 20 | O documento contém e-mail pessoal, nome e um token de exemplo de uma resposta de cadastro. | Substituir por valores fictícios. Se o token foi real, revogar a sessão. Não reproduzir os valores em novos documentos. |
| I1 | 🟢 | Os dois setups | Portas inconsistentes: o código usa 3338 como padrão, o `.env` do backend traz `PORT=3339` e o `.env.example` do frontend aponta para `http://localhost:8080`. | Padronizar uma porta e refletir nos dois documentos. |
| I2 | 🟢 | Frontend, seção 2 | Pede pnpm 10.x; o ambiente atual usa pnpm 12.x. | Decidido em 2026-11-10: seguir pnpm 12.x e atualizar o setup (incluindo o passo `pnpm approve-builds` para o `esbuild`). |
| I4 | 🟡 | Backend, `package.json` | `engines` fixa Node 24.x com `engine-strict=true`, e o ambiente de desenvolvimento usa Node 26 (decisão de 2026-11-10). Com `engine-strict`, a instalação é recusada. | Decidido em 2026-11-10: `engines` com `>=24` e `engine-strict=true`; build e testes na imagem Docker com o Node da produção. |
| I3 | 🟢 | Frontend, mutators | Os mutators devolvem `{ status, data, headers } as T`: um cast que o compilador não verifica. | Considerar tipar o retorno em vez de usar cast. |

## Precisa de teste

| # | Sev. | Problema | Como testar |
| --- | --- | --- | --- |
| B6 | 🟡 | Os dois mutators do Orval chamam `response.json()` sempre (confirmado no texto). Acredito que isso falhe em respostas sem corpo, como um 204 no DELETE. | Chamar um endpoint que responda sem corpo pelo cliente gerado e observar o erro. Se falhar, tratar corpo vazio no mutator, sem editar código gerado. |

## Dependente de documentação oficial

| # | Assunto | O que verificar |
| --- | --- | --- |
| D1 | `@fastify/rate-limit` e `@fastify/helmet` | Compatibilidade com Fastify 5 e a configuração recomendada. Evitar duplicar headers com o que o Next.js já envia. |
| D2 | `BETTER_AUTH_URL` | O backend usa `http://localhost:3000` (a porta do frontend), enquanto o `authClient` do frontend aponta para a URL da API. Confirmar qual deve ser o valor em `https://better-auth.com/docs`. |
| D3 | Versões do Prisma | O setup fixa `prisma@7.10.0` só no CLI e instala `@prisma/client` sem fixar. Confirmar se CLI e client precisam ter a mesma versão. O guia oficial também cita o Prisma 8: verificar antes de atualizar. |
| D4 | Caminho do client gerado | `lib/db.ts` importa `../generated/prisma/client.js`. Confirmar que bate com o `output` do `generator` no schema. |
| D5 | `proxy.ts` no Next.js 16 | Decidido em 2026-11-10: nenhum middleware nem `proxy.ts` para autenticação; tudo passa pelo backend. |

## Recomendação (não confirmada, sugestão do agente)

- Validar as variáveis de ambiente com Zod em um `env.ts` no backend, como pedem as regras de segurança do usuário. O trecho do setup lê `process.env` direto.
- Usar `migrate` (migrations versionadas) para ambientes compartilhados e produção, mantendo `db push` para prototipagem.
- Senha do `docker-compose` (`password`) só em ambiente local.
