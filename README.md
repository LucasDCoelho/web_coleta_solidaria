# Coleta Solidária

Plataforma web que conecta moradores que querem descartar materiais recicláveis a catadores da região de Fortaleza. O morador agenda a coleta, o catador aceita e conclui registrando o peso por material, e o sistema calcula pontos, impacto ambiental e ranking.

Trabalho final da disciplina T242 (Desenvolvimento de Plataformas Web, UNIFOR).

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 16 (React 19), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | NestJS 12, TypeScript, API REST com JSON |
| Banco de dados | MySQL 8 (Docker) com Prisma ORM (migrations e seed) |
| Autenticação | JWT (`Authorization: Bearer <token>`) e senhas com bcrypt |
| IA | Google Gemini, chamado somente pelo backend |

## Estrutura

```
frontend/   telas (Next.js), roda em http://localhost:3000
backend/    API (NestJS), roda em http://localhost:3333
banco/      migrations e seed do Prisma (cópia de backend/prisma)
docker-compose.yml   sobe o MySQL
```

## Pré-requisitos

- Node.js 20 ou superior e npm
- Docker e Docker Compose

## Como executar

### 1. Banco de dados

Na raiz do projeto:

```bash
docker compose up -d
```

Isso sobe o MySQL 8 na porta 3306, com o banco `coleta_solidaria` e senha de root `root`.

### 2. Backend

```bash
cd backend
cp .env.example .env        # depois preencha LLM_API_KEY
npm install
npx prisma migrate deploy   # cria as tabelas
npx prisma db seed          # materiais do guia, cooperativas e pontos de coleta
npm run start:dev
```

A API fica em `http://localhost:3333/api`.

### 3. Frontend

Em outro terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Acesse `http://localhost:3000`, crie uma conta de morador e outra de catador e teste o fluxo.

### Testes

```bash
cd backend
npm test
```

## Variáveis de ambiente

### backend/.env

| Variável | Descrição | Exemplo |
|---|---|---|
| `DATABASE_URL` | Conexão com o MySQL | `mysql://root:root@localhost:3306/coleta_solidaria` |
| `PORT` | Porta da API | `3333` |
| `JWT_SECRET` | Chave secreta para assinar os tokens | uma string longa e aleatória |
| `JWT_EXPIRES_IN` | Tempo de expiração do token, em segundos | `86400` (1 dia) |
| `LLM_API_KEY` | Chave da API do Google AI Studio | obtida em aistudio.google.com |
| `LLM_MODEL` | Modelo do Gemini usado pelo assistente | `gemini-3.5-flash-lite` |
| `LLM_TIMEOUT_MS` | Tempo máximo de resposta da LLM, em ms | `10000` |

### frontend/.env.local

| Variável | Descrição | Exemplo |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Endereço da API | `http://localhost:3333/api` |

Os arquivos `.env` com valores reais não são versionados. Use os arquivos `.env.example` como modelo.

## Principais rotas da API

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/cadastro` | público | Cadastro de usuário |
| POST | `/auth/login` | público | Login, devolve o token JWT |
| GET | `/auth/me` | logado | Dados do usuário logado |
| POST | `/coletas` | morador | Agendar coleta |
| GET | `/coletas/minhas` | morador | Coletas do morador |
| PATCH | `/coletas/:id/cancelar` | morador | Cancelar coleta pendente |
| GET | `/coletas/disponiveis` | catador | Coletas pendentes |
| PATCH | `/coletas/:id/aceitar` | catador | Aceitar coleta |
| GET | `/coletas/aceitas` | catador | Coletas aceitas pelo catador |
| PATCH | `/coletas/:id/concluir` | catador | Concluir com peso por material |
| GET | `/coletas/historico` | catador | Histórico e totais do catador |
| GET | `/impacto` | logado | Impacto ambiental do morador |
| GET | `/ranking` | logado | Ranking de moradores por pontos |
| GET | `/materiais` | público | Guia de separação |
| POST | `/ia/classificar` | morador | Assistente de descarte (Gemini) |

## Divisão de tarefas

| Integrante | O que implementou |
|---|---|
| Myrla Rodrigues | RF01 cadastro, RF02 login, RF03 acesso por perfil e RF04 logout (backend com JWT, guards e decorators; telas de login e cadastro; contexto de autenticação e proteção de rotas no frontend); RF11 histórico do catador; RF13 pontuação do morador |
| Lucas Coelho | Base visual do frontend (tema, componentes e layout); RF05 a RF10 agendamento e gestão de coletas; RF17 assistente de descarte com Gemini |
| Igor Cavalcante | Modelagem do banco, migrations e seed (RNF03); RF12 impacto ambiental; RF14 ranking; RF15 guia de separação; RF16 cooperativas e pontos de coleta |
