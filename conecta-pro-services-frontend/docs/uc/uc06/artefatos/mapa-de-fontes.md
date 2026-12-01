# Mapa de fontes e busca — UC06

- **Data da consulta:** 2026-12-01
- **Commit-base observado:** `7d08b703fdb9f6902efe252d3c9216d8bd437d12`
- **Branch observada:** `feature/25-uc06-autenticar-usuario`
- **Estado do diretório:** scaffold e documentação do frontend em andamento; `.env.example` foi adicionado ao index, sem commit.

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
| Issues | Antes de UC06, foram listadas as 13 issues existentes e a busca semântica por autenticação/login/JWT retornou zero resultados. | A pessoa estudante informou a issue #25; ela está aberta em Backlog. A busca sem resultados não prova ausência absoluta. |
| Labels e Projects | Encontrados os labels `enhancement`, `type:epic` e labels `uc01`–`uc05`; a página da organização mostrou zero projetos abertos e zero fechados. | Não foi criado label nem Project. |

## Descrição preliminar aprovada

Ator: Usuário nos papéis Cliente ou Prestador. Fluxo desta entrega: abrir `/login` (ou acessar `/` e ser redirecionado), preencher e-mail e senha e enviar; a interface apenas apresenta o formulário, sem autenticar ou chamar a API. A rota `/login`, o redirecionamento de `/` e o título “Login” foram escolhidos para F01 após a pessoa pedir a recomendação. Restrições propostas: não enviar requisição e não guardar credenciais/token nem proteger rotas. A resposta a credenciais inválidas permanece pendente porque não existe contrato no backend.

## Proposta para GitHub

- Issue principal informada pela pessoa estudante: [#25 — UC06 Autenticação](https://github.com/ConectaProServices/conecta-pro-services/issues/25). O título difere do título local “Autenticar usuário”.
- Labels existentes sugeridos: `enhancement` e `type:epic`. Não existe label `uc06`.
- A página pública da #25 não apresenta descrição nem labels. A pessoa estudante autorizou incluir a descrição aprovada, mas a edição não foi concluída: a tentativa pela interface não abriu o controle de edição e os conectores disponíveis permitem leitura/criação, não atualização do corpo de uma issue existente.
- A branch `feature/25-uc06-autenticar-usuario` foi criada a partir de `main` e publicada no remoto. O número da issue consta no nome; contudo, a página da issue ainda informa “No branches or pull requests”, então o vínculo no painel Development não está confirmado.
- Não foi criado Project ou sub-issue. As alterações locais atuais ainda não foram commitadas nem publicadas em um Pull Request (PR — proposta de mudança).

## Evidências e pendências

- Validadores `check-state.sh` e `check-links.mjs`: indisponíveis, pois `method/` e seus scripts não existem no workspace.
- Instalação congelada com verificação estrita de pares, dependências, lint, build, servidor HTTP e configuração Git: executados e registrados em `docs/uc/uc06/relatorios/B.md`.
- Testes e fatias do UC06: ainda não implementados; a base mantém o conteúdo demonstrativo do Vite.
- A interface da issue #25 não foi atualizada; o vínculo da branch no painel Development também não está confirmado.
- Aceite individual da ADR-001: pendente.
