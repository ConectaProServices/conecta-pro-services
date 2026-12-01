# Preparação de testes — UC06

- **Caso de uso:** UC06 — Autenticar usuário
- **Fase:** etapa 3.1 — preparação do executor de testes
- **Execução:** 2026-12-01; verificações concluídas até `2026-12-01T17:47:49Z`
- **Commit-base:** `7d08b703fdb9f6902efe252d3c9216d8bd437d12`
- **Branch:** `feature/25-uc06-autenticar-usuario`
- **Status:** executor validado pela pessoa estudante; F01 iniciada depois da aprovação.

## Ferramentas

Versões consultadas no npm antes da instalação:

```text
npm view vitest version                 -> 5.1.2
npm view @testing-library/react version -> 16.3.3
npm view jsdom version                  -> 31.0.1
```

Restrições conferidas:

- Vitest 5.1.2 aceita Vite `^6.4.0 || ^7.0.0 || ^8.0.0` e Node `^22.12.0 || ^24.0.0 || >=26.0.0`.
- jsdom 31.0.1 aceita Node `^22.22.2 || ^24.15.0 || >=26.0.0`.
- React Testing Library 16.3.3 aceita React e React DOM 18 ou 19.
- O ambiente observado foi Node `v24.21.0`, Vite `8.4.0`, React e React DOM `19.3.1`.

Dependências adicionadas como dependências de desenvolvimento:

```powershell
pnpm add --save-dev vitest@5.1.2 @testing-library/react@16.3.3 jsdom@31.0.1
```

A instalação terminou com código `0`, atualizou `pnpm-lock.yaml` e informou `Done in 13.3s using pnpm v12.25.1`.

## Evidências

### Scripts e primeira execução

Foi configurado `pnpm test` como `vitest run`. A verificação dos scripts obrigatórios imprimiu:

```text
scripts OK: build=tsc -b && vite build, test=vitest run
```

Comando `pnpm test`, antes da mutação:

```text
Test Files  1 passed (1)
     Tests  1 passed (1)
```

**Código de saída:** `0`.

Na preparação, `src/App.test.tsx` renderizou o template Vite e procurou o cabeçalho acessível `Get started`. Durante F01, o teste passou a conferir o título “Login”; o histórico RED/GREEN está registrado em `docs/uc/uc06/relatorios/D.md`.

### Mutação deliberada

Para verificar que a suíte detecta uma quebra, o texto do `<h1>` em `src/App.tsx` foi alterado temporariamente de `Get started` para `Broken smoke mutation`.

Comando `pnpm test` durante a mutação:

```text
FAIL src/App.test.tsx > Vite starter smoke test > renders the existing starter heading
TestingLibraryElementError: Unable to find an accessible element with the role "heading" and name "Get started"
Tests  1 failed (1)
SMOKE_MUTATION_EXIT_CODE=1
```

A mutação foi removida. A fonte voltou a conter `<h1>Get started</h1>`, confirmado por busca textual. Nova execução:

```text
Test Files  1 passed (1)
     Tests  1 passed (1)
```

**Código de saída:** `0`.

Essa conferência **não é TDD**: a tela demonstrativa já existia quando o teste foi escrito. Ela comprova que o executor roda o teste e acusa a alteração deliberada.

### Regressão da configuração

| Comando | Resultado |
|---|---|
| `pnpm install --frozen-lockfile --strict-peer-dependencies` | Código `0`; lockfile atualizado, sem erro de pares |
| `pnpm lint` | Código `0`; `$ oxlint` |
| `pnpm build` | Código `0`; TypeScript compilado e 20 módulos transformados pelo Vite |
| `pnpm test` após restaurar a tela | Código `0`; 1 teste aprovado |

## Alterações e limites

- Incluídos Vitest, React Testing Library e jsdom; configurados o script `test`, o ambiente jsdom e a limpeza entre testes.
- A demonstração gerada pelo Vite foi preservada durante a preparação do executor. F01 a substituiu como tela inicial.
- O teste de fumaça só verifica um título no DOM simulado. Não verifica aparência real, rotas, acessibilidade completa, autenticação, requisições nem persistência de dados.
- A execução de teste simulado não substitui navegador real.
- F01 foi iniciada e seus resultados estão em D. F02 ainda não começou.
