# Relatório da fase B — UC06

- **Caso de uso:** UC06 — Autenticar usuário
- **Fase:** base do projeto
- **Execução:** 2026-12-01, a partir de `2026-12-01T17:37:42Z`
- **Commit-base:** `7d08b703fdb9f6902efe252d3c9216d8bd437d12`
- **Branch:** `feature/25-uc06-autenticar-usuario`
- **Status:** verificações da base aprovadas e validadas pela pessoa estudante; etapa 3 iniciada após a aprovação.

## Ambiente e ferramentas

| Item | Resultado observado |
|---|---|
| Node.js | `v24.21.0` |
| pnpm no sistema (`pnpm --version`) | `12.8.1` |
| pnpm usado no projeto | `12.25.1`, conforme a saída da instalação; `packageManager` fixa essa versão |
| React / React DOM | `19.3.1` |
| Vite | `8.4.0` |
| TypeScript | `7.0.2` |
| Oxlint | `1.96.0` |
| API local | `http://localhost:3000`, conforme backend e `.env.example` |

O Node instalado atende ao requisito `^20.19.0 || >=22.12.0` do frontend. O pnpm global e o usado pelo projeto diferem; as saídas abaixo registram ambos.

## Evidências

### Instalação e dependências entre pares

Comando, executado em `conecta-pro-services-frontend/`:

```powershell
pnpm install --frozen-lockfile --strict-peer-dependencies
```

**Código de saída:** `0`

Saída:

```text
✓ Lockfile passes supply-chain policies
· Lockfile is up to date, resolution step is skipped

Done in 67ms using pnpm v12.25.1
```

A instalação congelada usou o lockfile existente. A verificação estrita terminou sem erro ou aviso de incompatibilidade entre pares.

O comando `pnpm list --depth 0` terminou com código `0` e listou:

```text
dependencies:
├── react@19.3.1
└── react-dom@19.3.1

devDependencies:
├── @types/node@26.6.11
├── @types/react@19.3.3
├── @types/react-dom@19.3.0
├── @vitejs/plugin-react@6.3.0
├── oxlint@1.96.0
├── typescript@7.0.2
└── vite@8.4.0

9 packages
```

### Análise estática

Comando:

```powershell
pnpm lint
```

**Código de saída:** `0`

Saída:

```text
$ oxlint
```

### Build

Comando:

```powershell
pnpm build
```

**Código de saída:** `0`

Saída relevante:

```text
$ tsc -b && vite build
vite v8.4.0 building client environment for production...
✓ 20 modules transformed.
dist/index.html                   0.48 kB │ gzip:  0.31 kB
dist/assets/react-CHdo91hT.svg    4.12 kB │ gzip:  2.06 kB
dist/assets/vite-BF8QNONU.svg     8.70 kB │ gzip:  1.60 kB
dist/assets/hero-CLDdwZDr.png    13.05 kB
dist/assets/index-D64VDMd1.css    4.10 kB │ gzip:  1.47 kB
dist/assets/index-C1aSjDV5.js   221.92 kB │ gzip: 69.16 kB

✓ built in 260ms
```

### Servidor de desenvolvimento

Comando, executado em `conecta-pro-services-frontend/`:

```powershell
pnpm dev --host 127.0.0.1 --port 5173 --strictPort
```

O servidor iniciou sem erro:

```text
$ vite --host 127.0.0.1 --port 5173 --strictPort
VITE v8.4.0 ready in 507 ms
Local: http://127.0.0.1:5173/
```

Probe HTTP:

```text
GET http://127.0.0.1:5173/
HTTP 200
Content-Type: text/html
```

### Configuração local e Git

O comando `git check-ignore -v conecta-pro-services-frontend/.env` terminou com código `0`:

```text
conecta-pro-services-frontend/.gitignore:14:.env    conecta-pro-services-frontend/.env
```

O comando `git ls-files -- conecta-pro-services-frontend/.env.example` listou:

```text
conecta-pro-services-frontend/.env.example
```

O exemplo contém somente `VITE_API_BASE_URL=http://localhost:3000`, sem credenciais. No momento da evidência estava no index do Git e foi incluído depois no commit `364a980`. `.env` contém o mesmo endereço de desenvolvimento e permanece ignorado.

## Interpretação e limites

- Instalação, pares de dependências, lint, build e resposta HTTP da base foram verificados.
- O HTTP 200 comprova que o servidor Vite entrega o documento HTML; não comprova uma tela do UC06 nem comportamento de autenticação.
- No momento desta fase, o template demonstrativo foi mantido; F01 foi iniciada posteriormente após validação.
- A preparação da suíte e F01 são registradas em `docs/uc/uc06/relatorios/C.md` e `D.md`.
- `state.yaml` continua marcado como provisório porque o workspace não contém `method/`, `METODO/`, o modelo nem os validadores canônicos; não havia fonte para copiar nem script de método para executar. A edição do corpo da issue #25 também não foi concluída.
