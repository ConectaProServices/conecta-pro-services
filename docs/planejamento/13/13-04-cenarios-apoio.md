# 13-04 — Cenários de Apoio

**Não aplicável a recursos adicionais:** o Controller disponibiliza a raiz (`GET /`) e a criação (`POST /schedulings`), sem rotas de consulta ou confirmação por identificador. O cenário de serviço ausente pertence à validação do UC01 e está em `test-scenarios.http`.

Não há seed de dados de domínio para executar cenários dependentes de registros existentes. `src/scripts/seed-test-scenarios.ts` é descrito pelo próprio código como preparador de E2E: insere um agendamento diretamente no banco configurado pelo `AppModule`; não foi executado porque as variáveis do banco de desenvolvimento não estão configuradas e o banco não estava ativo. Nenhum ID de seed foi inventado.
