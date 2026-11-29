# 13-07 — Matriz de Evidências HTTP

| Nível | Ferramenta | Executado? | Resultado obtido |
|---|---|---|---|
| Manual | REST Client (`.http`) | Não | Extensão não acionada; API indisponível |
| Manual | `curl -i` | Não | Porta 3000 fechada; sem resposta HTTP |
| Automatizado | `run-checks.sh` | Sim | 8 ok, 4 falhas; código 1. HTTP passou; Compose/migrations/SQL indisponíveis no Bash/WSL |
| Automatizado | `run-checks.sh --durability` | Sim | 8 ok, 5 falhas; código 1. Docker indisponível no Bash/WSL |
| Automatizado | Base URL inválida | Sim | 0 ok, 12 falhas; código 1 |
| Automatizado | Docker Desktop nativo + SQL | Sim | API retornou `200`; registro persistiu antes e depois do restart da API |
| Testes | `pnpm test` | Sim | 6 arquivos, 26 testes aprovados |
| Testes | `pnpm test:integration` | Sim | 1 arquivo, 6 testes aprovados |
| Testes | `pnpm test:e2e` | Não | Não executado; confirmar configuração e disponibilidade do banco antes |
| Build | `pnpm build` | Sim | Aprovado |

Os testes unitários, integração e E2E são evidências distintas das requisições HTTP executadas contra uma API. Nenhum resultado histórico do Material 12 é apresentado como execução atual. O helper E2E lido valida `TEST_DB_NAME` com sufixo `_test`, rejeita mesmo banco/usuário que desenvolvimento e compara a identidade conectada; a suíte E2E também configura `DB_*` com os valores TEST e remove os IDs que criou. A suíte não foi iniciada porque o PostgreSQL não estava ativo e o destino de teste não foi revalidado.
