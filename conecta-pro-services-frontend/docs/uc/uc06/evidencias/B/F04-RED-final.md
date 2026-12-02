# Evidência — F04, RED end-to-end

- **Registro UTC:** 2026-12-01T23:59:21Z
- **Fase:** B — F04 login com sessão backend, RED
- **Issue:** #31
- **Branch local:** `feature/31-uc06-f04-login-sessao-backend`
- **Commit-base:** `edf0880` (merge da PR #33)
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`; PostgreSQL temporário `17`
- **Comando:** `pnpm exec vitest run --config ./vitest.config.integration.ts src/modules/identity/login.integration-spec.ts`
- **Código de saída:** 1

## Saída observada

Vitest executou **1 arquivo e 5 testes**. Todos chegaram à fronteira HTTP e falharam porque `POST /auth/login` ainda responde `404`:

| Cenário | Esperado | Atual |
|---|---:|---:|
| CA09 — login válido, perfil, cookie e sessão com expiração absoluta de 8 horas | `200` | `404` |
| CA10 — senha incorreta | `401` genérico, sem cookie | `404` |
| CA10 — e-mail inexistente | `401` genérico, sem cookie | `404` |
| CA10 — conta bloqueada | `401` genérico, sem cookie | `404` |
| RN01 — origem não permitida | `403`, sem sessão | `404` |

O arquivo de teste compilou, a aplicação e os usuários-fixture foram inicializados pela rota F03, e as falhas ocorreram nas asserções de status HTTP. As asserções posteriores de cookie e persistência de sessão não foram alcançadas nesta RED.

## Isolamento e limites

- PostgreSQL `17` temporário em `127.0.0.1:5436`, sem volume persistente, com banco `*_test` e usuário exclusivos gerados em runtime.
- A identidade do servidor foi verificada antes das migrations F03 já existentes no banco de teste.
- Somente `TEST_DB_*` e `FRONTEND_ORIGIN` foram definidos para a execução; credenciais não foram registradas.
- O container foi removido após o teste. Nenhuma migration de sessão foi criada ou aplicada, e nenhum banco de desenvolvimento foi usado.
