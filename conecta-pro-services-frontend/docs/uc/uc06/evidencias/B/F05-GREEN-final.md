# Evidência — F05, GREEN end-to-end

- **Registro UTC:** 2026-12-02T00:36:15Z
- **Fase:** B — F05 consultar e encerrar sessão, GREEN
- **Issue:** #32
- **Branch local:** `feature/32-uc06-f05-consultar-logout-sessao`
- **Commit-base:** `b2b7bec` (merge da PR #34)
- **Ambiente:** Windows; Node.js `v24.21.0`; npm `11.19.0`; PostgreSQL temporário `17`

## Comportamento entregue

- `GET /auth/me` lê o cookie de sessão, consulta a sessão pelo hash do token, rejeita sessão ausente, expirada ou revogada e retorna somente `userId`, `email` e `role` de uma conta ativa.
- `POST /auth/logout` valida a origem permitida, revoga a sessão sem sobrescrever uma revogação anterior e expira o cookie `conectapro.sid` com os atributos correspondentes.
- Logout sem cookie válido continua seguro e idempotente.
- A sessão não é renovada por `GET /auth/me`. Não foi necessária nova migration.

## Validação

| Validação | Resultado |
|---|---:|
| Testes unitários focados de identidade | 11 passaram |
| `npm test` | 11 arquivos, 37 testes passaram |
| `npm run test:integration` — PostgreSQL temporário | 4 arquivos, 22 testes passaram |
| `npm run test:e2e` — PostgreSQL temporário | 2 arquivos, 7 testes passaram |
| `npm run build` | passou |
| `npm run lint` | passou; permanece um aviso preexistente em `scheduling.repository.interface.ts` |

O teste de integração F05 confirmou consulta de perfil, sessão ausente/expirada/revogada, revogação persistida, cookie expirado, idempotência e bloqueio de origem não permitida.

## Isolamento e publicação

- As suítes de integração e E2E usaram somente bancos e usuários PostgreSQL temporários, com identidade verificada antes das migrations. Os containers foram removidos ao final.
- Nenhum banco de desenvolvimento foi usado; não foi criada ou aplicada migration nesta fatia.
- As alterações permanecem locais na branch F05. Não houve commit, push ou criação de PR.
