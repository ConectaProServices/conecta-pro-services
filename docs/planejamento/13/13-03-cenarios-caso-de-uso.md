# 13-03 — Cenários do Caso de Uso

Contrato derivado de `SchedulingController`, `RequestSchedulingDto`, `main.ts`, `Scheduling` e `DomainHttpExceptionFilter`.

| Cenário | Requisição | Esperado | Obtido | Conclusão |
|---|---|---:|---|---|
| Solicitação válida | `POST /schedulings`, payload válido e início futuro | 201 | Não executado: API indisponível | Pendente |
| `customerId` ausente | `POST /schedulings` sem campo | 400 (`@IsUUID`) | Não executado | Pendente |
| UUID malformado | `POST /schedulings` com UUID inválido | 400 (`@IsUUID`) | Não executado | Pendente |
| Data inválida | `POST /schedulings` com data não parseável | 400 (`ValidationPipe`, `@Type`, `@IsDate`) | Não executado | Pendente |
| Antecedência abaixo de 24h | `POST /schedulings` | 422 (`SchedulingTooSoonException`) | Não executado | Pendente |
| Serviço não cadastrado | `POST /schedulings` com UUID válido não presente no catálogo | 404 (`CatalogServiceNotFoundException`) | Não executado | Pendente |
| Propriedade extra | `POST /schedulings` com campo adicional | 201; resposta sem campo extra (`whitelist`) | Não executado | Pendente |

O catálogo em memória tem somente um serviço conhecido, `33333333-3333-4333-8333-333333333333`. A operação HTTP ainda não foi chamada, portanto não há status obtido a registrar.
