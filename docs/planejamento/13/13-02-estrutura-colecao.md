# 13-02 — Estrutura da Coleção

```text
http-rest-client/
├── tests/hello-world.http
├── scheduling/
│   ├── scheduling-controller.http
│   └── test-scenarios.http
└── containerizado/
    ├── README.md
    ├── 00-smoke.http
    ├── 01-scheduling-uc01.http
    ├── 02-scheduling-fronteira.http
    └── run-checks.sh
```

`tests/hello-world.http` e `00-smoke.http` verificam a raiz e uma rota inexistente. A pasta `scheduling/` contém criação e cenários de validação. A coleção containerizada representa o mesmo contrato na porta publicada e inclui instruções de operação. Não existe endpoint adicional de consulta ou confirmação no Controller atual; não foram criadas requisições para eles.

Todos os arquivos `.http` definem `@baseUrl` como `http://localhost:3000`, separam requisições com `###`, anotam o status esperado e incluem `Content-Type: application/json` quando há corpo. `{{$guid}}` gera IDs para chamadas que criam novos dados; apenas o ID do serviço de demonstração vem do catálogo do código. Nenhum segredo foi incluído. Os `.http` são manuais e não fazem asserção.
