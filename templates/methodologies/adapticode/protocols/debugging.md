# Protocolo de debugging

Procedimento para investigar e corrigir erros. Método e técnicas: `.adapticode/skills/debugging/SKILL.md`.

## Os 10 passos

1. **Reproduzir o erro.** Anote o comando ou os passos exatos. Sem reprodução, não declare corrigido.
2. **Coletar evidências.** Mensagem completa, stack trace e logs. Não copie token, senha ou PII para relatório.
3. **Identificar o fluxo afetado.** Camada, arquivo e função em que a falha acontece.
4. **Levantar causas possíveis.** Da mais para a menos provável. Descarte uma por vez, com teste ou observação.
5. **Consultar a documentação oficial** da versão instalada quando envolver biblioteca. Ordem: Context7 se disponível, senão doc oficial (ver `development.md`).
6. **Identificar a causa raiz.** Confirme com evidência, não por suposição.
7. **Aplicar a correção mínima adequada.** Sem alterar comportamento além do necessário.
8. **Criar ou atualizar testes** que falhariam sem a correção, quando o projeto tem testes. Se não tem, diga isso.
9. **Verificar regressões.** Rode de novo o caso original, depois typecheck, lint, build e testes (`testing.md`).
10. **Apresentar o resultado** no formato abaixo.

## Proibido

- Alterações aleatórias para ver se o erro some.
- Esconder o erro com `@ts-ignore`, `eslint-disable`, `catch` vazio ou log sem chamada.
- Desligar verificação para o build passar.

## Formato do resultado

```
Causa raiz:
Por que falha:
Casos de borda:
Correção (diff mínimo):
Verificação (comando e saída real):
Risco residual:
```

Se o bug revelar problema estrutural, sinalize e acione o `senior-fullstack`.
