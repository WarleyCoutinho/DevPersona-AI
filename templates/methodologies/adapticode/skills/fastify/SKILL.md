---
name: fastify
description: Use ao criar ou alterar rotas, use cases, schemas, erros, autenticação (Better Auth), CORS, documentação OpenAPI e segurança em APIs Fastify com TypeScript e Zod, na estrutura em camadas do usuário.
---

# Skill: Fastify (backend)

Fonte canônica das regras: `.adapticode/memory/approved-rules.md`. Em caso de divergência, vale o `approved-rules.md`.

## Objetivo

Construir APIs Fastify tipadas e documentadas, com validação Zod nas fronteiras, regra de negócio isolada em use cases e contrato OpenAPI consumido pelo Orval no frontend.

## Quando usar

- Nova rota, use case, schema, tipo ou classe de erro.
- Autenticação e sessão com Better Auth, CORS, headers e rate limiting.
- Documentação OpenAPI (Swagger e Scalar).
- Revisão de API.

## Conhecimentos necessários

- Fastify 5, TypeScript strict, ESM (`type: module`, `nodenext`, imports locais com `.js`).
- `fastify-type-provider-zod`: `validatorCompiler`, `serializerCompiler`, `jsonSchemaTransform`, tipo `ZodTypeProvider` e, para plugins, `FastifyPluginAsyncZod`. A partir da versão 5 do pacote, ele exige Zod v4 (README do pacote). `VERIFICAR NA DOC OFICIAL: https://github.com/turkerdev/fastify-type-provider-zod` para o caminho de import do Zod na versão instalada.
- `@fastify/swagger` com Scalar (`@scalar/fastify-api-reference`) servindo `/swagger.json`.
- Better Auth com `prismaAdapter` e plugin `openAPI`, integrado por uma rota `/api/auth/*`.
- Prisma 7 (ver skill `prisma`).

## Padrões recomendados (resumo das regras do usuário)

- Camadas: `routes` (controller: schema Zod, autenticação, chama o use case, trata erro), `use-cases` (classe com `execute`, toda a regra de negócio), `schemas`, `types`, `errors` e `lib` (`auth.ts`, `db.ts`).
- Rotas com `app.withTypeProvider<ZodTypeProvider>().route`, com `tags` e `summary`.
- Toda consulta de recurso do usuário filtra por `userId`.
- Erros de domínio como classes em `src/errors` (por exemplo, `NotFoundError`).
- Datas em UTC com `@db.Timestamptz()`.
- Env validada com Zod no startup, segredos só no backend, rate limiting nas rotas públicas, headers de segurança, erro sem stack trace para o cliente.

## Padrões a evitar

- Silenciar erros. Em especial `app.log.error;` (referência sem chamada, não registra nada). Use `app.log.error(error)`.
- `@fastify/jwt` ou qualquer autenticação fora do Better Auth, e usar a opção B sem o usuário pedir. Decisão do usuário (F3, F8).
- Deixar o frontend decidir autorização ou consultar o banco. Toda checagem de autenticação e autorização e todo acesso ao banco acontecem no backend.
- Regra de negócio dentro da rota ou acesso ao Prisma direto na rota.
- Consulta de recurso sem filtro por `userId`.
- CORS com origem fixa em código. Origens por ambiente, vindas de env validada. `trustedOrigins` do Better Auth é configuração separada do CORS e precisa ser ajustada também.
- Retornar stack trace ou detalhe interno ao cliente.

## Autenticação: sessão (A) e token (B)

Regra completa em `approved-rules.md`. Resumo:

- **A, padrão e sempre:** sessão do Better Auth em cookie. A expiração é do Better Auth. Sessão expirada faz `getSession` não devolver sessão, e a rota responde `401`.
- **B, só quando o usuário disser que o cliente não usa cookies:** plugins `bearer` e `jwt` do Better Auth. Nunca decida B sozinho; pergunte.
- `@fastify/jwt` nunca, nem junto com o Better Auth.

Configuração da opção A (nomes de `session` confirmados na documentação; os valores abaixo são os padrões do Better Auth, 7 dias e 1 dia):

```ts
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});
```

Opção B, depois que o usuário pedir. `VERIFICAR NA DOC OFICIAL: https://better-auth.com/docs/plugins/jwt` e `https://better-auth.com/docs/plugins/bearer` para os imports e opções da versão instalada:

```ts
import { bearer, jwt } from "better-auth/plugins";

export const auth = betterAuth({
  // ...demais opções
  plugins: [bearer(), jwt()],
});
```

Na B, o cliente pega o token em `/api/auth/token` e o envia em `Authorization: Bearer`. A verificação pelo JWKS do Better Auth pode pedir uma biblioteca nova: peça aprovação antes de instalar.

## Procedimento: novo recurso

1. Definir os schemas em `schemas/<recurso>.schema.ts` (item, criar, atualizar, parcial, params) e o `errorSchema` com `error` e `code`.
2. Definir os tipos de entrada e saída do use case em `types/<recurso>/`.
3. Escrever o use case em `use-cases/<recurso>/`, com `execute` e filtro por `userId`.
4. Escrever a rota em `routes/<recurso>/<recurso>.ts` com `tags`, `summary`, `params`, `body`, `response` por status e autenticação.
5. Registrar a rota em `index.ts` com `prefix`.
6. Conferir o recurso em `/docs` e em `/swagger.json` e avisar o frontend para regenerar o Orval.
7. Validar com typecheck, lint e build.

## Validações obrigatórias

- `pnpm build` (no setup do usuário roda `prisma generate` e `tsc`) sem erro. Confirme os scripts no `package.json`.
- Lint limpo, com a saída real colada na entrega.
- Rota responde com os códigos e schemas documentados. Teste com requisição real quando possível.
- Nenhum segredo ou PII em log. Nenhum valor de `.env` copiado para código ou documento.

## Exemplos curtos

Rota no formato do setup do usuário (um método):

```ts
export const productsRoutes = (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      tags: ["Products"],
      summary: "List products of the user",
      response: {
        200: z.array(productSchema),
        401: errorSchema,
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await auth.api.getSession({
          headers: fromNodeHeaders(request.headers),
        });
        if (!session) {
          return reply.status(401).send({ error: "Unauthorized", code: "UNAUTHORIZED" });
        }
        const products = await new ListProducts().execute({ userId: session.user.id });
        return reply.status(200).send(products);
      } catch (error) {
        app.log.error(error);
        return reply.status(500).send({ error: "Internal server error", code: "INTERNAL" });
      }
    },
  });
};
```

Use case no formato do setup:

```ts
export class ListProducts {
  async execute({ userId }: ListProductsInput) {
    return prisma.product.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }
}
```

`auth.api.getSession` e o tipo do `500` no schema: `VERIFICAR NA DOC OFICIAL: https://better-auth.com/docs/integrations/fastify`. Adicione `500` ao `response` da rota se for usado.

Validação de env no startup, com Zod:

```ts
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3338),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(1),
  CORS_ORIGINS: z.string().min(1),
});

export const env = envSchema.parse(process.env);
```

## Referências oficiais

- Fastify: https://fastify.dev/docs/latest/
- fastify-type-provider-zod: https://github.com/turkerdev/fastify-type-provider-zod
- Zod: https://zod.dev
- Better Auth com Fastify: https://better-auth.com/docs/integrations/fastify
- @fastify/swagger: https://github.com/fastify/fastify-swagger
- @fastify/cors: https://github.com/fastify/fastify-cors
- @fastify/helmet: https://github.com/fastify/fastify-helmet
- @fastify/rate-limit: https://github.com/fastify/fastify-rate-limit
- Scalar para Fastify: https://www.npmjs.com/package/@scalar/fastify-api-reference
