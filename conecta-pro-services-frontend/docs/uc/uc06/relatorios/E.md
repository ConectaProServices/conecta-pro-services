# Relatório TDD — F02, CA02, CA03 e CA04

- **Caso de uso:** UC06 — Autenticar usuário
- **Fatia:** F02 — formulário sem autenticação real
- **Critérios:** CA02 — campos identificáveis de e-mail e senha e botão de envio; CA03 — não enviar requisição de autenticação; CA04 — não persistir credenciais nem criar sessão/token
- **Issue:** #28, filha de #25
- **PR:** #29, aberta como rascunho
- **Branch:** `feature/28-uc06-f02-formulario-login`
- **Estado:** CA02 validado; CA03 e CA04 caracterizados e validados por mutação.

## Contrato de texto

Os textos adotados para este critério são `E-mail`, `Senha` e `Entrar`, confirmados pela pessoa usuária. O teste verifica os rótulos acessíveis, os tipos `email` e `password` e o tipo `submit` do botão.

## RED

O teste foi criado e executado antes da mudança de `LoginPage.tsx`.

Comando:

```powershell
pnpm test -- src/pages/LoginPage.test.tsx
```

**Código de saída:** `1`.

Saída relevante:

```text
Unable to find a label with the text of: E-mail
Test Files  1 failed | 3 passed (4)
Tests       1 failed | 4 passed (5)
```

O teste foi executado e falhou porque a tela existente continha apenas o título `Login`, sem os campos do critério. Não foi falha de importação, compilação ou configuração; portanto, é um RED válido.

Commit do teste:

```text
53966f1 Add UC06 CA02 RED test
```

## GREEN

Foi adicionada à tela a estrutura mínima para CA02:

- campo de e-mail com rótulo `E-mail` e tipo `email`;
- campo de senha com rótulo `Senha` e tipo `password`;
- botão `Entrar` com tipo `submit`;
- prevenção do envio nativo do formulário, para não transmitir valores enquanto não há autenticação.

Comando:

```powershell
pnpm test -- src/pages/LoginPage.test.tsx
```

**Código de saída:** `0`.

Resultado:

```text
Test Files  4 passed (4)
Tests       5 passed (5)
```

Commit de implementação:

```text
a203172 Implement UC06 CA02 login form
```

## Mutação e restauração

O tipo do campo de senha foi alterado temporariamente de `password` para `text`.

**Código de saída do teste mutado:** `1`.

Saída relevante:

```text
expected 'text' to be 'password'
Expected: "password"
Received: "text"
```

A mutação foi desfeita. Em seguida, `pnpm test` passou com 4 arquivos e 5 testes, e `git diff --exit-code -- conecta-pro-services-frontend/src` terminou com código `0` depois do commit da implementação.

## Base `main` após integração da F01

A PR #27 foi integrada em `main` no commit `64519456bff3c499e3b37ab033ccf157c556d22e`. Em um worktree isolado desse commit:

| Comando | Resultado |
|---|---|
| `pnpm test` | passou — 3 arquivos, 4 testes |
| `pnpm lint` | passou |
| `pnpm build` | passou; TypeScript e Vite concluídos |

Não foram encontrados workflow runs nem checks GitHub para essa integração; os resultados acima são validação local.

## CA03 — caracterização e mutação

O teste `does not send an authentication request on submit (CA03)` preenche os campos e envia o formulário. Ele observa chamadas a `fetch` e `XMLHttpRequest.send`, além de verificar que o formulário não declara `action` e o botão não declara `formaction`.

### Primeira execução

Comando:

```powershell
pnpm test -- src/pages/LoginPage.test.tsx
```

**Código de saída:** `0`.

Resultado:

```text
Test Files  4 passed (4)
Tests       6 passed (6)
```

O teste passou na primeira execução. Portanto, é uma caracterização do comportamento já presente, não um RED. Nenhuma implementação de produção foi necessária para fazê-lo passar.

### Mutação e restauração

Foi adicionada temporariamente uma chamada a `fetch('/api/authentication')` no envio do formulário.

**Código de saída do teste mutado:** `1`.

Saída relevante:

```text
expected "vi.fn()" to not be called at all, but actually been called 1 times
Array [
  "/api/authentication",
]
Test Files  1 failed | 3 passed (4)
Tests       1 failed | 5 passed (6)
```

A falha ocorreu na asserção de CA03 contra uma chamada observada a `fetch`, confirmando que o teste detecta essa regressão. A mutação foi removida: `git diff --exit-code -- conecta-pro-services-frontend/src/pages/LoginPage.tsx` terminou com código `0`.

Após a restauração, `pnpm test` passou com 4 arquivos e 6 testes. `pnpm exec oxlint src/pages/LoginPage.test.tsx` e `git diff --check` também passaram.

## CA04 — caracterização e mutação

O teste `does not persist credentials or create a session/token on submit (CA04)` preenche os campos e envia o formulário. Ele observa chamadas a `Storage.setItem`, compara o conteúdo de `localStorage` e `sessionStorage` antes/depois e verifica se `document.cookie` mudou.

### Primeira execução

Comando:

```powershell
pnpm test -- src/pages/LoginPage.test.tsx
```

**Código de saída:** `0`.

Resultado:

```text
Test Files  4 passed (4)
Tests       7 passed (7)
```

O teste passou na primeira execução. Portanto, é uma caracterização do comportamento existente, não um RED. Nenhuma implementação de produção foi necessária para fazê-lo passar.

### Mutação e restauração

Foi adicionada temporariamente uma gravação `localStorage.setItem('session-token', 'example-token')` no envio do formulário.

**Código de saída do teste mutado:** `1`.

Saída relevante:

```text
expected "setItem" to not be called at all, but actually been called 1 times
Array [
  "session-token",
  "example-token",
]
Test Files  1 failed | 3 passed (4)
Tests       1 failed | 6 passed (7)
```

A falha ocorreu na asserção de CA04 ao observar a gravação do token. A mutação foi removida: `git diff --exit-code -- conecta-pro-services-frontend/src/pages/LoginPage.tsx` terminou com código `0`.

Após a restauração, `pnpm test` passou com 4 arquivos e 7 testes. `pnpm exec oxlint src/pages/LoginPage.test.tsx` e `git diff --check` também passaram.

## Verificações

| Comando | Resultado |
|---|---|
| `pnpm test` após restaurar a mutação de CA04 | passou — 4 arquivos, 7 testes |
| `pnpm exec oxlint src/pages/LoginPage.test.tsx` | passou |
| `pnpm lint` e `pnpm build` (validados durante CA02) | passaram; TypeScript e Vite concluídos no build |
| `git diff --check` | passou |

## Limites e próximos critérios

- CA03 observa `fetch`, `XMLHttpRequest.send` e atributos explícitos de envio do formulário; outros mecanismos de comunicação não são cobertos.
- CA04 observa `Storage.setItem`, mudanças em `localStorage`/`sessionStorage` e `document.cookie`; um estado de sessão puramente em memória não é detectável por esse teste.
- A suíte não avalia aparência, responsividade, navegação real ou acessibilidade em navegador real; essas verificações continuam fora deste ciclo.
- Não há autenticação, integração com API ou persistência de credenciais.
- Os materiais `method/` e de apoio do curso citados nos prompts não foram localizados neste workspace; este registro segue o guia TDD disponível em `docs/prompts/uc-autenticar-testes-e-tdd.md`.
