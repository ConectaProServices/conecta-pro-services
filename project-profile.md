# Perfil do projeto

## Identificação

- Sistema: Conecta Pro Services
- Repositório: `ConectaProServices/conecta-pro-services`
- Caso de uso deste trabalho: UC06 — Autenticar usuário
- Estado: base frontend criada e F01 implementada localmente; os limites e pendências estão indicados abaixo.

## Estado observado

- O repositório contém um backend NestJS com TypeScript, PostgreSQL e TypeORM.
- O backend define `GET /`, `POST /schedulings` e a porta padrão `3000` (sobrescrita por `PORT`).
- Não foi localizado módulo, endpoint ou contrato de autenticação no backend consultado.
- A documentação de domínio descreve Usuário com os papéis de Cliente e Prestador e prevê um contexto de Identidade e Usuários, mas não especifica o fluxo de autenticação.
- O frontend está em `conecta-pro-services-frontend/`, com código-fonte em `src/` e documentação própria em `docs/`.
- Stack escolhida para a base: React 19.3.1, Vite 8.4.0, TypeScript 7.0.2 e React Router DOM 7.18.7; Oxlint 1.96.0 é usado para análise estática. A infraestrutura de teste usa Vitest 5.1.2, React Testing Library 16.3.3 e jsdom 31.0.1.
- Requisitos de execução: Node.js `^20.19.0 || >=22.12.0` e pnpm `12.25.1` conforme `package.json`. O Node observado foi `v24.21.0`; o comando `pnpm --version` do sistema informou `12.8.1`, e a instalação do projeto informou que executou com pnpm `12.25.1`.
- F01 implementa localmente uma tela mínima com o título “Login” em `/login`, redirecionamento de `/` e idioma HTML `pt-BR`. CSS e ativos demonstrativos não utilizados do Vite ainda permanecem no projeto.
- `.env.example` contém `VITE_API_BASE_URL=http://localhost:3000`; `.env` local está ignorado pelo Git. Essa variável é pública e não deve conter segredos.
- Não há `method/`, `METODO/`, perfil de stack ou modelo/validador canônico de estado no workspace. Por isso, não foi possível copiar o método nem executar seus validadores.

## Fontes consultadas

- `conecta-pro-services-backend/package.json`
- `conecta-pro-services-backend/src/main.ts`
- `conecta-pro-services-backend/src/app.controller.ts`
- `conecta-pro-services-backend/src/modules/scheduling/controllers/scheduling.controller.ts`
- `docs/visao-geral.md`
- `docs/planejamento/01/`
- `docs/tmp_desenv_corporativo/Desenvolvimento-Sistema-Corporativo-main/`
- `conecta-pro-services-frontend/package.json`
- `conecta-pro-services-frontend/README.md`
- `conecta-pro-services-frontend/docs/prompts/uc-autenticar.md`
- `conecta-pro-services-frontend/docs/uc/uc06/relatorios/B.md`

O README da raiz ainda descreve uma fase anterior, em que API, banco e contêineres não estariam configurados. Essa descrição diverge do estado observado no backend e não foi usada como fonte do estado atual.

## Limites

- A existência de contexto de Identidade no domínio não demonstra que cadastro ou autenticação estejam implementados.
- Não foram definidos provedor de identidade, credenciais, endpoint, formato de resposta, sessão, token, perfis de acesso ou recuperação de senha.
- A identidade visual e o fluxo de autenticação ainda estão pendentes; F01 não inclui formulário nem login real.
- A suíte Vitest inclui verificações da base e de F01. F02 (formulário sem autenticação real) ainda não foi implementada.
