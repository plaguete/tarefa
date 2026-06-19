Tutorial centrado no Neon (criar tabelas e professor diretamente no painel)

Resumo rápido
- Este README explica, passo a passo e com comandos práticos, como criar o banco no Neon (Postgres), criar as tabelas manualmente no painel do Neon e inserir um usuário professor (com senha em hash). Em seguida mostra como configurar o Vercel para usar esse banco.

Por que usar o Neon diretamente?
- Permite criar e inspecionar tabelas rapidamente sem executar endpoints; útil quando você quer controlar exatamente o schema ou quando prefere não usar `/api/init`.

1) Obter a connection string do Neon
- Abra https://neon.tech → escolha seu projeto → vá em Connect / Credentials → copie a connection string (começa com `postgres://`).

2) Criar tabelas no painel do Neon (Query Console)
- Abra o Query Console do Neon e cole o SQL abaixo; depois execute:

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student','teacher')),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS responses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  answers JSONB,
  created_at TIMESTAMP DEFAULT now()
);
```

3) Gerar hash bcrypt da senha do professor (local)
- No seu computador, na pasta do projeto, rode este comando para gerar um hash seguro (substitua `SENHA_DO_PROF`):

```bash
npm install bcryptjs
node -e "const b=require('bcryptjs'); b.hash(process.argv[1]||'senha_forte',10,(e,h)=>{ if(e) throw e; console.log(h) });" 'SENHA_DO_PROF'
```

- O comando imprime um hash (começa com `$2a$...`). Copie esse hash.

4) Inserir o usuário professor no Neon (Query Console)
- No Query Console cole e execute (substitua `<HASH>` e `professor` se quiser outro nome):

```sql
INSERT INTO users (username, password, role)
VALUES ('professor', '<HASH>', 'teacher')
ON CONFLICT (username) DO NOTHING;
```

5) Verificar se o professor existe
- Rode no Query Console:

```sql
SELECT * FROM users WHERE role='teacher';
SELECT count(*) FROM responses;
```

6) Configurar `DATABASE_URL` no Vercel
- No Vercel: Project → Settings → Environment Variables.
- Crie a variável `DATABASE_URL` e cole a connection string do Neon.
- Crie também `JWT_SECRET` e `INIT_SECRET` (use `openssl rand -hex 32` para gerar valores seguros).

7) Testar login e endpoints
- Fazer login com a senha real (não o hash):

```bash
curl -s -X POST "https://<seu-projeto>.vercel.app/api/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"professor","password":"SENHA_DO_PROF","role":"teacher"}'
```

- Se o login estiver correto, a resposta conterá `{ token, role }`. Use o token para listar respostas:

```bash
curl -H "Authorization: Bearer <TOKEN_PROF>" "https://<seu-projeto>.vercel.app/api/responses"
```

8) Testar envio de respostas (Aluno)
- Na `student.html` preencha o formulário e envie, ou teste com `curl`:

```bash
curl -X POST "https://<seu-projeto>.vercel.app/api/submit" \
  -H "Content-Type: application/json" \
  -d '{"answers":{"q1":"resposta exemplo"}}'
```

9) Rodar localmente (opcional)
- Para desenvolvimento use `npx vercel dev` (não precisa de instalação global):

```bash
npx vercel dev
```

- Para `vercel dev` carregar variáveis locais crie `.env` na raiz (NÃO COMITAR) com:

```
DATABASE_URL=postgres://<user>:<pass>@<host>/<db>
JWT_SECRET=<seu_jwt_secret>
INIT_SECRET=<seu_init_secret>
PROFESSOR_USERNAME=prof
PROFESSOR_PASSWORD=senha_forte
```

10) Alterar o schema (quando necessário)
- Para mudanças pequenas (ex.: adicionar coluna) use o Query Console e rode `ALTER TABLE`.
- Exemplo para adicionar coluna `score`:

```sql
ALTER TABLE responses ADD COLUMN score integer;
```

11) Segurança
- Não exponha `DATABASE_URL`, `JWT_SECRET` ou `INIT_SECRET`.
- Nunca grave senhas em texto puro no banco; sempre grave o hash (bcrypt).

Perguntas comuns
- Preciso rodar `/api/init`? Não, se você criou as tabelas manualmente no Neon não precisa usar `/api/init`.
- Como criar professor depois? Gere hash e rode o `INSERT` no Query Console.
- Onde vejo as respostas? Use o Query Console: `SELECT * FROM responses;`.

Quer que eu:
- gere o comando pronto para colar no Neon (com o hash já inserido), ou
- rode `npx vercel dev` aqui para testar localmente? Diga qual prefere.

