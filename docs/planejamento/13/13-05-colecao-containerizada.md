# 13-05 — Coleção Containerizada

A coleção em `http-rest-client/containerizado/` contém smoke test, cenários UC01, fronteira de catálogo e `run-checks.sh`. API e banco são serviços Compose `api` e `postgres`, com porta HTTP publicada 3000 por padrão.

`01-scheduling-uc01.http` usa `# @name` e lê `schedulingId` da resposta como exemplo do encadeamento REST Client. O controller atual não oferece leitura por ID; por isso, a consulta SQL do README deve usar o identificador copiado da resposta real. O arquivo de fronteira cobre o caso 404 do catálogo, não cria endpoint inexistente.

O Compose estava sem serviços quando consultado. O `.env` não contém os valores de desenvolvimento necessários para o serviço `api`; não foi iniciado para evitar uma tentativa de conexão com configuração incompleta. A coleção está criada, mas a execução real permanece pendente.
