# Decisões

Registro das decisões da metodologia AdaptiCode. Cada decisão tem data de registro, escopo e origem. Só entra aqui o que está nas fontes ou o que o usuário aprovou.

---

## Decisões do usuário em 2026-11-10

### Comentários no código (F1)

- **Registrada em**: 2026-11-10
- **Escopo**: global (frontend e backend)
- **Decisão**: comentários só onde a lógica não é óbvia.
- **Origem**: decisão do usuário

### Camada de dados do frontend (F2)

- **Registrada em**: 2026-11-10
- **Escopo**: projetos de frontend Next.js
- **Decisão**: o padrão é Orval + TanStack Query. Quando o projeto não usar o Orval, as opções são Zustand + next-safe-action ou TanStack Query. Nesse caso o agente pergunta ao usuário e explica por que, naquele projeto, um caminho é melhor. Nunca decide sozinho.
- **Origem**: decisão do usuário

### Autenticação somente com Better Auth (F3)

- **Registrada em**: 2026-11-10
- **Escopo**: global
- **Decisão**: usar somente Better Auth. Nada de autenticação com `@fastify/jwt`.
- **Origem**: decisão do usuário

### Autenticação: sessão em cookie por padrão, token sob pedido (F8)

- **Registrada em**: 2026-11-10
- **Escopo**: global
- **Decisão**: opção A é o padrão e vale sempre: sessão do Better Auth em cookie, com a expiração do próprio Better Auth. A opção B (token com os plugins `bearer` e `jwt` do Better Auth) só é usada quando o usuário disser que o cliente não usa cookies. Nunca `@fastify/jwt`, nem em conjunto com o Better Auth. O agente nunca escolhe B sozinho.
- **Origem**: decisão do usuário

### pnpm 12.x (F4)

- **Registrada em**: 2026-11-10
- **Escopo**: global
- **Decisão**: seguir a versão atual (pnpm 12.x) e atualizar os setups que citam 10.x.
- **Origem**: decisão do usuário

### Versões não fixadas na metodologia (F5)

- **Registrada em**: 2026-11-10
- **Escopo**: global, todos os projetos
- **Decisão**: a metodologia não fixa versão de biblioteca. Projeto novo: listar todas as bibliotecas, verificar as versões estáveis e validadas na documentação oficial e só então criar. Projeto existente: manter as versões em uso. Atualização pedida pelo cliente: avaliar os impactos e atualizar sem quebrar o que já funciona, adequando o código às mudanças.
- **Origem**: decisão do usuário

### Commits (F6)

- **Registrada em**: 2026-11-10
- **Escopo**: global, todos os projetos e todos os agentes
- **Decisão**: nunca realizar commit sem pedido explícito.
- **Origem**: decisão do usuário

### Node em desenvolvimento e produção (F7)

- **Registrada em**: 2026-11-10
- **Escopo**: global
- **Decisão**: desenvolver com Node 26. Antes de ir para produção, verificar a versão estável usada pelo servidor ou VPS e aplicar essa versão. Premissa do usuário: projetos criados com Node 24, 25 ou 26 rodam em produção sem quebrar.
- **Complemento aprovado pelo usuário em 2026-11-10** (sugestão do agente): o `engines` do template de backend passa de `24.x` para `>=24`, mantendo `engine-strict=true`, porque `24.x` recusaria a instalação no Node 26. Além disso, o build e os testes rodam na imagem Docker com a versão de Node da produção antes de publicar.
- **Origem**: decisão do usuário

### next-safe-action só chama o backend

- **Registrada em**: 2026-11-10
- **Escopo**: projetos de frontend Next.js que usarem next-safe-action
- **Decisão**: a action só chama a API do backend (Fastify) e nunca acessa o banco diretamente, em linha com a regra de que tudo chega ao backend.
- **Origem**: sugestão do agente, aprovada pelo usuário

### Sem middleware nem proxy para autenticação

- **Registrada em**: 2026-11-10
- **Escopo**: global
- **Decisão**: nenhum middleware nem `proxy.ts` para autenticação. Tudo chega ao backend, que consulta o banco de dados, para nunca ficar vulnerável.
- **Origem**: decisão do usuário

---

## Decisões dos setups

### Use cases no lugar de services

- **Registrada em**: 2026-11-09 (decisão original: setup de backend de 10/09/2026)
- **Escopo**: projetos de backend que seguem o setup base (Fastify + Prisma)
- **Decisão**: a regra de negócio fica em `use-cases`, em classes com método `execute`. As rotas fazem o papel de controller: schema Zod, autenticação, chamada do use case e tratamento de erro.
- **Origem**: setup-backend

### Datas em UTC com Timestamptz

- **Registrada em**: 2026-11-09 (decisão original: setup de backend de 10/09/2026)
- **Escopo**: projetos de backend que usam Prisma e PostgreSQL
- **Decisão**: datas salvas em UTC com `@db.Timestamptz()`. A conversão para o fuso do usuário acontece só na apresentação.
- **Motivo registrado na fonte**: usuários em fusos diferentes; o PostgreSQL recomenda `TIMESTAMPTZ` nesse caso.
- **Origem**: setup-backend

### Sessão checada na própria página

- **Registrada em**: 2026-11-09 (decisão original: setup de frontend de 10/09/2026)
- **Escopo**: projetos de frontend Next.js que seguem o setup base
- **Decisão**: cada página protegida checa a sessão e redireciona para `/auth`. A página `/auth` com sessão ativa redireciona para `/`. Combinada com a decisão de 2026-11-10: a checagem consulta o backend e não existe middleware nem `proxy.ts`.
- **Origem**: setup-frontend

### Cliente de API gerado pelo Orval

- **Registrada em**: 2026-11-09 (decisão original: setup de frontend de 10/09/2026)
- **Escopo**: projetos de frontend que consomem a API do setup de backend
- **Decisão**: o cliente é gerado pelo Orval a partir de `/swagger.json`, com uma saída para Server Components e outra para Client Components. O código gerado nunca é editado à mão e é regenerado quando a API muda. O schema do formulário espelha o da API.
- **Origem**: setup-frontend

