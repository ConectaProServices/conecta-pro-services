# Relatório TDD — F02, CA02

- **Caso de uso:** UC06 — Autenticar usuário
- **Fatia:** F02 — formulário sem autenticação real
- **Critério:** CA02 — campos identificáveis de e-mail e senha e botão de envio
- **Issue:** #28, filha de #25
- **Branch:** `feature/28-uc06-f02-formulario-login`
- **Estado:** CA02 implementado e validado; CA03 e CA04 ainda não foram trabalhados.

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

## Verificações

| Comando | Resultado |
|---|---|
| `pnpm test` | passou — 4 arquivos, 5 testes |
| `pnpm lint` | passou |
| `pnpm build` | passou; TypeScript e Vite concluídos |
| `git diff --check` | passou |

## Limites e próximos critérios

- CA03 ainda precisa de teste próprio para provar que o envio não realiza requisição.
- CA04 ainda precisa de teste próprio para provar que credenciais não são persistidas e que não há sessão/token.
- A prevenção do envio nativo foi adicionada, mas ainda não tem uma asserção específica para CA03.
- A suíte não avalia aparência, responsividade, navegação real ou acessibilidade em navegador real; essas verificações continuam fora deste ciclo.
- Não há autenticação, integração com API ou persistência de credenciais.
