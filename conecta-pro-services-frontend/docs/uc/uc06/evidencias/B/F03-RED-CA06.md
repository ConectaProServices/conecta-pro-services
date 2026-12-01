# Evidência — F03, RED do CA06

- **Registro UTC:** 2026-12-01T21:30:55Z
- **Fase:** B — F03 cadastro local, RED
- **Issue:** #30
- **Branch local:** `feature/30-uc06-f03-cadastro-local-usuario`
- **Commit-base:** `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`
- **Comando:** `pnpm exec vitest run src/modules/identity/services/register-user.service.spec.ts`
- **Código de saída:** 1

## Saída observada

Vitest executou **1 teste**, que falhou:

```text
RegisterUserService.register (UC06 F03)
  x should register an active Client account with valid credentials (CA06)
Error: Registration is not implemented.
Test Files  1 failed (1)
Tests       1 failed (1)
```

O teste foi carregado e executado; não houve falha de importação, compilação ou configuração. A falha decorre do comportamento de cadastro ainda não implementado, portanto caracteriza o RED esperado.

## Escopo e limites

- Arquivos locais adicionados para esta RED: contrato mínimo do repositório, contrato do hasher, esqueleto do serviço e teste do CA06.
- O serviço ainda lança `Registration is not implemented.`; nenhum comportamento GREEN foi implementado.
- E-mail e senha de teste são gerados durante a execução com `randomUUID()` e não são gravados como credenciais fixas.
- A saída de terminal foi resumida sem cores e sem caminhos específicos da máquina; nenhuma credencial foi incluída.
- Nenhum commit, envio de branch, PR, migration ou acesso ao banco foi realizado.
- Validação desta etapa pelo usuário: aguardando.
