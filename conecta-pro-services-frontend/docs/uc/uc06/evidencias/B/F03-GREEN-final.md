# Evidência — F03, GREEN end-to-end

- **Registro UTC:** 2026-12-01T23:28:08Z
- **Fase:** B — F03 cadastro local end-to-end, GREEN
- **Issue:** #30
- **Branch local:** `feature/30-uc06-f03-cadastro-local-usuario`
- **Commit-base:** `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`

## Implementação entregue

- `POST /auth/register` valida e normaliza e-mail, exige senha de 8 a 128 caracteres, cria conta `CLIENT`/`ACTIVE` com UUID e persiste somente o hash Argon2id.
- O contrato público retorna apenas `userId`, e-mail e papel; não inicia sessão.
- E-mail duplicado retorna `409`; corpo inválido retorna `400`; origem diferente da `FRONTEND_ORIGIN` retorna `403`.
- CORS permite somente a origem configurada e credenciais. O backend falha explicitamente ao iniciar se `FRONTEND_ORIGIN` estiver ausente ou não for uma origem exata.
- A migration `1793080000000-CreateIdentityUsers` cria o schema `identity` e a tabela de usuários.

## Validação executada

| Comando/escopo | Resultado |
|---|---|
| `pnpm test` | 7 arquivos, 27 testes aprovados |
| `pnpm test:integration` | 2 arquivos, 10 testes aprovados |
| E2E de `test/app.e2e-spec.ts` | 1 teste aprovado |
| E2E de `test/scheduling/request-scheduling.e2e-spec.ts` | 6 testes aprovados |
| `pnpm build` | Aprovado |
| `pnpm lint` | Código 0; permanece somente o aviso preexistente de `any` em `scheduling.repository.interface.ts` |
| `git diff --check` | Aprovado; apenas aviso de conversão LF/CRLF no lockfile |

As migrations foram aplicadas somente ao PostgreSQL temporário, sem volume, na porta local 5436. A identidade do servidor foi verificada antes da aplicação. O container foi removido após os testes; nenhuma migration ou escrita foi feita no banco de desenvolvimento.

Não houve commit, push, PR ou alteração de issue. A integração da F03 na `main` ainda não ocorreu.
