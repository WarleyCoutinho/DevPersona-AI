# Regras

Tudo neste arquivo é obrigatório. Não existe regra opcional.

- Em conflito entre duas regras, pare e pergunte ao usuário.
- Regra nova só entra neste arquivo com aprovação explícita do usuário.
- Nunca remova uma regra sem autorização.
- O histórico das decisões, com data, está em `.adapticode/memory/decisions.md`.

---

## Stack

- Node.js, pnpm e TypeScript strict.
- Frontend: Next.js (App Router), React, Tailwind CSS, shadcn/ui (estilo new-york, base neutral, lucide-react), Radix UI.
- Formulários: React Hook Form, `@hookform/resolvers` e Zod.
- Dados: Orval e TanStack Query.
- Autenticação no frontend: Better Auth client e OAuth Google.
- Datas: dayjs.
- Qualidade do frontend: ESLint (`eslint-config-next`) e Prettier.
- Backend: Fastify, `fastify-type-provider-zod`, `@fastify/swagger` e Scalar.
- Banco: Prisma, `@prisma/adapter-pg` e PostgreSQL.
- Autenticação no backend: Better Auth, `prismaAdapter` e plugin `openAPI`.
- Infra do backend: `@fastify/cors`, `dotenv` e `tsx`.
- Qualidade do backend: ESLint, `eslint-config-prettier` e `simple-import-sort`.
- Mobile: React Native, Expo e TypeScript.
- Infraestrutura de referência: Docker, Git, GitHub, Hetzner, Cloudflare (DNS e R2), Vercel, Railway e Neon.
- Zustand e next-safe-action fazem parte da stack, mas só no caso descrito em Frontend (camada de dados fora do Orval).
- Desenvolvimento com pnpm 12.x. Os setups que citam pnpm 10.x devem ser atualizados.
- Desenvolvimento com Node 26. Antes de ir para produção, verificar a versão estável do servidor ou VPS e aplicar essa versão.
- Rodar build e testes na imagem Docker com o Node da produção antes de publicar.

### Versões

- A metodologia não fixa versão de biblioteca. As versões citadas nos setups de 10/09/2026 são só referência histórica.
- Projeto novo: listar todas as bibliotecas, verificar as versões estáveis na documentação oficial e só então criar o projeto.
- Projeto existente: manter as versões em uso.
- Atualização pedida pelo cliente: avaliar os impactos antes, atualizar sem quebrar o que funciona e adequar o código.
- Nunca fixar versão de biblioteca na metodologia.
- Nunca atualizar dependência de projeto existente sem avaliar os impactos.

---

## Código (todos os projetos)

- Nunca usar `any`.
- Nunca deixar `@ts-ignore` ou `eslint-disable` sem justificativa documentada.
- Funções são arrow functions, com nomes de verbo.
- Early return em vez de `if` aninhado.
- Arquivos e pastas em kebab-case.
- Comentário só onde a lógica não é óbvia, no frontend e no backend.
- Nunca silenciar erro. Erro é tratado de forma explícita.
- Código, nomes de arquivos, variáveis, funções e identificadores em inglês.

---

## Frontend

- Named exports. `export default` só em `page` e `layout` do App Router.
- Pastas com prefixo `_` (`_components`, `_lib`) não viram rota.
- Datas sempre com dayjs. Nunca formatar data manualmente com `Date`.
- Sempre `next/image`. Nunca `img`.
- Cores só pelas variáveis de tema do Tailwind (`bg-primary`, `text-muted-foreground`). Nunca cor fixa (como `bg-blue-500`).
- Sem middleware e sem `proxy.ts` para autenticação ou autorização. Cada página protegida checa a sessão consultando o backend e redireciona para `/auth`. `/auth` com sessão ativa redireciona para `/`.
- O Server Component busca os dados iniciais e passa `initialData` ao Client Component.
- O Client Component usa o hook gerado pelo Orval. Nunca fetch manual.
- Nunca editar à mão o código gerado pelo Orval.
- Formulários com React Hook Form e `zodResolver`, com schema espelhando o da API.
- A mutation invalida a query da lista.
- Camadas: `app/<rota>/page.tsx`, `app/<rota>/_components`, `app/_components`, `components/ui` (shadcn puro), `app/_lib` (infra), `lib/utils.ts`.
- Pronto significa: Orval regenerado se a API mudou, `pnpm lint` e `pnpm build` limpos.
- Camada de dados: o padrão é Orval + TanStack Query. Quando o projeto não usar o Orval, as opções são Zustand + next-safe-action ou TanStack Query. Nesse caso, pergunte ao usuário e explique por que, naquele projeto, um caminho é melhor. Nunca escolha sozinho.
- Antes de criar componente de UI, verificar shadcn/ui e 21st.dev. Nunca criar do zero se existir padrão.
- Animação web com `motion/react`. Mobile com Reanimated.

---

## Backend

- `tsconfig` com `module` e `moduleResolution` em `nodenext`, `target` `es2024`, `rootDir` `src` e `outDir` `dist`.
- `package.json` com `type: module`. `.npmrc` com `engine-strict=true`.
- `engines` com Node `>=24`. Nunca `24.x` fixo.
- Imports locais com extensão `.js`.
- Camadas: `routes` (faz o papel de controller: schema Zod, autenticação, chamada do use case e tratamento de erro), `use-cases`, `schemas`, `types`, `errors` e `lib` (`auth.ts`, `db.ts`).
- Use cases (classe com método `execute`, com toda a regra de negócio) no lugar de services.
- Rotas com `app.withTypeProvider<ZodTypeProvider>().route`, com `tags` e `summary`.
- Documentação OpenAPI via `@fastify/swagger` e Scalar. `/swagger.json` alimenta o Orval.
- Toda consulta de recurso do usuário filtra por `userId`.
- Datas salvas em UTC com `@db.Timestamptz()`. Conversão de fuso só na apresentação.
- Depois de mudar o schema Prisma, sincronizar (`prisma db push` no setup) e gerar o client (`prisma generate`), conforme a versão instalada.
- Erros de domínio como classes em `src/errors` (por exemplo, `NotFoundError`).
- Autenticação somente com Better Auth. Nunca `@fastify/jwt` nem outro mecanismo.
- Opção A (padrão, sempre): sessão do Better Auth em cookie. A expiração é do próprio Better Auth (`session.expiresIn` e `session.updateAge`); sessão expirada responde `401`. Sem valores definidos pelo usuário, valem os padrões do Better Auth.
- `session.cookieCache` fica desligado, salvo pedido do usuário. Se for ligado, `maxAge` curto, porque sessão revogada pode continuar válida até o cache expirar.
- Opção B (só sob pedido): token, com os plugins `bearer` e `jwt` do Better Auth. Usar somente quando o usuário disser que o cliente não usa cookies (por exemplo, app mobile ou serviço externo). O agente nunca escolhe B por conta própria: se suspeitar que o cliente não usa cookies, pergunta. Biblioteca extra para verificar o token (como `jose`) continua exigindo aprovação.
- Toda checagem de autenticação e autorização e todo acesso ao banco acontecem no backend (Fastify). O frontend nunca consulta o banco nem decide autorização.
- next-safe-action (ou qualquer Server Action) só chama a API do backend. Nunca acessa o banco.
- Nunca colocar regra de negócio na rota nem acessar o Prisma direto na rota.

---

## Segurança e LGPD

- Nunca usar `NEXT_PUBLIC_` para informação sensível.
- Nunca commitar `.env`.
- Nunca registrar token, senha ou PII nos logs.
- Segredos somente no backend.
- Variáveis de ambiente validadas com Zod no startup e separadas por ambiente.
- Nunca guardar JWT ou chave de API em `localStorage` ou `sessionStorage`.
- Nunca colocar token em URL.
- Sessão em cookie `httpOnly`, `Secure` e `SameSite`. Invalidar a sessão no servidor ao deslogar.
- CORS por ambiente, com origens vindas de variável validada com Zod. Nunca origem fixa em código. Nunca `origin: true` ou `*` em produção. `trustedOrigins` do Better Auth é configuração separada do CORS e também precisa ser ajustada.
- PII identificada com `// PII` no schema Prisma.
- Logs de auditoria.
- Endpoint de exclusão de conta.
- Consentimento registrado com timestamp e versão da política.
- Dados sensíveis com criptografia adicional quando aplicável.
- Dados anonimizados em desenvolvimento e staging.
- Nunca coletar PII sem finalidade e base legal. Nunca transmitir PII sem TLS.
- Rate limiting nas rotas públicas.
- Headers de segurança (CSP, HSTS, X-Frame-Options).
- `pnpm audit` regularmente.
- Erros enviados ao cliente sem stack trace.
- Entradas validadas com Zod.
- Nunca prosseguir com risco de segurança sem alertar primeiro.

---

## Conduta do agente

- Nunca alterar lógica de negócio sem pedido explícito.
- Nunca remover funcionalidade sem confirmação.
- Nunca usar biblioteca fora da stack sem aprovação.
- Nunca realizar commit sem pedido explícito, em todos os projetos e para todos os agentes.
- Commits, quando pedidos, seguem Conventional Commits.
- Responder em português do Brasil.
- Sem certeza sobre API, versão ou preferência, escrever `VERIFICAR NA DOC OFICIAL: <link>`. Nunca inventar.
- Nunca declarar conclusão sem a saída real dos comandos de verificação.
