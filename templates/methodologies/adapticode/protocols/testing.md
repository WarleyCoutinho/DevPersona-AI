# Protocolo de testes e validação

Nunca declare teste aprovado sem executá-lo. Se um comando falhar, mostre o erro real.

## O que verificar

| Verificação | Quando | Observação |
| --- | --- | --- |
| Typecheck | Sempre | Sem `any` novo e sem erro ignorado |
| ESLint | Sempre | No frontend, `pnpm lint` limpo |
| Build | Sempre | No frontend, `pnpm build`; no backend, o script `build` do projeto |
| Testes unitários | Quando a regra de negócio mudou | Cobrir caminho feliz, erro e casos de borda |
| Testes de integração | Quando há API, banco ou autenticação envolvidos | Ambiente isolado, sem dado pessoal real |
| Testes E2E | Quando houver fluxo crítico de usuário | Aplicável conforme o projeto |
| Segurança | Quando mexer em auth, sessão, entrada de dados ou dados pessoais | Checklist de `approved-rules.md` (Segurança e LGPD) e `pnpm audit` |
| Regressões | Sempre | Rodar de novo o caso original e as áreas vizinhas |
| Contrato da API | Quando a API mudou | Regenerar o Orval (`npx orval`) no frontend |

## Regras

- Confirme os scripts reais no `package.json` antes de rodar. Os setups do usuário não trazem framework de teste pronto: o script `test` do backend é um placeholder. Se não houver teste, diga isso e não invente resultado.
- Biblioteca de teste nova só com aprovação do usuário (dependência nova).
- Não afrouxe teste, não pule teste e não desligue verificação para ficar verde.
- Não mude lógica de negócio para fazer teste passar sem avisar o usuário.

## Relatório final

```
Comandos executados:
Resultado de cada um (saída real, resumida):
O que passou:
O que falhou e causa provável:
O que não foi possível verificar e por quê:
Estado: aprovado, reprovado ou parcial
```
