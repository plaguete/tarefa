Plataforma de Exercícios — Instruções de deploy (GitHub + Vercel + Neon)

Este repositório contém a aplicação estática com todas as questões preservadas em `index.html`, mais um sistema simples de login para alunos e professor, e APIs para armazenar respostas em banco de dados Postgres (Neon) no Vercel.

IMPORTANTE: não altere `index.html`. Ele deve permanecer com todas as questões e todas as letras intactas.

## 1) Preparar localmente

- Instale dependências:

```bash
npm install
```

- Teste localmente com Vercel CLI (recomendado para testar funções):

```bash
npm install -g vercel
vercel dev
```

## 2) Criar repositório no GitHub e enviar o código

- Na sua máquina:

```bash
git init
git add .
git commit -m "initial commit: plataforma-exercicios"
git branch -M main
# Crie repo no GitHub e substitua a URL abaixo
git remote add origin https://github.com/<seu-usuario>/<seu-repo>.git
git push -u origin main
```

## 3) Criar banco no Neon

1. Acesse https://neon.tech e crie um projeto / banco Postgres.
2. Copie a connection string completa do Neon.
3. Use essa string como `DATABASE_URL` no Vercel.

## 4) Configurar o projeto no Vercel

- Acesse https://vercel.com e clique em “New Project”.
- Importe o repositório GitHub que você criou.
- O Vercel detecta a pasta `api/` e cria as serverless functions automaticamente.

### Variáveis de ambiente essenciais

Adicione em `Project Settings > Environment Variables`:

- `DATABASE_URL` — string de conexão do Neon.
- `JWT_SECRET` — segredo para tokens JWT (use algo forte).
- `INIT_SECRET` — segredo temporário para executar `/api/init`.
- `PROFESSOR_USERNAME` — usuário inicial do professor (opcional).
- `PROFESSOR_PASSWORD` — senha inicial do professor (opcional).

> Nunca comite essas variáveis em um arquivo público.

## 5) Criar o arquivo `vercel.json`

Este projeto já inclui um `vercel.json` de exemplo na raiz para definir rotas e builds.
Ele garante que:

- `/api/*` seja tratado como função Node.
- A página principal sirva `index.html`.

## 6) Inicializar o banco de dados (uma vez apenas)

Depois do primeiro deploy, execute:

```bash
curl -X POST "https://<seu-projeto>.vercel.app/api/init" -H "x-init-secret: ${INIT_SECRET}"
```

ou com query string:

```bash
curl -X POST "https://<seu-projeto>.vercel.app/api/init?secret=${INIT_SECRET}"
```

Se estiver tudo certo, o endpoint criará as tabelas `users` e `responses` e criará o professor se as variáveis estiverem definidas.

## 7) Como usar a aplicação

- `GET /` → mostra o `index.html` com todas as questões intactas.
- `login.html` → permite login de aluno ou professor.
- `student.html` → mostra as questões em um iframe e exibe um formulário de respostas.
- `teacher.html` → exibe as respostas recebidas e um gráfico simples.

### Comportamento esperado

- Aluno pode entrar com login ou usar convidado.
- Cada aluno tem seu próprio login se fizer cadastro via `/api/login`.
- Professor usa login separado e acessa `teacher.html`.
- Respostas são salvas no banco Neon usando `/api/submit`.

## 8) Endpoints da API

- `POST /api/login`
  - Body: `{ "username":"...", "password":"...", "role":"student|teacher" }`
  - Retorna: `{ "token": "...", "role": "student"|"teacher" }`

- `POST /api/submit`
  - Body: `{ "answers": { "q1": "...", ..., "q45": "..." } }`
  - Se autenticado, associa a resposta ao usuário.
  - Se não autenticado, cria um usuário guest e salva a resposta.

- `GET /api/responses`
  - Requer header `Authorization: Bearer <token>` de professor.
  - Retorna as respostas enviadas pelos alunos.

## 9) Testes úteis

- Login de aluno:

```bash
curl -X POST "https://<seu-projeto>.vercel.app/api/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"aluno1","password":"senha","role":"student"}'
```

- Enviar respostas:

```bash
curl -X POST "https://<seu-projeto>.vercel.app/api/submit" \
  -H "Content-Type: application/json" \
  -d '{"answers":{"q1":"resposta exemplo"}}'
```

- Buscar respostas como professor:

```bash
curl -H "Authorization: Bearer <TOKEN_PROF>" "https://<seu-projeto>.vercel.app/api/responses"
```

## 10) Boas práticas de segurança

- Nunca publique `DATABASE_URL`, `JWT_SECRET`, `INIT_SECRET` ou senhas reais.
- Use `JWT_SECRET` e `INIT_SECRET` com comprimento e entropia suficientes.
- Não altere `index.html`; mantenha todas as questões exatamente como estão.
- Adicione `node_modules/` e `.env` no `.gitignore`.

## 11) Como testar localmente

- Instale dependências com `npm install`.
- Use `vercel dev` na raiz do projeto.
- Se quiser, exporte variáveis de ambiente locais para um `.env` e mantenha-o fora do git.

---

Se você quiser, posso também gerar um fluxo de deploy automático no GitHub Actions ou um arquivo `.env.example` para o ambiente local.