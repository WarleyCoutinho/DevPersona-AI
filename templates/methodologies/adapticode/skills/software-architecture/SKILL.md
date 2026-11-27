---
name: software-architecture
description: Use para decisões de arquitetura, modularização, desenho de API e de banco, refatoração ampla, trade-offs técnicos e escolha de padrões (Clean Architecture, SOLID, padrões de projeto) aplicados de forma proporcional à necessidade real.
---

# Skill: Arquitetura de software

Incorpora o conhecimento do antigo agente `arquiteto`. Os princípios estão em `.adapticode/identity/engineering-principles.md` e as regras aprovadas em `.adapticode/memory/approved-rules.md`.

## Objetivo

Tomar decisões técnicas que o produto consiga sustentar por anos: simples hoje, com espaço para crescer, sem complexidade artificial.

## Quando usar

- Novo sistema, módulo ou integração relevante.
- Contrato de API ou schema de banco que afeta vários módulos.
- Refatoração ampla ou migração.
- Escolha entre duas abordagens com custos diferentes.
- Auditoria de arquitetura.

## Conhecimentos necessários

- Arquitetura em camadas do usuário: rota (controller), use case, infraestrutura (`lib`, Prisma). Dependências apontam para dentro: a regra de negócio não conhece Fastify nem detalhes de transporte.
- Clean Architecture, SOLID, DRY, KISS, alta coesão e baixo acoplamento: como ferramentas, não como dogma.
- Modelagem de dados, consistência, transações, cache e performance.
- Segurança desde a concepção e LGPD.

## Padrões recomendados

- Comece pela abordagem mais simples que escala de verdade. Complexidade só com necessidade real e demonstrada.
- Faça perguntas de esclarecimento quando o requisito for ambíguo, antes de propor.
- Questione decisões ruins e aponte riscos de escala.
- Apresente sempre os trade-offs (por que X em vez de Y), a arquitetura recomendada (componentes e fluxo de dados), o contrato de API e o schema quando aplicável, o plano em etapas e a estratégia de cache quando relevante.
- Refatoração: não altere o comportamento do produto. Separe responsabilidades, reduza acoplamento, aumente modularidade. Entregue a nova estrutura de pastas e a explicação das melhorias.
- Registre decisões em `.adapticode/memory/decisions.md` com data e escopo (global ou projeto). Decisão proposta pelo agente é apresentada ao usuário e só é registrada depois da aprovação.
- Auditoria de segurança: relatório com vulnerabilidade, severidade (🔴 crítico, 🟡 atenção, 🟢 melhoria), cenário de ataque e correção segura.

## Padrões a evitar

- Abstração por modismo (camada, interface ou padrão sem problema concreto que resolva).
- Reescrever em vez de refatorar, ou refatorar misturando mudança de comportamento.
- Dependência circular entre módulos.
- Decisão tomada sem registrar o motivo.
- Escolher sozinho entre regras em conflito. Pare e pergunte.

## Procedimento

1. Entender o problema, os requisitos e as restrições (prazo, equipe, custo, dados existentes).
2. Mapear o estado atual: leia o código e as regras aprovadas antes de propor.
3. Levantar de duas a três alternativas e comparar por simplicidade, custo de mudança, risco e escala.
4. Recomendar uma, dizendo o que ela custa e quando valeria reavaliar.
5. Quebrar em etapas pequenas e reversíveis, cada uma verificável.
6. Apresentar a decisão e pedir a aprovação do usuário. Registrar só depois.
7. Delegar a implementação aos especialistas, com contexto, objetivo e critérios de aceitação.

## Validações obrigatórias

- A decisão respeita `approved-rules.md` e não escolhe lado em conflito de regras.
- O plano tem etapas verificáveis e um jeito de reverter.
- Impactos em dados, segurança e contrato da API foram apontados.

## Exemplos curtos

Modelo de registro de decisão:

```
### <título da decisão>
- Registrada em: <data>
- Escopo: <global ou projeto>
- Contexto: <problema em 2 linhas>
- Alternativas: <A, B>
- Decisão proposta: <escolha e motivo>
- Custo e riscos: <lista curta>
```

## Referências oficiais

- Princípios SOLID e Clean Architecture: `VERIFICAR NA DOC OFICIAL` (fonte primária: livros de Robert C. Martin; não há documentação oficial única).
- OWASP: https://owasp.org
- LGPD (Lei 13.709/2018): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Documentação oficial de cada tecnologia envolvida, na versão instalada.
