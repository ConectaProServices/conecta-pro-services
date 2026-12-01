# Evidência — F03, RED end-to-end revisado

- **Registro UTC:** 2026-12-01T21:53:37Z
- **Fase:** B — F03 cadastro local end-to-end, RED
- **Issue:** #30
- **Branch local:** `feature/30-uc06-f03-cadastro-local-usuario`
- **Commit-base:** `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`; PostgreSQL temporário `17`
- **Comando:** `pnpm exec vitest run --config ./vitest.config.integration.ts src/modules/identity/register-user.integration-spec.ts`
- **Código de saída:** 1

## Saída observada

Vitest executou **1 arquivo e 4 testes**. Todos falharam porque a aplicação ainda responde `404` para `POST /auth/register`:

| Critério | Resultado atual |
|---|---|
| CA06 — cadastro válido e persistência | Esperava `201`; recebeu `404`. |
| CA07 — e-mail inválido e senha curta | Esperava `400`; recebeu `404` na requisição de e-mail inválido. A requisição de senha curta não foi alcançada nesta RED. |
| RN01 — origem não permitida | Esperava `403`; recebeu `404`. |
| CA08 — e-mail duplicado | Esperava `201` na criação inicial; recebeu `404`. |

O arquivo foi carregado e os testes chegaram às asserções HTTP; não houve falha de importação, compilação ou configuração. Nenhuma asserção posterior de persistência foi alcançada. O teste CA06 usa e-mail com espaços e letras maiúsculas; o CA08 tenta duplicidade com a mesma normalização.

## Isolamento e limites

- O PostgreSQL de teste foi iniciado somente para esta execução em `127.0.0.1:5436`, sem volume persistente, com banco, usuário e senha gerados em runtime.
- A identidade do servidor foi verificada antes das migrations existentes. `TEST_DB_*` e `FRONTEND_ORIGIN` foram passadas somente ao processo.
- O container terminou com código 0 e a consulta posterior não encontrou container `uc06-test-*`.
- Nenhuma migration foi aplicada ao banco de desenvolvimento. Credenciais não foram registradas; a saída foi resumida sem cores nem caminhos específicos da máquina.
