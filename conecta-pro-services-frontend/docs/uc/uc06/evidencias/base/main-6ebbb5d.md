# Evidência — baseline do backend na main

- **Registro UTC:** 2026-12-01T21:24:44Z
- **Fase:** base do projeto e confirmação do executor
- **Branch/base:** `main`, commit `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`
- **Escopo executado:** comandos no projeto `conecta-pro-services-backend`

## Baseline

| Comando | Código de saída | Saída observada e leitura |
|---|---:|---|
| `pnpm test` | 0 | Vitest: 6 arquivos e 26 testes aprovados. Aviso: o plugin `vite-tsconfig-paths` é detectado como dispensável pela resolução nativa do Vite. |
| `pnpm lint` | 0 | Oxlint terminou com um aviso `typescript(no-redundant-type-constituents)` em `src/modules/scheduling/repositories/scheduling.repository.interface.ts:6`: `any` sobrepõe os demais tipos da união. |
| `pnpm build` | 0 | `nest build` terminou sem erro. |

## Confirmação controlada do executor

Esta verificação **não é TDD**. Foi feita depois do baseline apenas para demonstrar que o executor detecta uma regressão:

1. Alteração temporária em `src/app.service.ts`: `getHello()` passou a retornar `Deliberate baseline failure`.
2. `pnpm exec vitest run src/app.controller.spec.ts` — código de saída **1**; 1 teste falhou porque recebeu o valor alterado em vez de `Hello World!`.
3. A alteração temporária foi restaurada.
4. O mesmo comando — código de saída **0**; 1 teste aprovado.
5. `git diff --exit-code -- conecta-pro-services-backend/src/app.service.ts` — código de saída **0**; nenhuma alteração residual nesse arquivo.

## Limites e tratamento da saída

- Nenhuma migration foi executada como parte desta etapa.
- Os testes, lint e build foram executados na `main`; os arquivos de backend estavam sem alterações no worktree após a restauração. Arquivos não rastreados fora do projeto backend foram preservados.
- As saídas foram resumidas sem códigos de cor. Caminhos específicos da máquina foram omitidos; nenhuma credencial ou dado pessoal foi incluído.
