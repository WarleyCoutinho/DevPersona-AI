# Protocolo de continuidade

Serve para o trabalho continuar sem perda quando o modelo muda (provedor para local, ou local para provedor) ou quando a sessão cai.

## Regras

1. Mantenha `.adapticode-local/handoff.md` atualizado depois de cada passo. Crie a partir de `handoff.template.md` se não existir.
2. Cada passo do plano cabe em uma ação verificável: um arquivo alterado e um comando de verificação.
3. Marque o passo em andamento com `<- PASSO ATUAL`.
4. Registre em `handoff.md` o comando de verificação e a saída real. Não registre token, senha ou PII.
5. Ao receber aviso de troca de modelo, ou ao abrir uma sessão nova com `handoff.md` existente: releia `handoff.md`, confira o estado real dos arquivos tocados e continue do passo marcado.
6. Antes de continuar, rode a última verificação registrada. Se o resultado divergir do `handoff.md`, corrija o `handoff.md` primeiro.
7. Passo que foi interrompido no meio: confira o arquivo (`git diff` ou leitura) e termine ou desfaça só aquele passo. Não refaça os passos já concluídos.

## Modelo pequeno (local)

- Uma ferramenta por vez. Leia o arquivo antes de editá-lo.
- Edições pequenas e exatas. Prefira trocar um trecho a reescrever o arquivo.
- Nunca declare concluído sem rodar o comando de verificação.
- Tarefa que exige decisão de arquitetura ou refatoração ampla: registre em `handoff.md` como "aguardando modelo maior" e passe para o próximo passo que não dependa dela.
