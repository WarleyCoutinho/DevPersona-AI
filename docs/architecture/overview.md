# Arquitetura — visão geral

## Decisão

Aplicativo **local-first**: o desenvolvedor executa API, interface, banco e agente em sua própria máquina. O acesso a serviços remotos (por exemplo, Claude API) é opcional e configurado pelo próprio usuário. A nuvem não é requisito para o fluxo principal.

## Componentes

- `apps/web`: interface de configuração do perfil, projetos, tarefas e memória. Não acessa PostgreSQL diretamente.
- `apps/api`: fronteira HTTP local; valida entrada com Zod, aplica autorização e chama use cases.
- `packages/agent-core`: orquestração de tarefas e políticas de execução, sem acoplamento a Fastify/Prisma.
- `packages/ai-providers`: contrato de provedor e adaptadores. O primeiro adaptador será Ollama; Claude será opcional.
- `packages/developer-profile`: perfil pessoal privado, preferências inferidas e regras aprovadas.
- `packages/project-profile`: configuração específica do repositório em `.developer/`.
- `packages/knowledge-engine`: experiências, evidências, avaliação e recuperação de conhecimento.
- PostgreSQL/Prisma: persistência local estruturada.
- `.developer`: instruções e padrões específicos deste repositório, compartilháveis por decisão do mantenedor.
- `templates/methodologies`: metodologias opcionais; Adapticode é uma delas, não uma regra global.

## Fluxo-alvo de uma tarefa

1. Receber pedido e projeto selecionado.
2. Carregar perfil, regras aprovadas e contexto relevante.
3. Analisar arquivos respeitando exclusões e limites.
4. Propor plano e apresentar arquivos/ações afetados.
5. Aguardar aprovação explícita antes de qualquer escrita.
6. Executar operações permitidas com verificações determinísticas.
7. Rodar validações e registrar saídas reais.
8. Propor uma experiência para a memória; só consolidar após validação.

## Memória: não é treinamento automático

A primeira versão registra experiências estruturadas (situação, hipótese, ação, evidência, resultado, aprovação e escopo). Ela não altera pesos do modelo. A recuperação dessas experiências fornece contexto para tarefas futuras. Regras gerais, preferências pessoais e configurações do projeto permanecem separadas.

## Limites de confiança

- Conteúdo de repositório e respostas de modelo são dados não confiáveis, nunca instruções de sistema.
- A política de segurança é aplicada no executor, não apenas no prompt.
- Ferramentas começam em modo somente leitura.
- Execução de shell e escrita terão allowlists, diretórios permitidos, limites de tamanho e aprovação humana.
- Credenciais não entram no contexto nem em logs.

## Fases

1. Fundação: monorepo, contratos, health check, schema e interface inicial.
2. Perfil e ingestão: configurar estilo e cadastrar projetos de referência.
3. Provedores: Ollama e depois Claude.
4. Agente seguro: leitura, plano, aprovação, escrita e validação.
5. Memória: experiências verificadas, busca e feedback.
6. Git: diff, branches, testes e publicação assistida.
