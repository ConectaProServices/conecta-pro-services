# Evidência — F05, RED end-to-end

- **Registro UTC:** 2026-12-02T00:23:07Z
- **Fase:** B — F05 consultar e encerrar sessão, RED
- **Issue:** #32
- **Branch local:** `feature/32-uc06-f05-consultar-logout-sessao`
- **Commit-base:** `b2b7bec` (merge da PR #34)
- **Ambiente:** Windows; Node.js `v24.21.0`; npm `11.19.0`; PostgreSQL temporário `17`
- **Comando:** `npm run test:integration -- src/modules/identity/session.integration-spec.ts`
- **Código de saída:** 1 (falhas RED esperadas)

## Saída observada

Vitest executou **1 arquivo e 7 testes**. Todos alcançaram a fronteira HTTP e falharam porque as rotas F05 ainda não existem; o resultado atual foi `404`:

| Cenário | Esperado | Atual |
|---|---:|---:|
| CA11 — perfil público e sessão válida, sem renovação | `200` | `404` |
| CA11 — sessão ausente | `401` | `404` |
| CA11 — sessão expirada | `401` | `404` |
| CA11 — sessão revogada | `401` | `404` |
| CA12 — logout revoga, expira cookie e invalida sessão | `204` | `404` |
| CA12 — logout idempotente sem cookie válido | `204` | `404` |
| RN01 — logout de origem não permitida | `403` | `404` |

O arquivo compilou, a aplicação e o usuário-fixture foram inicializados pelas rotas F03/F04, e as sete falhas ocorreram nas asserções de status HTTP. As asserções posteriores de perfil, cookie e revogação não foram alcançadas nesta RED.

## Isolamento e limites

- PostgreSQL `17` temporário em `127.0.0.1:5436`, sem volume persistente, com nome de banco terminado em `_test` e usuário/senha exclusivos gerados em runtime.
- A identidade do servidor foi verificada antes de aplicar migrations exclusivamente ao banco temporário.
- O container foi removido após o teste. Nenhum banco de desenvolvimento foi usado.
- A implementação GREEN não foi iniciada; aguarda validação do usuário sobre esta evidência RED.
