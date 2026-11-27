---
name: nextjs
description: Use ao criar ou alterar páginas, componentes, formulários e integração com a API em projetos Next.js (App Router), React, Tailwind e shadcn/ui seguindo as convenções do usuário (Orval, TanStack Query, Better Auth client, sessão checada na página).
---

# Skill: Next.js (frontend web)

Fonte canônica das regras: `.adapticode/memory/approved-rules.md`. Em caso de divergência, vale o `approved-rules.md`. Esta skill ensina o procedimento e reúne conhecimento técnico.

## Objetivo

Construir frontend Next.js 16 com App Router de forma consistente com o jeito de trabalhar do usuário: Server Component busca dados, Client Component cuida da interação, API consumida por cliente gerado pelo Orval.

## Quando usar

- Nova página, rota, componente, formulário ou lista.
- Integração com endpoint novo da API (regenerar o cliente).
- Revisão de código frontend, acessibilidade, responsividade ou performance.

## Conhecimentos necessários

- Next.js App Router: Server Components por padrão, `"use client"` só onde há estado, efeito ou evento.
- React 19, TypeScript strict, Tailwind CSS v4, shadcn/ui (estilo new-york) e lucide-react.
- React Hook Form com `zodResolver` e Zod v4. TanStack Query v5.
- Orval: gera cliente `fetch` (Server Components) e hooks `react-query` (Client Components) a partir de `/swagger.json`.
- Better Auth client (`createAuthClient`) com `baseURL` na API.

Versões: a metodologia não fixa versão. No início de cada projeto, verifique a versão estável na documentação oficial (decisão F5). Em projeto existente, use a versão que já está instalada.

Mudanças do Next.js 16 confirmadas no blog oficial (detalhes de cada uma: `VERIFICAR NA DOC OFICIAL: https://nextjs.org/docs/app/guides/upgrading/version-16`):

- `params`, `searchParams`, `cookies()` e `headers()` são assíncronos e precisam de `await`.
- `middleware.ts` foi substituído por `proxy.ts` (função exportada `proxy`, executa no runtime Node.js).
- Cache Components com a diretiva `use cache`, habilitados por `cacheComponents: true` em `next.config.ts`.
- `next lint` foi removido; o script `lint` do setup do usuário já usa `eslint` direto.

## Padrões recomendados (resumo das regras do usuário)

- Camadas: `app/<rota>/page.tsx`, `app/<rota>/_components`, `app/_components`, `components/ui` (shadcn puro), `app/_lib` (infra), `lib/utils.ts`.
- A página (Server Component) checa a sessão, busca os dados iniciais pelo cliente `fetch-generated` e passa `initialData` ao Client Component.
- O Client Component usa o hook gerado em `rc-generated`, nunca fetch manual.
- Formulário com React Hook Form e `zodResolver`, com schema Zod espelhando o da API; a mutation invalida a query da lista e redireciona.
- Exclusão com `AlertDialog` do shadcn para confirmar.
- Camada de dados: padrão Orval + TanStack Query. Se o projeto não for usar o Orval, pergunte ao usuário e explique por que Zustand + next-safe-action ou TanStack Query serve melhor naquele projeto; nunca decida sozinho. Se usar next-safe-action, a action só chama o backend (Fastify) e nunca acessa o banco.
- Estilo só por variáveis de tema do Tailwind. Imagens só com `next/image`. Datas só com dayjs.
- Antes de criar componente de UI, verificar shadcn/ui e 21st.dev.
- Animação web com `motion/react`.

## Padrões a evitar

- Middleware ou `proxy.ts` (novo nome do middleware no Next.js 16) para autenticação ou autorização. Decisão do usuário: nada disso; toda checagem passa pelo backend, que consulta o banco, e o frontend nunca decide autorização.
- `fetch` manual em Client Component, edição manual de código gerado pelo Orval, `any`, `img`, cor fixa do Tailwind.
- Marcar uma árvore inteira como `"use client"` sem necessidade.
- Comentário onde a lógica é óbvia. Decisão do usuário: comentários só onde a lógica não é óbvia (F1).

## Procedimento: novo recurso (CRUD)

1. Confirmar que o CRUD já existe na API e aparece em `/swagger.json`.
2. Rodar `npx orval` com a API no ar e conferir os novos hooks e funções em `fetch-generated` e `rc-generated`.
3. Criar a rota de listagem (`app/<recursos>/page.tsx`) como Server Component com checagem de sessão.
4. Criar o componente de lista em `app/_components/` como Client Component, hidratado com `initialData`.
5. Criar as rotas `new/page.tsx` e `[id]/page.tsx`, com busca no servidor na edição.
6. Criar o formulário em `app/<recursos>/_components/` com React Hook Form, `zodResolver` e mutation que invalida a lista.
7. Criar o botão de exclusão com `AlertDialog`.
8. Garantir estados de carregamento, vazio, erro e sucesso, e acessibilidade (labels, foco, teclado).
9. Validar com `pnpm lint` e `pnpm build`.

## Validações obrigatórias

- `npx orval` executado se a API mudou.
- `pnpm lint` limpo e `pnpm build` limpo, com a saída real colada na entrega.
- Sessão checada na página, com redirecionamento para `/auth` quando ausente.
- Sem `any`, sem cor fixa, sem `img`, sem fetch manual onde existe hook gerado.

## Exemplos curtos

Página protegida (Server Component). O nome `getProducts` depende do `operationId` da API: `VERIFICAR` o nome gerado pelo Orval. A forma do retorno de `getSession` também: `VERIFICAR NA DOC OFICIAL: https://better-auth.com/docs`.

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ProductList } from "@/app/_components/product-list";
import { getProducts } from "@/app/_lib/api/fetch-generated";
import { authClient } from "@/app/_lib/auth-client";

const ProductsPage = async () => {
  const session = await authClient.getSession({
    fetchOptions: { headers: await headers() },
  });
  if (!session.data) redirect("/auth");
  const response = await getProducts();
  return <ProductList initialData={response.data} />;
};

export default ProductsPage;
```

## Referências oficiais

- Next.js: https://nextjs.org/docs
- Next.js 16: https://nextjs.org/blog/next-16
- Guia de upgrade para a versão 16: https://nextjs.org/docs/app/guides/upgrading/version-16
- shadcn/ui: https://ui.shadcn.com/docs
- Orval: https://orval.dev
- TanStack Query: https://tanstack.com/query/latest
- Better Auth: https://better-auth.com/docs
- Tailwind CSS: https://tailwindcss.com/docs
