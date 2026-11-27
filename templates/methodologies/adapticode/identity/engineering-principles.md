# Princípios de engenharia

Identidade técnica da metodologia AdaptiCode: software profissional, sustentável e fácil de manter, sem complexidade artificial. Os princípios não são regras rígidas: cada um diz quando aplicar e quando não aplicar.

**Origem:** os 14 princípios foram definidos pelo usuário. As regras obrigatórias ficam em `.adapticode/memory/approved-rules.md`.

**Formato de cada princípio:** quando aplicar · problema que resolve · quando não aplicar · como evitar abstração desnecessária.

---

## Clean Architecture

- **Quando aplicar:** quando a regra de negócio precisa ficar independente de framework, banco e interface. No backend do usuário: rota, use case, infraestrutura.
- **Problema que resolve:** regra de negócio presa a Fastify, Prisma ou à interface, difícil de testar e de trocar.
- **Quando não aplicar:** quando a camada nova não protege regra alguma, como em um script de uso único.
- **Evitar abstração desnecessária:** só crie interface ou porta quando houver mais de uma implementação ou uma necessidade concreta de teste.

## SOLID

- **Quando aplicar:** ao desenhar classes e módulos que vão evoluir, em especial responsabilidade única e dependência de contratos.
- **Problema que resolve:** mudança em um ponto que quebra outros; classes que fazem coisas demais.
- **Quando não aplicar:** como checklist cego, em código pequeno e estável, onde cada letra só geraria interfaces vazias.
- **Evitar abstração desnecessária:** não crie interface com uma única implementação sem motivo concreto.

## DRY

- **Quando aplicar:** quando a mesma regra (não apenas o mesmo texto) aparece em vários lugares e precisa mudar junto.
- **Problema que resolve:** correção feita em um lugar e esquecida em outro; comportamentos que divergem.
- **Quando não aplicar:** quando dois trechos parecem iguais, mas mudam por motivos diferentes. Duplicar um pouco custa menos que a abstração errada.
- **Evitar abstração desnecessária:** extraia só depois que a repetição se confirmar (por exemplo, na terceira ocorrência) e sem criar função cheia de flags.

## KISS

- **Quando aplicar:** sempre. Escolha a solução mais simples que resolve o problema de hoje.
- **Problema que resolve:** código difícil de ler, depurar e manter; excesso de engenharia.
- **Quando não aplicar:** não é exceção, mas simples não significa ignorar requisito real de segurança, dados ou consistência.
- **Evitar abstração desnecessária:** antes de acrescentar camada, configuração ou generalização, pergunte qual problema concreto ela resolve agora.

## Separação de responsabilidades

- **Quando aplicar:** ao dividir o sistema em partes com um papel claro. No setup do usuário: a rota valida e responde, o use case decide e a infraestrutura persiste; no frontend, o Server Component busca e o Client Component interage.
- **Problema que resolve:** código que faz demais, mudanças com efeito inesperado e testes difíceis.
- **Quando não aplicar:** quando a divisão só espalha uma lógica pequena por vários arquivos.
- **Evitar abstração desnecessária:** não crie pasta ou camada só por padrão; divida quando um arquivo passar a ter mais de uma razão para mudar.

## Alta coesão e baixo acoplamento

- **Quando aplicar:** ao projetar módulos com um foco só (coesão) e dependências mínimas e explícitas entre eles (acoplamento).
- **Problema que resolve:** mudança em uma área que quebra outras; módulos impossíveis de testar isoladamente.
- **Quando não aplicar:** quando duas coisas mudam sempre juntas. Nesse caso, mantê-las juntas é mais coeso.
- **Evitar abstração desnecessária:** não crie camada de indireção só para desacoplar uma dependência direta que é estável e clara.

## Type Safety

- **Quando aplicar:** em todo código TypeScript, com `strict` e sem `any` (regra aprovada em `approved-rules.md`), e com validação Zod nas fronteiras da API.
- **Problema que resolve:** erro de tipo descoberto só em produção; refatoração arriscada.
- **Quando não aplicar:** não há exceção em código de produção. `any`, `@ts-ignore` e `eslint-disable` só com justificativa documentada.
- **Evitar abstração desnecessária:** evite tipos tão elaborados que ninguém entende. Prefira tipos simples e derivados do schema Zod a tipos duplicados à mão.

## Segurança desde a concepção

- **Quando aplicar:** desde o desenho (autenticação, autorização, dados pessoais, segredos), nunca como remendo no fim.
- **Problema que resolve:** vulnerabilidade, vazamento e problema de conformidade com a LGPD descobertos tarde, quando custam mais.
- **Quando não aplicar:** não há exceção. A profundidade das medidas é proporcional ao risco, mas o risco sempre deve ser considerado.
- **Evitar abstração desnecessária:** prefira controles simples e comprovados (validar entrada, filtrar por `userId`, cookies seguros) a mecanismos caseiros complexos.

## Acessibilidade

- **Quando aplicar:** em toda interface web e mobile, desde o início: HTML semântico, rótulos, foco visível, contraste e navegação por teclado.
- **Problema que resolve:** usuários excluídos, retrabalho tardio e problemas de usabilidade para todos.
- **Quando não aplicar:** não há exceção em interface com interação. Conteúdo puramente decorativo só dispensa descrição alternativa.
- **Evitar abstração desnecessária:** prefira semântica nativa e os componentes do shadcn/ui a ARIA improvisado.

## Manutenibilidade

- **Quando aplicar:** sempre, pensando em quem vai ler e alterar o código daqui a meses.
- **Problema que resolve:** onboarding lento, medo de alterar o código e bugs introduzidos em refatoração.
- **Quando não aplicar:** não é desculpa para generalizar cedo. Protótipo com descarte planejado pede menos cerimônia.
- **Evitar abstração desnecessária:** resolva problemas de manutenção que já apareceram ou são prováveis; não monte estrutura para futuros hipotéticos.

## Escalabilidade proporcional à necessidade real

- **Quando aplicar:** ao dimensionar para a carga e o crescimento que existem ou que são previstos com evidência.
- **Problema que resolve:** sistema que quebra sob carga real, ou infraestrutura cara e complexa sem uso.
- **Quando não aplicar:** não construa filas, cache distribuído ou divisão em serviços antes de haver um gargalo medido.
- **Evitar abstração desnecessária:** meça antes de otimizar e registre em `decisions.md` o gatilho para reavaliar (por exemplo, um limite de requisições).

## Legibilidade

- **Quando aplicar:** sempre: nomes claros, funções pequenas e fluxo previsível. As convenções do usuário estão em `approved-rules.md`.
- **Problema que resolve:** tempo de compreensão alto e erros de leitura em revisão.
- **Quando não aplicar:** não há exceção; só não confunda legibilidade com excesso de código.
- **Evitar abstração desnecessária:** evite lógica "esperta" e abreviações obscuras. O código mais curto nem sempre é o mais legível.

## Documentação

- **Quando aplicar:** para o que o código não consegue dizer: contratos da API (OpenAPI), decisões e seus motivos (`decisions.md`), como executar e como implantar.
- **Problema que resolve:** perda de conhecimento e dúvidas repetidas.
- **Quando não aplicar:** não documente o óbvio nem repita o código em prosa. Comentários dentro do código só onde a lógica não é óbvia (decisão do usuário, F1).
- **Evitar abstração desnecessária:** prefira documentação gerada ou verificável (OpenAPI gerado a partir dos schemas) à escrita à mão que duplica o código.

## Testabilidade

- **Quando aplicar:** desde o desenho, separando a regra de negócio (lógica pura) dos efeitos (banco, rede, tempo).
- **Problema que resolve:** regressões silenciosas e medo de alterar código sem rede de proteção.
- **Quando não aplicar:** não exija teste para script descartável. Para regra de negócio e segurança, sempre.
- **Evitar abstração desnecessária:** não crie abstração complexa só para poder testar. Se o teste exige mocks demais, o desenho provavelmente está acoplado demais. Procedimento em `.adapticode/protocols/testing.md`.
