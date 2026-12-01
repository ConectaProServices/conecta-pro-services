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

O conteúdo demonstrativo gerado pelo Vite permanece intencionalmente até a validação do material inicial; ele não representa uma tela do UC06.
