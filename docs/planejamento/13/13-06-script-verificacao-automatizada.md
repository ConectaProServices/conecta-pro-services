# 13-06 — Script de Verificação Automatizada

`http-rest-client/containerizado/run-checks.sh` implementa checks dos estados Compose, smoke HTTP, listagem de migrations, validações 400, serviço ausente 404, criação 201, descarte da propriedade extra, persistência SQL e durabilidade opcional após reiniciar somente `api`. Não contém `set -e`; acumula resultados e termina com código diferente de zero se houver falhas contabilizadas. No máximo duas solicitações válidas por execução.

| Verificação | Evidência nesta execução |
|---|---|
| `bash -n` | Passou (código 0) |
| ShellCheck | Não instalado/disponível |
| Script normal com serviços ativos | `Resultado: 8 ok, 4 falha(s)`; código 1. Oito cenários HTTP passaram; Compose, migrations e SQL ficaram indisponíveis no Bash/WSL, que não possui integração Docker |
| `--durability` no Bash/WSL | `Resultado: 8 ok, 5 falha(s)`; código 1. O restart não pôde ser executado pelo Bash sem Docker |
| Prova negativa com `BASE_URL=http://localhost:9` | `Resultado: 0 ok, 12 falha(s)`; código 1 |

As falhas de Compose, migrations e SQL no Bash refletem a integração do ambiente Windows: o Docker Desktop está ativo, mas o Bash usado pelo terminal não encontra o executável `docker`. As verificações HTTP realizadas pelo script passaram, inclusive `POST /schedulings` com `201`, validação `400`, propriedade extra descartada e serviço ausente `404`. A prova com `BASE_URL=http://localhost:9` confirmou código de saída 1 e 12 falhas. ShellCheck não foi executado porque não está instalado.

O comando de migrations do script é `pnpm migration:show:prod`, que lista o estado sem aplicar alterações. O script não executa migrations, não acessa banco de teste, não reinicia banco, não remove volumes e só grava por `POST /schedulings`. A permissão executável precisa ser confirmada no ambiente Git/Bash antes do commit.
