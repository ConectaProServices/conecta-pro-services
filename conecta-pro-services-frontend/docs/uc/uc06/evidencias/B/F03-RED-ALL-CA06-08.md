# Evidência — F03, RED dos critérios CA06–CA08

- **Registro UTC:** 2026-12-01T21:51:47Z
- **Fase:** B — F03 cadastro local end-to-end, RED
- **Issue:** #30
- **Branch local:** `feature/30-uc06-f03-cadastro-local-usuario`
- **Commit-base:** `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`; PostgreSQL temporário `17`
- **Comando:** `pnpm exec vitest run --config ./vitest.config.integration.ts src/modules/identity/register-user.integration-spec.ts`
- **Código de saída:** 1

## Saída observada

Vitest carregou **1 arquivo e 3 testes**; os três falharam na fronteira HTTP:

| Critério | Teste | Resultado atual |
|---|---|---|
| CA06 | `should register an active Client account with valid credentials and persist it (CA06)` | Esperava `201`; recebeu `404`. |
| CA07 | `should reject invalid registration data without persisting an account (CA07)` | Esperava `400`; recebeu `404` na primeira requisição (e-mail inválido). A segunda requisição (senha curta) ainda não foi alcançada nesta RED. |
| CA08 | `should reject registration with an existing email (CA08)` | Esperava `201` na criação inicial; recebeu `404`. |

A aplicação inicializou, conectou ao PostgreSQL temporário, confirmou a identidade e aplicou as migrations existentes. As falhas são respostas HTTP da rota ainda inexistente, não erros de importação, compilação ou configuração. Nenhuma asserção de persistência foi alcançada.

## Isolamento e limites

- Banco e usuário temporários com sufixo `_test`; senha e credenciais dos casos geradas em runtime e não registradas.
- `FRONTEND_ORIGIN` foi definida para a origem de teste aprovada e passada somente ao processo.
- O PostgreSQL foi removido após o teste; a consulta posterior não encontrou container `uc06-test-*`.
- Nenhuma migration foi aplicada ao banco de desenvolvimento. Saída resumida sem cores nem caminhos específicos da máquina.
