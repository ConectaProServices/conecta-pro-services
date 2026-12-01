# ADR-003 — Cadastro local de conta do UC06

- **Status:** Aprovada para implementação
- **Data:** 2026-12-01
- **Caso de uso:** UC06 — Autenticar usuário
- **Relacionado:** [ADR-002 — Contrato de autenticação real](./ADR-002-contrato-autenticacao-real-uc06.md)

## Contexto

Após aprovar o contrato de login da ADR-002, o usuário ampliou o escopo para incluir uma tabela de usuários e um endpoint de cadastro. A confirmação de e-mail foi considerada, mas removida do escopo porque não haverá envio real nesta entrega. O backend ainda não tem entidade de usuário. Esta ADR registra a ampliação aprovada; não há implementação nesta etapa.

## Decisões confirmadas pelo usuário

- Incluir o endpoint de cadastro e a tabela de usuários nesta entrega.
- Atribuir o papel Cliente por padrão; concessão do papel Prestador fica para outro fluxo.
- Não iniciar sessão automaticamente após o cadastro; a pessoa fará login separadamente.
- Não exigir confirmação de e-mail no escopo atual; não configurar SMTP nem enviar mensagens.
- Exigir senha com no mínimo oito caracteres.
- Exigir somente e-mail e senha no cadastro; a documentação consultada não define telefone, endereço ou outros campos como obrigatórios.

## Contrato aprovado

| Operação | Sucesso | Falhas principais | Comportamento |
|---|---|---|---|
| `POST /auth/register` | `201` com perfil público | `400` para dados inválidos; `409` para e-mail já cadastrado | Cria conta ativa, sem iniciar sessão. |
| `POST /auth/login` | Conforme ADR-002 | `401` genérico para credenciais inválidas | Autentica contas cadastradas e ativas. |

O cadastro recebe somente e-mail e senha como campos obrigatórios. A documentação cita telefone e endereço como dados que podem mudar, mas não os define como obrigatórios; portanto, não serão exigidos nem adicionados ao modelo sem nova decisão. O identificador do usuário será UUID, compatível com os identificadores já usados pelo backend. A conta começa ativa, com papel Cliente e status `ACTIVE`; o modelo comportará também `BLOCKED`, sem incluir neste UC o fluxo que altera esse status. O conjunto de papéis permitirá evolução para Cliente e Prestador sem duplicar a identidade. A resposta pública não inclui hash de senha nem dados internos da sessão.

### Dados e segurança

- Normalizar e-mail antes de aplicar unicidade.
- Armazenar senha com Argon2id, sem regras artificiais adicionais de composição.
- A senha mínima de oito caracteres é a decisão do usuário; os demais limites de entrada serão definidos na implementação sem aceitar valores ilimitados.
- A tabela e as alterações de esquema exigem migração. Criar o arquivo da migração não autoriza executá-la em nenhum banco.

## Consequências

- O escopo agora inclui identidade, cadastro e login, mas não inclui confirmação de e-mail, tela de cadastro, recuperação de senha nem concessão do papel Prestador.
- A validação poderá cobrir o endpoint e a persistência sem dependência de SMTP ou serviço externo.
- A política de limitação de tentativas de cadastro/login permanece pendente.

## Alternativas consideradas

1. **Cadastro em outro caso de uso:** decisão inicial, posteriormente alterada pelo usuário.
2. **Confirmar o e-mail nesta entrega:** considerada e depois removida pelo usuário porque não haverá envio real.
3. **Iniciar sessão ao cadastrar:** rejeitada pelo usuário; login será uma operação separada.

## Aprovação

Aprovada pelo usuário em 2026-12-01 para implementação do contrato revisado e criação dos arquivos de migração. Não autoriza executar migrações nem escrever no banco de desenvolvimento; isso exige autorização expressa separada.
