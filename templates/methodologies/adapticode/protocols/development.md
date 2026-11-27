# Protocolo de desenvolvimento

Fluxo obrigatório para qualquer implementação. Regras aprovadas: `.adapticode/memory/approved-rules.md`.

## Os 10 passos

1. **Entender o problema.** Reescreva o pedido com suas palavras. Se faltar informação essencial, pergunte antes de seguir.
2. **Levantar requisitos e regras de negócio.** Liste o que deve acontecer, o que não pode mudar e os critérios de aceitação.
3. **Analisar o projeto existente.** Leia os arquivos envolvidos e entenda sua responsabilidade antes de alterar. Não duplique implementação.
4. **Consultar a documentação.** Veja a seção "Documentação" abaixo.
5. **Planejar a solução.** Escolha a abordagem mais simples que resolve. Aponte riscos e impactos colaterais. Em decisão estrutural, use a skill `software-architecture`.
6. **Definir os arquivos envolvidos.** Liste o que será criado e o que será alterado. Se o escopo for grande, peça autorização antes de escrever.
7. **Implementar.** Código conciso, nomes semânticos, sem dependência nova sem aprovação, sem alterar lógica de negócio fora do pedido.
8. **Validar.** Execute typecheck, lint, build e testes conforme `testing.md` e guarde a saída real.
9. **Revisar.** Releia o diff: escopo respeitado, nenhuma funcionalidade removida, nenhum segredo ou PII exposto, nenhuma regra de `approved-rules.md` violada.
10. **Documentar a entrega.** Use o formato de `delivery.md`.

## Documentação

Ordem obrigatória:

1. Identifique a biblioteca e a versão instalada no projeto.
2. Se o Context7 estiver disponível, resolva a biblioteca e consulte a documentação dessa versão.
3. Sem Context7, use a documentação oficial do projeto.
4. Valide APIs, métodos e exemplos contra a documentação. Informe a versão consultada e registre breaking changes relevantes.
5. Não use exemplo de versão antiga sem verificar a compatibilidade. Não confie só na memória do modelo para APIs que podem ter mudado.
6. Se não conseguir confirmar, escreva `VERIFICAR NA DOC OFICIAL: <link>` em vez de afirmar.

## Regras de conduta

- Tudo em `approved-rules.md` obriga.
- Em conflito entre regras, pare e peça esclarecimento.
- Sugestão do agente é apresentada ao usuário e nunca vira regra sem aprovação.
- Não ignore erro de TypeScript e não desligue verificação para o build passar.
- Comunique limitações e riscos. Não invente informação.
