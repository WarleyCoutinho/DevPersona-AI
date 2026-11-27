# Integração da .adapticode/ com o Claude Code

Comandos para você executar manualmente. Nenhum deles é executado pelo agente.

## O que a documentação oficial do Claude Code confirma

- Subagentes são arquivos Markdown com frontmatter (`name`, `description`, `tools`, `model`) em `.claude/agents/` (projeto) ou `~/.claude/agents/` (pessoal). O campo `model` aceita `sonnet`, `opus`, `haiku` e `inherit`, entre outros.
- Skills ficam em `.claude/skills/<nome>/SKILL.md` com `name` e `description` no frontmatter. Uma entrada de skill pode ser um symlink para uma pasta em outro lugar do disco (exige Claude Code 2.1.203 ou superior; a sua versão é 2.1.321).
- O `CLAUDE.md` aceita imports com `@caminho`, relativos ou absolutos, inclusive `@~/...`. Imports carregam o arquivo inteiro no contexto de toda sessão, e um import que aponta para fora do projeto abre um diálogo de aprovação na primeira vez. Caminhos entre crases não são importados.

Fonte: https://code.claude.com/docs/en/sub-agents, https://code.claude.com/docs/en/skills e https://code.claude.com/docs/en/memory. `VERIFICAR NA DOC OFICIAL` se algo mudou desde esta escrita.

## O que NÃO está confirmado

- Symlink de **arquivo de agente** em `.claude/agents/`. A documentação cita symlink só para pastas de skills. Por isso, para agentes, use cópia (opção A) e teste o symlink (opção B) antes de confiar nele.
- Symlink da pasta `.claude/skills` inteira. Use um symlink por skill, como abaixo.

## Num projeto novo (a partir da raiz do projeto)

### 1. Ligar a metodologia sem copiar

```bash
ln -s ~/Projetos/adapticode-base/.adapticode .adapticode
```

### 2. Skills (um symlink por skill)

```bash
mkdir -p .claude/skills
for s in nextjs fastify prisma react-native debugging software-architecture; do
  ln -s ../../.adapticode/skills/$s .claude/skills/$s
done
ls -la .claude/skills
```

### 3. Agentes

Opção A, cópia (recomendada). Os agentes só apontam para as regras e não as duplicam, então há pouco risco de divergência:

```bash
mkdir -p .claude/agents
cp .adapticode/agents/*.md .claude/agents/
```

Opção B, symlink de arquivo (teste antes de adotar):

```bash
mkdir -p .claude/agents
for a in senior-fullstack frontend backend database security qa; do
  ln -s ../../.adapticode/agents/$a.md .claude/agents/$a.md
done
```

Depois, reinicie o Claude Code e peça: "liste os subagentes disponíveis". Se `senior-fullstack` não aparecer na opção B, volte para a cópia.

### 4. CLAUDE.md do projeto

Crie um `CLAUDE.md` curto na raiz do projeto, sem copiar regras:

```markdown
# <nome do projeto>

A metodologia de engenharia está em `.adapticode/`. Antes de qualquer tarefa, leia `.adapticode-local/handoff.md` (se existir) e `.adapticode/memory/approved-rules.md`, e siga os protocolos de `.adapticode/protocols/`. Tudo em `approved-rules.md` é obrigatório.
```

Se quiser que as regras aprovadas estejam sempre no contexto, acrescente a linha `@.adapticode/memory/approved-rules.md` fora de crases. Isso aumenta o custo de contexto de toda sessão.

### 5. Não commitar o link em projeto de terceiros

```bash
printf '.adapticode\n.adapticode-local\n.claude/skills\n.claude/agents\n' >> .git/info/exclude
```

## No próprio repositório adapticode-base

Não precisa de nada além do `CLAUDE.md` da raiz, que já aponta para `.adapticode/`.

## Context7

- O Context7 só funciona se estiver configurado como servidor MCP no Claude Code. Isso não foi verificado no seu ambiente.
- Os agentes têm o campo `tools` com lista fixa. Segundo a documentação, quando `tools` é omitido o subagente herda todas as ferramentas, inclusive as de MCP. Se configurar o Context7, remova a linha `tools` dos agentes ou acrescente os nomes das ferramentas do Context7 (`VERIFICAR NA DOC OFICIAL` os nomes).

## Uso com o fcc-claude

- `claude` e `fcc-claude` leem os mesmos `.claude/agents`, `.claude/skills` e `CLAUDE.md`. A diferença é só o modelo por trás.
- No fcc-claude, `model: opus`, `sonnet` e `haiku` dos agentes caem nos Overrides do Model Config.
- Para trocar automaticamente entre provedor e Ollama, sem perder a tarefa, veja `docs/resiliencia.md`.

## Limitações do ambiente gratuito

- Nem todo modelo suporta bem o formato de ferramentas do Claude Code.
- Subagentes consomem uma chamada de modelo cada; em provedor gratuito isso soma cota e latência.
- O WebSearch passa pelas "Web Server Tools" do FCC. Confirme que estão habilitadas no Model Config.
