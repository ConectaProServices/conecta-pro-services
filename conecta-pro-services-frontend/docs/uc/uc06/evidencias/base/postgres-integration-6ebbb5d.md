# Evidência — baseline de integração PostgreSQL

- **Registro UTC:** 2026-12-01T21:40:57Z
- **Fase:** base do projeto
- **Branch/base:** `feature/30-uc06-f03-cadastro-local-usuario`, commit `6ebbb5d1eec1ac4a28113f6a372b6a9cc65d5c5e`
- **Ambiente:** Windows; Node.js `v24.21.0`; pnpm `12.8.1`; imagem local `postgres:17`

## Execuções

| Comando/ação | Código de saída | Resultado |
|---|---:|---|
| `pnpm test:integration` com a configuração `TEST_DB_*` do `.env` | 1 | Falha de infraestrutura: conexão recusada em `localhost:5435`; 6 testes foram ignorados. Não havia PostgreSQL escutando nessa porta. |
| `pnpm test:integration` contra PostgreSQL temporário e isolado | 0 | 1 arquivo e 6 testes aprovados. As migrations existentes foram aplicadas somente no banco temporário após a validação de identidade do helper. |
| Inicialização e encerramento do PostgreSQL temporário | 0 | Container iniciado no endereço local `127.0.0.1:5436`, com credenciais aleatórias em runtime, sem volume persistente; encerramento retornou código 0 e a consulta posterior não encontrou container `uc06-test-*`. |

O banco temporário, o usuário e a senha foram gerados para esta execução; nenhum valor foi registrado. As variáveis foram passadas somente ao processo de teste. A saída foi resumida sem cores nem caminhos específicos da máquina.

## Leitura e limites

- A suíte de integração existente tem baseline verde quando recebe um PostgreSQL isolado.
- A configuração local em `TEST_DB_*` aponta para uma porta sem serviço ativo. O container Compose do projeto é de desenvolvimento e não foi iniciado.
- Esta execução não prova comportamento de autenticação; serve somente como baseline do executor de integração e do isolamento do banco.
