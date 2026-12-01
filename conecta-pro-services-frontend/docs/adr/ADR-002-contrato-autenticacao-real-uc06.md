# ADR-002 — Contrato de autenticação real do UC06

- **Status:** Aprovada para implementação
- **Data:** 2026-12-01
- **Caso de uso:** UC06 — Autenticar usuário

## Contexto

O backend atualmente não possui módulo ou endpoint de autenticação. A ADR-001 delimitou a primeira entrega do frontend à interface; esta proposta define o contrato necessário para avançar com autenticação real, sem implementar código ou aplicar migrações nesta etapa.

## Decisões confirmadas pelo usuário

- Autenticação local por e-mail e senha.
- Inicialmente, cadastro de contas pertenceria a outro caso de uso. Depois, o usuário decidiu incluí-lo nesta entrega; a ampliação está proposta na [ADR-003](./ADR-003-cadastro-local-uc06.md) e ainda não foi aprovada como contrato.
- Sessão controlada pelo backend e identificada no navegador por cookie.
- Validade de oito horas, sem renovação automática; logout revoga a sessão imediatamente.
- Armazenamento de sessões no PostgreSQL já usado pelo backend. Será necessária uma migração, cuja aplicação no banco requer autorização expressa separada.

## Contrato proposto para aprovação

| Operação | Sucesso | Falhas principais | Comportamento |
|---|---|---|---|
| `POST /auth/login` | `200` com perfil público do usuário e cookie de sessão | `400` para corpo inválido; `401` com mensagem genérica para credenciais inválidas | Valida credenciais locais e cria uma sessão de oito horas. |
| `GET /auth/me` | `200` com perfil público do usuário | `401` para sessão ausente, expirada ou revogada | Permite ao frontend recuperar a identidade da sessão atual após carregar ou atualizar a página. |
| `POST /auth/logout` | `204` | — | Revoga a sessão no servidor e expira o cookie; deve ser idempotente quando a sessão já não existe. |

O perfil público deve expor apenas os campos necessários ao frontend, inicialmente identificador, e-mail e papel(is) do usuário. Não deve expor hash de senha nem dados internos da sessão.

### Sessão e cookie

- Identificador de sessão opaco e imprevisível; o estado da sessão fica no servidor, não em `localStorage`.
- Cookie `HttpOnly`, `SameSite=Lax`, `Path=/` e `Max-Age=28800`; atributo `Secure` em ambientes HTTPS.
- Sessões persistidas no PostgreSQL, com validade absoluta de oito horas e revogação no logout.
- Credenciais inválidas devem produzir resposta genérica, sem revelar se o e-mail está cadastrado.

### Proteções propostas

- Armazenar senhas usando Argon2id; nunca salvar ou registrar senha em texto puro.
- Validar a origem das requisições que alteram estado para reduzir risco de CSRF, além dos atributos do cookie.
- Cadastro e confirmação de e-mail são detalhados separadamente na ADR-003. Recuperação de senha e autorização por papel continuam fora do contrato.
- A proteção de `POST /schedulings` e a origem do identificador do cliente ficam fora desta proposta e precisam de decisão própria antes de alterar esse endpoint.

## Consequências

- O contrato requer um módulo de identidade e uma tabela de sessões; não há atualmente estrutura de autenticação no backend.
- A integração do frontend dependerá do envio de cookies com credenciais e da configuração CORS compatível com a origem real do frontend.
- Aprovar este contrato permitirá iniciar a implementação e criar os arquivos de migração. **Não** autoriza executar migrações nem escrever no banco de desenvolvimento; isso exigirá autorização expressa separada.
- A ADR-001 continua válida como registro do escopo da entrega inicial do frontend; esta proposta não a marca como aprovada ou implementada.

## Alternativas consideradas

1. **Sessão em memória:** rejeitada para uso duradouro porque perde sessões ao reiniciar e não compartilha estado entre instâncias.
2. **JWT persistido no navegador:** rejeitada nesta proposta por não atender à decisão de sessão controlada pelo backend.
3. **Cadastro dentro do UC06:** inicialmente rejeitada, depois incluída e aprovada na ADR-003.

## Aprovação

Aprovada pelo usuário em 2026-12-01 para implementar login, criar seus arquivos de migração e, posteriormente, incluir o cadastro conforme a ADR-003 aprovada. A aprovação não autoriza executar migrações nem escrever no banco de desenvolvimento; isso exige autorização expressa separada.
