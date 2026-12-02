# Evidência — F04, GREEN end-to-end

- **Registro UTC:** 2026-12-02T00:05:15Z
- **Fase:** B — F04 login com sessão backend, GREEN
- **Issue:** #31
- **Branch local:** `feature/31-uc06-f04-login-sessao-backend`
- **Commit-base:** `edf0880` (merge da PR #33)

## Implementação entregue

- `POST /auth/login` normaliza o e-mail, verifica hash Argon2id e autentica somente contas `ACTIVE`.
- E-mail inexistente, senha incorreta e conta bloqueada recebem a mesma resposta `401` genérica e não criam sessão.
- Uma sessão usa token aleatório de 256 bits; somente o SHA-256 do token é persistido em `identity.sessions`.
- A expiração é fixa em oito horas desde a criação; não há renovação automática.
- O cookie `conectapro.sid` é `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=28800`; `Secure` segue o estado HTTPS da requisição.
- Origem não permitida retorna `403`; não cria sessão.
- A migration `1793090000000-CreateIdentitySessions` cria armazenamento de sessão vinculado ao usuário.

## Validação executada

| Comando/escopo | Resultado |
|---|---|
| `pnpm test` | 9 arquivos, 30 testes aprovados |
| `pnpm test:integration` | 3 arquivos, 15 testes aprovados |
| E2E de `test/app.e2e-spec.ts` | 1 teste aprovado |
| E2E de `test/scheduling/request-scheduling.e2e-spec.ts` | 6 testes aprovados |
| `pnpm build` | Aprovado |
| `pnpm lint` | Código 0; permanece somente o aviso preexistente de `any` em `scheduling.repository.interface.ts` |
| `git diff --check` | Aprovado |

As migrations foram aplicadas somente ao PostgreSQL temporário, sem volume, na porta local 5436. A identidade do servidor foi verificada antes da aplicação. O container foi removido após os testes; nenhuma migration ou escrita foi feita no banco de desenvolvimento.
