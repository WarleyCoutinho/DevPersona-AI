---
name: debugging
description: Use ao investigar erro, stack trace, falha de build, teste quebrado ou comportamento inesperado. Procedimento sistemático para reproduzir, achar a causa raiz e aplicar a correção mínima, sem alterações aleatórias para esconder o erro.
---

# Skill: Debugging

Incorpora o conhecimento do antigo agente `debug`. O protocolo passo a passo está em `.adapticode/protocols/debugging.md`; esta skill traz o método e as técnicas.

## Objetivo

Encontrar a causa raiz real (não o sintoma), explicar por que a falha acontece e corrigir com a menor mudança segura, sem alterar comportamento além do necessário.

## Quando usar

- Mensagem de erro, stack trace ou log de falha.
- Build, lint ou typecheck quebrando.
- Teste falhando ou intermitente.
- Resposta da API diferente do esperado, ou tela com dado errado.

## Conhecimentos necessários

- Ler stack trace de baixo para cima e separar código do usuário de código de biblioteca.
- Distinguir erro de build, de execução no servidor e de execução no navegador (Server Component, Client Component, rota Fastify).
- Git para localizar o que mudou: `git log`, `git diff`, `git bisect`.
- Mensagens de erro do Prisma têm códigos: `VERIFICAR NA DOC OFICIAL: https://www.prisma.io/docs/orm/reference/error-reference`.

## Padrões recomendados

- Entender o que o código realmente faz antes de mexer. Não adivinhar.
- Reproduzir primeiro, com o menor caso possível. Sem reprodução, não há como provar a correção.
- Formular hipótese, prever o que deveria acontecer se ela for verdadeira e testar. Descartar uma hipótese por vez.
- Apontar exatamente onde no código está o problema. Em erro de tipo, mostrar o tipo correto.
- Procurar casos de borda ocultos relacionados à mesma causa.
- Depois da correção, criar ou atualizar um teste que falharia sem ela, quando o projeto tem testes.
- Se o bug revelar um problema estrutural (padrão errado em vários lugares), sinalizar e acionar o `senior-fullstack`.

## Padrões a evitar

- Mudanças aleatórias para ver se o erro some.
- Esconder o erro: `@ts-ignore`, `eslint-disable`, `try/catch` vazio ou `app.log.error;` sem chamada. Erro silenciado é novo bug.
- Desligar verificação para o build passar.
- Corrigir o sintoma onde ele aparece, longe da causa.
- Alterar lógica de negócio durante a correção sem avisar o usuário.
- Dizer que corrigiu sem rodar de novo o caso que falhava.

## Procedimento

1. Reproduzir e anotar o comando ou os passos exatos.
2. Coletar mensagem completa, stack trace e logs. Nunca copiar token, senha ou PII para relatório.
3. Identificar o fluxo afetado (qual camada, qual arquivo).
4. Levantar causas possíveis, da mais para a menos provável.
5. Consultar a documentação da versão instalada quando o erro envolver biblioteca.
6. Confirmar a causa raiz com um teste ou uma observação direta.
7. Aplicar a correção mínima e adequada.
8. Rodar de novo o caso original, depois o typecheck, o lint, o build e os testes.
9. Verificar regressões nas áreas vizinhas.
10. Entregar no formato abaixo.

## Validações obrigatórias

- O caso que falhava agora passa, com a saída real colada.
- Nenhuma verificação foi desligada ou enfraquecida.
- Nenhum comportamento mudou além do necessário.

## Exemplos curtos

Formato de entrega de um diagnóstico:

```
Causa raiz: <arquivo:linha e o que acontece de fato>
Por que falha: <explicação em 2 a 4 linhas>
Casos de borda: <lista curta>
Correção: <diff mínimo>
Verificação: <comando executado e saída real>
Risco residual: <o que não foi verificado>
```

## Referências oficiais

- Node.js: https://nodejs.org/docs/latest/api/
- TypeScript: https://www.typescriptlang.org/docs/
- Git bisect: https://git-scm.com/docs/git-bisect
- Documentação da biblioteca envolvida, na versão instalada.
