# 13-08 — Versionamento e Checklist

## GitHub e fluxo

Branch observada antes das alterações: `main`. Os documentos do Material 12 citam Issue #15 (testes UC01), #14 (contratos de erro) e PR #22 (Material 11); esses dados são históricos e não foram revalidados nesta etapa. Não foi criada Issue, branch, PR, commit, alteração de status ou merge. A revisão humana está pendente. Antes de versionar, definir branch-base e rastreabilidade da tarefa Material 13.

## Checklist final

Classificação: **Confirmado**, **Pendente**, **Não foi possível verificar**, **Não aplicável**.

| Item | Estado |
|---|---|
| `tests/hello-world.http` e coleção UC01 criados | Confirmado |
| Cenários de apoio com endpoints adicionais | Não aplicável |
| README, smoke, UC01, fronteira e script containerizados criados | Confirmado |
| Script executado e Bash sintaxe verificada | Confirmado; execução HTTP obteve 8/12 checks aprovados no ambiente ativo e prova negativa retornou código 1 |
| Permissão 100755 confirmada no índice Git | Confirmado no índice da branch |
| `@baseUrl`, títulos com esperado e contrato real | Confirmado por inspeção |
| Encadeamento REST Client `# @name` | Confirmado por inspeção |
| IDs dependentes de seed | Não aplicável; não há seed de dados de domínio usado |
| Ausência de segredos nos novos arquivos | Confirmado por inspeção |
| Status HTTP obtidos | Confirmado: raiz 200, rota inexistente 404, criação 201, validações 400 e catálogo 404 |
| Script normal/durabilidade e prova de falha | Confirmado: script normal/durabilidade detectaram falha no Bash/WSL sem Docker; prova negativa retornou código 1 |
| Durabilidade real da API e do registro | Confirmado pelo Docker Desktop nativo: API voltou 200 e o mesmo registro permaneceu idêntico antes/depois do restart |
| Testes automatizados desta execução | Unitários 26/26, integração 6/6 e build aprovados |
| E2E executado | Não foi possível verificar; API/DB indisponíveis |
| `down -v`, remoção de volume, prune, restart do DB, migration alterada/executada | Confirmado que não foram executados |
| Banco de testes utilizado pela coleção | Confirmado que não foi utilizado |
| Issue, branch-base, diff para commit, PR e revisão humana | Pendente |

## Próximos passos

Configurar no `.env` somente o acesso de desenvolvimento pretendido; iniciar `api` e `postgres`; executar script normal, `--durability` e o teste de falha, anotando saídas/códigos; rodar testes permitidos; confirmar modo `100755`; revisar diff restrito a `http-rest-client/` e somente então preparar o fluxo GitHub.
