# Coleção HTTP containerizada — Conecta Pro Services

Verificações da API UC01 (`POST /schedulings`) na porta publicada pelo Docker Compose. O mesmo `BASE_URL` também pode apontar para uma API iniciada localmente.

## Pré-requisitos

Na raiz do backend, configure no `.env` as variáveis de desenvolvimento exigidas pelo `compose.yaml` (`DB_USERNAME`, `DB_PASSWORD` e `DB_NAME`) sem compartilhar seus valores. A API usa PostgreSQL no serviço `postgres`; as variáveis `TEST_DB_*` não substituem a configuração do banco de desenvolvimento.

```sh
docker compose up -d --build api
docker compose ps
```

Confirme `api` em execução e `postgres` saudável antes dos testes. Não inicie esta coleção com o banco de testes.

## Conteúdo

| Arquivo | Uso |
|---|---|
| `00-smoke.http` | Verifica raiz e rota inexistente. |
| `01-scheduling-uc01.http` | Contrato e validações da solicitação de agendamento; demonstra a resposta nomeada. |
| `02-scheduling-fronteira.http` | Serviço fora do catálogo retorna 404; não há endpoint de consulta/confirmação de agendamento. |
| `../scheduling/` | Requisições de desenvolvimento e cenários do UC01. |
| `run-checks.sh` | Verificações automatizadas e opcionais de durabilidade. |

## REST Client

Os arquivos `.http` exigem a extensão REST Client do VS Code e **não fazem asserções**. Os títulos indicam o status esperado, que deve ser comparado à resposta observada. `# @name` e `{{solicitarAgendamento.response.body.schedulingId}}` são recursos do REST Client para nomear uma requisição e reutilizar sua resposta.

## Verificação automatizada

Execute na raiz do backend, em Bash (Linux, macOS ou WSL):

```sh
./http-rest-client/containerizado/run-checks.sh
./http-rest-client/containerizado/run-checks.sh --durability
BASE_URL=http://localhost:3000 ./http-rest-client/containerizado/run-checks.sh
```

O script verifica estado dos serviços, smoke HTTP, migrations pendentes (somente leitura), validações HTTP, criação e propriedades de um agendamento e sua existência no banco. Com `--durability`, reinicia somente `api` e confere que o mesmo registro permanece. Código de saída `0` significa nenhuma falha contabilizada; `1` indica uma ou mais falhas. Cada execução cria no máximo dois registros, somente por `POST /schedulings`.

## O que o script grava

São feitas até duas solicitações válidas por execução: uma solicitação UC01 e outra para verificar o descarte de propriedade extra pelo `ValidationPipe` com `whitelist`. Os cenários inválidos não devem gravar. O script **não** remove volumes, não usa `docker compose down -v`, não reinicia o banco e não altera nem executa migrations.

## Consulta SQL manual e durabilidade

Após executar `01-scheduling-uc01.http`, copie o `schedulingId` da resposta. Use o mesmo ID antes e depois do reinício da API:

```sh
docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

No prompt do `psql`, consulte o banco de desenvolvimento:

```sql
SELECT "schedulingId", "customerId", "serviceId", "professionalId", "startsAt", "status"
FROM scheduling.schedulings
WHERE "schedulingId" = '<id retornado pela API>';
```

Registre o resultado, execute `docker compose restart api`, aguarde a API responder novamente e repita exatamente a consulta. O registro deve permanecer idêntico. Não inclua credenciais neste README.

## Fora desta pasta

Cenários que dependam de seed permanecem não verificados: não há seed de dados de domínio aplicável à coleção. Testes automatizados são outro nível de evidência e não são substituídos por `.http` ou `run-checks.sh`. Não execute suítes E2E contra o banco de desenvolvimento sem confirmar previamente o destino e o impacto.
