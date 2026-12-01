# ADR-001 — Adiar autenticação real no UC06

- **Status:** Proposta
- **Data:** 2026-12-01
- **Caso de uso:** UC06 — Autenticar usuário

## Contexto

O domínio do Conecta Pro Services prevê um contexto de Identidade e Usuários, mas o backend consultado disponibiliza `GET /` e `POST /schedulings`; não foi localizado endpoint ou contrato de autenticação. O prompt do frontend delimita esta primeira entrega como interface e exclui login real, credenciais, token e proteção de rotas.

## Decisão proposta

Limitar esta entrega à interface do formulário de login. Não enviar credenciais, não persistir valores, não criar sessão/token e não proteger rotas até existir um contrato de autenticação aprovado no backend.

## Consequências

- A interface não poderá confirmar identidade nem distinguir Cliente de Prestador.
- Sucesso, falha de credenciais, expiração, recuperação e autorização permanecem pendentes.
- Uma futura integração exigirá especificação e decisão próprias, com contrato real do backend.
- Testes desta entrega poderão comprovar somente a apresentação e a ausência de envio/persistência observados.

## Alternativas consideradas

1. **Implementar autenticação real agora:** rejeitada nesta proposta por falta de endpoint e contrato verificáveis.
2. **Inventar endpoint, formato de token ou política de credenciais no frontend:** rejeitada por criar comportamento sem suporte no backend.

## Aprovação

Proposta ainda não aceita individualmente. A aceitação e a data devem ser preenchidas pela pessoa estudante; não marcar como aprovada sem essa validação.
