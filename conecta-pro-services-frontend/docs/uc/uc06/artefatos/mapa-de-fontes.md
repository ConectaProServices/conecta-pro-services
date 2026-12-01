# Mapa de fontes e busca — UC06

- **Data da consulta:** 2026-12-01
- **Commit-base observado:** `7d08b703fdb9f6902efe252d3c9216d8bd437d12`
- **Branch observada:** `feature/28-uc06-f02-formulario-login`
- **Estado do diretório:** F01 validada; o PR #27 está aberto como rascunho. F02: ciclo TDD de CA02 concluído, com commits `53966f1` e `a203172` publicados na branch própria. CA03 e CA04 ainda não foram trabalhados.

## Fontes

| Fonte | Resultado | Uso e limite |
|---|---|---|
| Material específico do frontend | Não há documento separado; a pessoa estudante indicou o backend e a documentação do próprio projeto como contexto. | O prompt `conecta-pro-services-frontend/docs/prompts/uc-autenticar.md` foi lido por completo e usado como processo/limite do trabalho. |
| `method/`, `METODO/`, `AGENTS.md`, playbooks, templates, scripts e perfis | Não encontrados na raiz nem em `conecta-pro-services-backend/`. | Não havia fonte para copiar o método nem foi possível executar os validadores de estado ou links. O arquivo `state.yaml` desta entrega é provisório e não validado. |
| UC de referência | UC01 — Solicitar Agendamento, em `docs/planejamento/01/` e documentos relacionados. | Usado como referência de organização, não como requisito de autenticação. |
| Apoio didático externo do CeliLac | Não usado como fonte específica do projeto, conforme orientação da pessoa estudante. | A pasta `C:\UTFPR\DSC\celilac-backend` não existe neste ambiente; materiais de curso externos não foram conferidos. |
| Perfil do projeto | `project-profile.md` registra a API, a stack atual e as lacunas observadas. | O frontend usa React, Vite e TypeScript; a base e suas evidências estão em `conecta-pro-services-frontend/docs/uc/uc06/relatorios/B.md`. |
| Documentação do domínio | `docs/visao-geral.md`, `docs/planejamento/01/` e `docs/tmp_desenv_corporativo/Desenvolvimento-Sistema-Corporativo-main/`. | Identidade e Usuário aparecem como contexto arquitetural; não há especificação de login. Há menções a autenticação/JWT como trabalho futuro. |
| Código do backend | `package.json`, `src/main.ts`, `src/app.controller.ts`, `src/app.module.ts` e `src/modules/scheduling/controllers/scheduling.controller.ts`. | A superfície HTTP observada é `GET /` e `POST /schedulings`; porta padrão `3000`, configurável por `PORT`. Não foi localizado módulo ou endpoint de auth. |
| Issues | Antes de UC06, foram listadas as 13 issues existentes e a busca semântica por autenticação/login/JWT retornou zero resultados. | A issue #25 está aberta em Backlog; as sub-issues #26 (F01) e #28 (F02) foram confirmadas como filhas de #25. |
| Labels e Projects | Confirmados os labels `enhancement`, `type:epic`, `uc06` e os labels `uc01`–`uc05`. | Não foi criado label nem Project. |

## Descrição preliminar aprovada

Ator: Usuário nos papéis Cliente ou Prestador. Fluxo desta entrega: abrir `/login` (ou acessar `/` e ser redirecionado), preencher e-mail e senha e enviar; a interface apenas apresenta o formulário, sem autenticar ou chamar a API. A rota `/login`, o redirecionamento de `/`, o título “Login” e o idioma `pt-BR` foram escolhidos para F01 a partir das respostas da pessoa estudante. Restrições propostas: não enviar requisição e não guardar credenciais/token nem proteger rotas. A resposta a credenciais inválidas permanece pendente porque não existe contrato no backend.

## Proposta para GitHub

- Issue principal informada pela pessoa estudante: [#25 — UC06 Autenticação](https://github.com/ConectaProServices/conecta-pro-services/issues/25). O título difere do título local “Autenticar usuário”.
- A issue #25 possui labels `enhancement`, `type:epic` e `uc06`, mas continua sem descrição.
- A sub-issue #26, `[SUB01] F01 — Navegação inicial para Login`, foi criada e sua relação pai-filho com #25 foi confirmada.
- A branch `feature/26-uc06-f01-autenticar-usuario` foi publicada até `e344230`; o PR #27 está aberto como rascunho para `main`. A branch antiga `feature/25-uc06-autenticar-usuario` foi preservada no commit-base `7d08b703fdb9f6902efe252d3c9216d8bd437d12`.
- A associação explícita da branch F01 à #26 na seção Development ainda não foi confirmada. O corpo da #26 também está desatualizado: informa que os commits ainda não foram publicados.
- A sub-issue #28, `[SUB02] F02`, foi criada e sua relação pai-filho com #25 foi confirmada. A issue ainda está sem descrição.
- A branch `feature/28-uc06-f02-formulario-login` foi publicada até `a203172`. A associação explícita dessa branch à #28 na seção Development não foi confirmada; ainda não foi criado PR para F02.
- Não foi criado Project.

## Evidências e pendências

- Validadores `check-state.sh` e `check-links.mjs`: indisponíveis, pois `method/` e seus scripts não existem no workspace.
- Instalação congelada com verificação estrita de pares, dependências, lint, build, servidor HTTP e configuração Git: executados e registrados em `docs/uc/uc06/relatorios/B.md`.
- Preparação do executor e teste de fumaça: `docs/uc/uc06/relatorios/C.md`.
- F01 implementada, validada e publicada: `docs/uc/uc06/relatorios/D.md`.
- O ciclo TDD de CA02 de F02 está registrado em `docs/uc/uc06/relatorios/E.md`; CA03 e CA04 permanecem pendentes.
- Permanecem pendentes as associações explícitas das branches às issues em Development e a atualização do corpo da #26 para refletir a publicação.
- A raiz do repositório contém um `package.json` não rastreado, preexistente e não incluído nos commits da branch.
- Aceite individual da ADR-001: pendente.
