# Conecta Pro Services — Frontend

Base da interface web com React, TypeScript e Vite.

## Requisitos

- Node.js 24
- pnpm 12

## Comandos

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm lint
pnpm build
```

O endereço da API de desenvolvimento é configurado por `VITE_API_BASE_URL` em `.env`. Use `.env.example` como referência; essa variável é pública no bundle do navegador e não pode conter segredos. A interface atual ainda não consome a API nem realiza autenticação.

F01 apresenta o título “Login” em `/login` e redireciona `/` para essa rota. O formulário e a autenticação não fazem parte desta fatia. CSS e ativos demonstrativos não utilizados do template Vite ainda permanecem no projeto.
