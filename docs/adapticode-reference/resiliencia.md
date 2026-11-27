# Resiliência: provedor e Ollama, online e offline

Este documento é para você. O agente não lê este arquivo.

## Como funciona

```
Claude Code ──> roteador (127.0.0.1:8090) ──1º──> fcc-claude (provedores grátis, nuvem)
                                           └─2º──> Ollama (modelo local)
```

- O `CLAUDE.md` é só texto: ele não consegue trocar de modelo. Quem troca é o roteador, fora do modelo. O `CLAUDE.md` e o `handoff.md` garantem que o modelo novo continue de onde o anterior parou.
- A troca entre provedores equivalentes ou superiores continua sendo do fcc-claude (Model Config). O roteador cuida do passo seguinte: quando o fcc-claude inteiro falha, vai para o Ollama.
- Se quiser mais níveis, acrescente outros `upstreams` em `config.json`. A ordem do arquivo é a ordem de prioridade.

## O que o roteador faz (testado com servidores simulados, 10 testes)

- Falha antes do primeiro byte (sem internet, conexão recusada, 429, 401/402/403, 5xx, travou sem responder): a mesma requisição segue para o próximo da cadeia. O Claude Code não vê erro.
- O upstream que falhou fica em espera. 429 respeita o `Retry-After`. Sem internet a espera é curta (30 s), para voltar logo à nuvem. Sem cota (401/402/403) a espera é longa (10 min).
- Passada a espera, a próxima requisição testa a nuvem de novo, com timeout curto. Se ela voltou, o trabalho volta para ela. Se não, a mesma requisição cai no Ollama sem você perceber.
- Na primeira requisição depois de uma troca, injeta na mensagem de sistema o aviso para reler `.adapticode-local/handoff.md` e continuar do passo marcado. No Ollama, também injeta um lembrete curto de modo passo a passo.
- Ao mandar para o modelo local: troca o nome do modelo, remove `thinking` (e os blocos `thinking` do histórico) e limita `max_tokens` se você configurar `maxTokensCap`.
- Se um stream cair no meio, fecha a conexão. O Claude Code repete a requisição, que já vai para o próximo da cadeia.
- Registra só metadados (hora, upstream, motivo) em `journal.jsonl`. Nunca grava corpo de requisição, header, token ou conteúdo do código.
- Escuta só em `127.0.0.1`.

## O que NÃO dá para garantir

- "Modelo que nunca erra" não existe. Modelo local pequeno erra mais. O que o setup faz é reduzir o dano: passos pequenos, uma ferramenta por vez, `handoff.md` atualizado a cada passo e verificação com saída real antes de dar por concluído.
- Se a nuvem cair no meio de uma resposta longa, essa resposta parcial é perdida e refeita no próximo modelo. O histórico da conversa não se perde.
- O `handoff.md` é escrito pelo próprio modelo. Um modelo pequeno pode esquecer de atualizar. Confira de vez em quando.
- Tarefa de arquitetura ou refatoração ampla no modelo pequeno não é confiável. O protocolo manda registrar como "aguardando modelo maior" e seguir com o que der.

## Instalação (uma vez)

1. Ollama: instale e baixe um modelo. Escolha um que suporte chamada de ferramentas e contexto de pelo menos 32k (`ollama show <modelo>` mostra os dois). O Claude Code manda um prompt de sistema grande; contexto pequeno quebra.
2. `cp .adapticode/runtime/config.example.json .adapticode/runtime/config.json`
3. Edite `config.json`:
   - `fcc`: ajuste `baseUrl` para o endereço e a porta em que o seu fcc-claude escuta. Não consegui ver a sua configuração, então o `8082` é um palpite.
   - `ollama`: troque `SEU_MODELO_OLLAMA_AQUI` pelo nome exato que aparece em `ollama list`.
4. Se o fcc-claude exigir um token do cliente, exporte `ANTHROPIC_AUTH_TOKEN` com esse valor antes de abrir. O roteador repassa o que o Claude Code mandar.
5. Use `.adapticode/runtime/claude-resilient.sh` no lugar de `claude`/`fcc-claude` (um alias no `~/.zshrc` resolve). Ele sobe o roteador sozinho e cria `.adapticode-local/handoff.md` no projeto, ignorado pelo Git. Se o seu `fcc-claude` for um comando próprio, aponte `CLAUDE_BIN` para o binário do Claude Code.

## Como testar

- `curl http://127.0.0.1:8090/__status` mostra quem está ativo e quais upstreams estão em espera.
- `curl -X POST "http://127.0.0.1:8090/__force?to=ollama"` obriga o uso do local (ótimo para testar). `?to=auto` devolve o controle.
- Teste offline de verdade: desligue o Wi-Fi, mande um pedido e veja o `journal.jsonl`.
- Testes do roteador: `node --test .adapticode/runtime/router.test.mjs` (Node 22 ou superior).

## Conferir antes de confiar (não consegui verificar no seu ambiente)

- Confirmado na documentação do Ollama: ele aceita `/v1/messages` (streaming e ferramentas), mas não `count_tokens`. O roteador responde `count_tokens` com estimativa e nunca o envia ao Ollama.
- Se o Ollama recusar algum campo que o Claude Code envia, liste esse campo em `dropFields` do upstream `ollama`.
- Confirme que o seu Claude Code (2.1.321) aceita `ANTHROPIC_BASE_URL` e `ANTHROPIC_AUTH_TOKEN` desta forma, na documentação oficial.
- O tamanho do contexto do Ollama é configurável. Veja na documentação como definir o contexto padrão do modelo que você escolheu.
- Atualizar o `handoff.md` automaticamente por hook do Claude Code seria mais confiável do que depender do modelo, mas não incluí porque não confirmei o formato de hooks da sua versão.
