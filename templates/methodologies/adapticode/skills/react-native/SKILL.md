---
name: react-native
description: Use ao desenvolver apps mobile com React Native, Expo e TypeScript: navegação (Expo Router), componentes, armazenamento seguro, notificações, animação com Reanimated, acessibilidade, performance e publicação com EAS. A versão do Expo deve ser verificada antes de qualquer API.
---

# Skill: React Native com Expo

Fonte canônica das regras: `.adapticode/memory/approved-rules.md`. Em caso de divergência, vale o `approved-rules.md`.

## Objetivo

Construir apps mobile em TypeScript com Expo, sem assumir versão: toda API depende da versão do Expo SDK instalada no projeto.

## Quando usar

- Nova tela, navegação, componente ou integração nativa em app Expo.
- Atualização de SDK ou adoção da New Architecture.
- Build e publicação.

## Conhecimentos necessários

Estado das versões confirmado em fontes oficiais da Expo (`VERIFICAR NA DOC OFICIAL: https://docs.expo.dev/versions/latest/` para a versão atual):

- O Expo SDK 54 foi o último a suportar a Legacy Architecture. SDK 55 em diante só suporta a New Architecture.
- SDK 55 (fevereiro de 2026) traz React Native 0.83. SDK 56 (maio de 2026) traz React Native 0.85 e React 19.2.
- Bibliotecas recentes, como `react-native-reanimated` v4 e `@shopify/flash-list` v4, só suportam a New Architecture.
- Pode existir SDK mais novo que o 56 (um changelog de terceiros cita o SDK 57; não confirmado). Verifique.

Decisão do usuário (F5): a metodologia não fixa versão. As versões que os agentes antigos citavam (Expo SDK 52, Expo Router v3, NativeWind v4, Reanimated 3) não valem. Projeto novo: liste as bibliotecas, verifique em `docs.expo.dev` as versões estáveis e validadas e só então crie. Projeto existente: use as versões instaladas. Atualização pedida pelo cliente: avalie os impactos antes e atualize sem quebrar o que já funciona.

Camada de dados (F2): padrão Orval + TanStack Query. Fora do Orval, pergunte ao usuário e explique por que Zustand ou TanStack Query serve melhor naquele projeto.

## Padrões recomendados

- Antes de qualquer código, ler a versão do `expo` e do `react-native` no `package.json` e consultar a documentação dessa versão.
- Instalar dependências do ecossistema com `npx expo install`, que escolhe versões compatíveis com o SDK. Verificar na documentação oficial.
- Animação nativa com Reanimated, nunca `motion/react`.
- Segurança de tokens: nunca guardar JWT ou chave de API em armazenamento simples.
- Integração do Better Auth com Expo: `VERIFICAR NA DOC OFICIAL: https://better-auth.com/docs/integrations/expo`.
- Acessibilidade: `accessibilityRole`, `accessibilityLabel`, foco e contraste.
- Listas longas com virtualização e itens leves. `VERIFICAR NA DOC OFICIAL: https://reactnative.dev/docs/performance`.

## Padrões a evitar

- Afirmar a versão do Expo sem ler o `package.json`.
- Atualizar o Expo SDK e adotar a New Architecture ao mesmo tempo. A Expo recomenda separar os dois passos para isolar problemas.
- Usar API de uma versão antiga sem verificar compatibilidade.
- Guardar segredo no código do app: tudo que vai no bundle pode ser extraído.
- Inventar nome de módulo, propriedade ou configuração.

## Procedimento

1. Identificar as versões instaladas (`expo`, `react-native`, `react`, `expo-router`) e se a New Architecture está ativa.
2. Consultar a documentação dessa versão antes de escrever código (Context7, se disponível; senão a doc oficial).
3. Implementar a tela ou o módulo com TypeScript strict.
4. Rodar `npx expo-doctor` e `npx expo install --check` e conferir a saída real. `VERIFICAR NA DOC OFICIAL: https://docs.expo.dev`.
5. Testar em iOS e Android (dispositivo ou emulador) e em tela pequena e grande.
6. Para publicar, usar EAS Build e EAS Submit. `VERIFICAR NA DOC OFICIAL: https://docs.expo.dev/eas/`.

## Validações obrigatórias

- Typecheck e lint limpos, com a saída real.
- `npx expo-doctor` sem erro.
- Versões do SDK e das bibliotecas compatíveis entre si.
- Teste manual nas duas plataformas, ou declaração explícita de que não foi possível testar.

## Exemplos curtos

Botão acessível com área de toque ampliada:

```tsx
<Pressable
  accessibilityRole="button"
  accessibilityLabel="Salvar"
  hitSlop={8}
  onPress={onSave}
>
  <Text>Salvar</Text>
</Pressable>
```

## Referências oficiais

- Expo: https://docs.expo.dev
- Versões do SDK: https://docs.expo.dev/versions/latest/
- New Architecture no Expo: https://docs.expo.dev/guides/new-architecture/
- React Native: https://reactnative.dev/docs/getting-started
- Expo Router: https://docs.expo.dev/router/introduction/
- Reanimated: https://docs.swmansion.com/react-native-reanimated/
