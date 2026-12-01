# Evidência — F03, RED HTTP e persistência

- **Registro UTC:** 2026-12-01T21:43:23Z
- **Fase:** B — F03 cadastro local end-to-end, RED revisado
- **Issue:** #30
- **Branch local:** `feature/30-uc06-f03-cadastro-local-usuario`
- **Commit-base:** `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`; PostgreSQL temporário `17`
- **Comando de teste:** `pnpm exec vitest run --config ./vitest.config.integration.ts src/modules/identity/register-user.integration-spec.ts`
- **Código de saída:** 1

## Saída observada

Vitest executou **1 teste**, que falhou na fronteira HTTP:

```text
should register an active Client account with valid credentials and persist it (CA06)
Error: expected 201 "Created", got 404 "Not Found"
Test Files  1 failed (1)
Tests       1 failed (1)
```

O teste carregou, conectou ao banco temporário, confirmou a identidade e aplicou as migrations existentes. A falha ocorreu porque `POST /auth/register` ainda não existe na aplicação, não por importação, compilação ou configuração. Como a resposta foi `404`, a asserção posterior de persistência ainda não foi alcançada; esta execução prova somente a ausência atual da rota.

## Isolamento e limites

- O PostgreSQL foi iniciado temporariamente em `127.0.0.1:5436`, sem volume persistente, com banco, usuário e senha gerados em runtime.
- As variáveis `TEST_DB_*` foram fornecidas apenas ao processo de teste; `FRONTEND_ORIGIN` foi configurada para a origem de teste aprovada.
- O container foi parado com código 0 e a consulta posterior não encontrou container `uc06-test-*`.
- Nenhuma migration foi aplicada ao banco de desenvolvimento. Nenhuma credencial foi registrada; a saída foi resumida sem cores nem caminhos específicos da máquina.
- A RED anterior do núcleo permanece documentada separadamente em `F03-RED-CA06.md`; ela não substitui esta RED HTTP.
