# 13-01 — Diagnóstico da Verificação HTTP

## Contexto

Projeto Conecta Pro Services, backend NestJS/TypeScript, UC01: `POST /schedulings`. O Material 12 indica `docs/planejamento/12/` como destino; este conjunto segue a sequência em `docs/planejamento/13/`.

## Estado observado

- Antes desta etapa havia apenas `http-rest-client/scheduling/test-scenarios.http`; faltavam README, coleção de smoke, estrutura containerizada e script.
- Contrato confirmado em código: `POST /schedulings`, `201`; DTO valida três UUIDs e data; `ValidationPipe` global usa `whitelist` e `transform`.
- Erros confirmados: DTO inválido `400`; menos de 24 horas `422`; serviço fora do catálogo `404`; RN05 está mapeada para `422` no código corrente, embora o Material 12 registre histórico de `500`.
- Catálogo demo contém `33333333-3333-4333-8333-333333333333`; não é um ID gerado de registro no banco.
- API escuta na porta 3000; Compose publica `${PORT:-3000}` e declara os serviços `api` e `postgres`.
- Na inspeção inicial, `docker compose ps` estava vazio e as portas locais 3000 e 5435 fechadas. O Docker Desktop foi iniciado e os serviços `api` e `postgres` passaram a ficar ativos na porta 3000 e na publicação 5435. As variáveis `DB_USERNAME`, `DB_PASSWORD` e `DB_NAME` não estão presentes em `.env`; os serviços já existentes mantêm o ambiente de execução observado.
- Branch observada no início: `main`. O worktree já continha arquivos não rastreados em `docs/prompts/`, mantidos sem alteração.

## Lacunas e plano executado

Criada coleção REST Client para endpoints existentes, smoke, cenários UC01, README operacional, script com checks e durabilidade opcional, além dos registros 13-02 a 13-08. Execuções que dependem de API/Compose estão pendentes até configurar um banco de desenvolvimento e iniciar os serviços.
