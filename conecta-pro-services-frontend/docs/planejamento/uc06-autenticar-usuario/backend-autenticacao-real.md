# UC06 — Planejamento da autenticação real no backend

- **Status:** F03 integrada à `main` pela PR #33; F04 integrada à `main` pela PR #34; F05 GREEN concluída localmente, publicação pendente de autorização
- **Data:** 2026-12-01
- **Base:** [ADR-002](../../adr/ADR-002-contrato-autenticacao-real-uc06.md) e [ADR-003](../../adr/ADR-003-cadastro-local-uc06.md)
- **Limite:** as migrations da F03 e F04 foram aplicadas somente a bancos PostgreSQL temporários de testes, nunca ao banco de desenvolvimento.

## Escopo aprovado

- Cadastro local por e-mail e senha; estes são os únicos campos obrigatórios documentados.
- Senha com mínimo de oito caracteres, armazenada com Argon2id.
- Conta ativa após cadastro, com papel inicial Cliente. O modelo deve permitir Cliente e Prestador sem duplicar a identidade; o fluxo que concede Prestador fica fora desta entrega.
- Cadastro não inicia sessão.
- Login cria sessão controlada pelo backend, persistida no PostgreSQL, válida por oito horas sem renovação automática.
- Cookie de sessão `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=28800` e `Secure` em HTTPS.
- Leitura da sessão atual e logout com revogação imediata.
- Migrações podem ser criadas como arquivos; aplicá-las ou escrever no banco de desenvolvimento exige autorização separada.

## Requisitos e critérios propostos

| ID | Comportamento verificável | Teste proposto |
|---|---|---|
| RF04 / CA06 | Dados válidos criam conta ativa com UUID, papel Cliente e senha não armazenada em texto puro. | `should register an active Client account with valid credentials (CA06)` |
| RF05 / CA07 | E-mail inválido ou senha com menos de oito caracteres é rejeitado sem persistir conta. | `should reject invalid registration data without persisting an account (CA07)` |
| RF06 / CA08 | E-mail já cadastrado não cria uma segunda conta. | `should reject registration with an existing email (CA08)` |
| RF07 / CA09 | Credenciais válidas de conta ativa criam sessão no servidor por oito horas e retornam cookie seguro conforme ambiente. | `should create an eight-hour server session for valid credentials (CA09)` |
| RF08 / CA10 | Credenciais inválidas ou conta não ativa não autenticam e retornam resposta genérica. | `should reject invalid or inactive credentials generically (CA10)` |
| RF09 / CA11 | `GET /auth/me` devolve somente o perfil público da sessão válida e rejeita sessão ausente, expirada ou revogada. | `should return the public profile only for a valid session (CA11)` |
| RF10 / CA12 | `POST /auth/logout` revoga a sessão, expira o cookie e torna a sessão inválida; repetir logout é seguro. | `should revoke the session and clear the cookie on logout (CA12)` |
| RN01 | Requisições que alteram estado validam a origem permitida para reduzir CSRF. | Testes de controller para origem permitida e recusada. |

O contrato proposto para cadastro é `201` na criação e `409` para e-mail já cadastrado, conforme a ADR-003. Como limite defensivo de implementação, propõe-se e-mail de até 254 caracteres e senha de até 128 caracteres; os identificadores acima são provisórios e não alteram a especificação existente da interface.

## Fatias propostas

| Fatia | Resultado observável | Dependências |
|---|---|---|
| F03 — Cadastro local end-to-end | `POST /auth/register` valida a entrada, cria e persiste uma conta ativa com papel Cliente e não inicia sessão. | Contrato aprovado; entidade, migration, repositório TypeORM e proteção de origem definida. |
| F04 — Login com sessão end-to-end | `POST /auth/login` valida credenciais e status da conta, persiste uma sessão backend de oito horas e emite o cookie aprovado. | F03 integrada; entidade, migration e repositório TypeORM de sessão. |
| F05 — Consultar e encerrar sessão end-to-end | `GET /auth/me` devolve o perfil público da sessão válida; `POST /auth/logout` revoga a sessão e expira o cookie. | F04 integrada. |

Por decisão posterior do usuário, as fatias incluem seus endpoints HTTP e adaptadores TypeORM necessários para entregar comportamento utilizável. Cada fatia continua com sua própria issue, branch e PR, sem empilhar PRs; a próxima só começa após a anterior ser integrada. A ordem é F03 (#30), F04 (#31) e F05 (#32). Não haverá implementação de frontend nesta sequência.

## Implementação end-to-end e validação

- Em cada fatia, escrever primeiro testes de comportamento na fronteira HTTP e de integração com PostgreSQL isolado; completar com testes unitários do caso de uso quando necessários. Falhas de importação, compilação ou configuração não contam como RED.
- F03 inclui DTO e validação da entrada, serviço de cadastro, hash por Argon2id, entidade/repositório TypeORM, migration e `POST /auth/register`. A conclusão exige resposta pública sem hash e prova de persistência no banco de teste.
- F04 inclui verificação de credenciais, rejeição genérica, entidade/repositório TypeORM de sessão, migration, `POST /auth/login` e atributos do cookie. F05 inclui `GET /auth/me`, revogação em `POST /auth/logout` e expiração do cookie.
- A validação PostgreSQL deve usar exclusivamente `TEST_DB_*`. O banco precisa terminar em `_test`, usar usuário diferente do banco de desenvolvimento e ter sua identidade confirmada antes de qualquer migration de teste. Não aplicar migrations nem escrever no banco de desenvolvimento.
- Executar `pnpm test`, `pnpm test:e2e`, `pnpm test:integration`, `pnpm lint` e `pnpm build` nas fases apropriadas; registrar resultados reais. Não alegar envio de e-mail: essa funcionalidade foi removida do escopo.
- Criar arquivos de migration faz parte das fatias que precisam de esquema; aplicá-los ao banco de desenvolvimento continua exigindo autorização expressa separada.
- A baseline anterior à implementação foi registrada em uma cópia limpa da `main`.

## Fora do escopo

- Interface de cadastro ou integração do frontend com a API.
- Confirmação de e-mail, SMTP, recuperação de senha e autenticação externa.
- Concessão do papel Prestador.
- Proteger `POST /schedulings` ou substituir o `customerId` recebido pelo identificador da sessão; isso requer decisão própria.
- Executar migrations em banco de desenvolvimento, enviar branch, abrir PR ou integrar sem autorização expressa.

## Pendências da fase

- Origem permitida: decisão aprovada pelo usuário para usar `FRONTEND_ORIGIN`; o valor de produção será fornecido fora do repositório. Os testes usarão uma origem explícita de teste.
- As subissues #30, #31 e #32 foram criadas manualmente pelo usuário e confirmadas como filhas da #25.
- `method/`, `METODO/`, `AGENTS.md`, templates e validadores canônicos não foram encontrados; gates que dependem deles ficam pendentes e serão registrados como tal.
- F03 (#30) concluiu RED→GREEN e foi integrada pela PR #33. As evidências estão em [F03-RED-final.md](../../uc/uc06/evidencias/B/F03-RED-final.md) e [F03-GREEN-final.md](../../uc/uc06/evidencias/B/F03-GREEN-final.md).
- F04 (#31) concluiu RED→GREEN em branch própria e foi integrada à `main` pela PR #34. As evidências estão em [F04-RED-final.md](../../uc/uc06/evidencias/B/F04-RED-final.md) e [F04-GREEN-final.md](../../uc/uc06/evidencias/B/F04-GREEN-final.md).
- F05 (#32) está na branch `feature/32-uc06-f05-consultar-logout-sessao`. Os sete testes HTTP/PostgreSQL RED falharam como esperado com `404` nas rotas ainda ausentes; depois da validação do usuário, a implementação GREEN passou nos testes unitários, integração, E2E, build e lint. As evidências estão em [F05-RED-final.md](../../uc/uc06/evidencias/B/F05-RED-final.md) e [F05-GREEN-final.md](../../uc/uc06/evidencias/B/F05-GREEN-final.md). Não houve commit, push ou PR.
- Não aplicar migrations ao banco de desenvolvimento sem nova autorização expressa.
