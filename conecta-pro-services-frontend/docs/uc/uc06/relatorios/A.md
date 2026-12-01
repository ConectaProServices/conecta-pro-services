# Relatório da fase A — UC06

- **Caso de uso:** UC06 — Autenticar usuário
- **Fase:** planejamento
- **Status do relatório:** proposta; aguarda validação da pessoa estudante.

## Cobertura proposta

| Item | Destino proposto | Prova planejada | Estado |
|---|---|---|---|
| RF01, CA01 — apresentar a tela inicial de login | F01 — tela inicial | Teste `renders the login entry screen at /login (CA01)` | Planejada; rota `/login` e título selecionados |
| RF03 — usar `/login` e redirecionar `/` | F01 — tela inicial | Teste `redirects / to /login (RF03)` | Planejada |
| RF02, CA02 — exibir e-mail, senha e envio | F02 — formulário | Teste `shows email and password fields and submit button (CA02)` | Planejada |
| R01, CA03 — não enviar requisição de autenticação | F02 — formulário sem autenticação | Teste `does not send an authentication request on submit (CA03)` | Planejada; meios observados pelo teste ainda serão definidos |
| R02, CA04 — não persistir credenciais nem criar sessão/token | ADR-001 e F02 | Teste `does not persist credentials or create a session on submit (CA04)` | Planejada; fronteira de armazenamento a definir |
| Autenticação real, token, sessão e proteção de rotas | ADR-001 e pergunta aberta | Contrato e endpoint do backend, inexistentes no estado consultado | Fora do recorte atual |
| Base do projeto | Base React/Vite/TypeScript e configuração da API | Lint, build, instalação congelada, servidor HTTP e Git | Executada; ver relatório B |
| Navegação após login e papéis Cliente/Prestador | Pergunta aberta | Requisito e contrato de identidade aprovados | Pendente |

## Fatias propostas

| Fatia | Resultado observável | Dependências |
|---|---|---|
| F01 — tela inicial | A aplicação apresenta o título “Login” em `/login`; `/` redireciona para `/login`. | — |
| F02 — formulário sem autenticação | A pessoa visualiza e preenche e-mail e senha; enviar não autentica nem transmite os valores. | F01 |

Os nomes das fatias e testes são propostas. A aplicação funcional do UC06 e sua suíte ainda não existem; a evidência da base está registrada no relatório B.

A issue principal informada pela pessoa estudante é #25 (`[UC06] Autenticação`). Ainda não há sub-issues por fatia.

## Definition of Ready (DoR — definição de prontidão)

| Verificação | Estado | Motivo |
|---|---|---|
| Escopo sem login real | Proposto | A descrição inicial foi aprovada; a ADR ainda depende de aceite individual. |
| Contrato de autenticação do backend | Não aplicável ao recorte; pendente para login real | Não foi localizado endpoint ou contrato. |
| Stack, comandos e gerenciador do frontend | Atendido para a base | React, Vite, TypeScript e pnpm definidos; evidências em B. |
| Rota, textos e identidade visual | Pendente | Não há material próprio de interface. |
| Modelo/validador de estado e método do projeto | Pendente | `method/`, `METODO/`, templates e scripts não existem no workspace consultado. |
| Casos de teste executados | Pendente para a próxima etapa | A base abre e compila; os testes e as fatias do UC06 ainda não foram implementados. |

## Evidências e limites

- O relatório B registra instalação congelada, dependências, lint, build, servidor HTTP e configuração Git da base.
- Nenhum teste do UC06 foi executado: as telas e a suíte ainda não foram implementadas.
- O código consultado confirma apenas os endpoints presentes; a busca textual sem resultados não prova ausência absoluta em todos os ambientes.
- Testes em navegador simulado não comprovariam aparência, recarga nativa, acessibilidade real ou compatibilidade entre navegadores.
- Revisão técnica independente e aprovação humana ainda não ocorreram.
