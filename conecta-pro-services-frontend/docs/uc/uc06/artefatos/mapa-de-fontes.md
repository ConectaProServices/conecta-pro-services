# Mapa de fontes e busca — UC06

- **Data da consulta:** 2026-12-01
- **Commit-base observado:** `7d08b703fdb9f6902efe252d3c9216d8bd437d12`
- **Branch observada:** `feature/25-uc06-autenticar-usuario`
- **Estado do diretório:** base comprometida em `364a980`; REDs de F01 em `01238ac` e `054cd93`; GREEN de F01 em `a3afbc9`. Os commits locais ainda não foram publicados.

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
| Issues | Antes de UC06, foram listadas as 13 issues existentes e a busca semântica por autenticação/login/JWT retornou zero resultados. | A issue #25 está aberta em Backlog; a consulta atual confirma labels `enhancement`, `type:epic` e `uc06`, sem sub-issues. |
| Labels e Projects | Confirmados os labels `enhancement`, `type:epic`, `uc06` e os labels `uc01`–`uc05`. | Não foi criado label nem Project. |

## Descrição preliminar aprovada

Ator: Usuário nos papéis Cliente ou Prestador. Fluxo desta entrega: abrir `/login` (ou acessar `/` e ser redirecionado), preencher e-mail e senha e enviar; a interface apenas apresenta o formulário, sem autenticar ou chamar a API. A rota `/login`, o redirecionamento de `/`, o título “Login” e o idioma `pt-BR` foram escolhidos para F01 a partir das respostas da pessoa estudante. Restrições propostas: não enviar requisição e não guardar credenciais/token nem proteger rotas. A resposta a credenciais inválidas permanece pendente porque não existe contrato no backend.

## Proposta para GitHub

- Issue principal informada pela pessoa estudante: [#25 — UC06 Autenticação](https://github.com/ConectaProServices/conecta-pro-services/issues/25). O título difere do título local “Autenticar usuário”.
- A issue #25 possui labels `enhancement`, `type:epic` e `uc06`, mas continua sem descrição.
- A branch `feature/25-uc06-autenticar-usuario` foi publicada anteriormente, mas o ref remoto ainda aponta para o commit-base `7d08b70`; a issue não mostra vínculo de branch. Os commits locais mais recentes ainda não foram enviados.
- A pessoa estudante pediu criar uma sub-issue de F01 vinculada à #25. Isso não foi concluído: o conector de escrita GitHub pediu autenticação; a tentativa de interface selecionou outra guia do navegador e foi interrompida sem mutações. A issue #25 continua sem sub-issues.
- Não foi criado Project. A publicação em Pull Request (PR — proposta de mudança) está pendente até haver sub-issue e vínculo verificável.

## Evidências e pendências

- Validadores `check-state.sh` e `check-links.mjs`: indisponíveis, pois `method/` e seus scripts não existem no workspace.
- Instalação congelada com verificação estrita de pares, dependências, lint, build, servidor HTTP e configuração Git: executados e registrados em `docs/uc/uc06/relatorios/B.md`.
- Preparação do executor e teste de fumaça: `docs/uc/uc06/relatorios/C.md`.
- F01 implementada e verificada localmente: `docs/uc/uc06/relatorios/D.md`; F02 ainda não começou.
- A descrição da issue #25 não foi atualizada; sub-issue e vínculo da branch permanecem pendentes.
- Aceite individual da ADR-001: pendente.
