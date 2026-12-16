# Guia de Deploy — andrelemos.io/blog

## Pré-requisitos

- Node.js >= 20 instalado
- Conta Firebase (console.firebase.google.com)
- Conta Cloudflare (domínio andrelemos.io já configurado)

---

## 1. Criar Projeto Firebase

```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest projects:create andrelemos-blog --display-name "André Lemos Blog"
```

> **Nota:** O Project ID deve ser único globalmente. Se `andrelemos-blog` estiver
> ocupado, tente `andrelemos-blog-2026` ou similar.

---

## 2. Configurar Firebase no Console

### 2a. Habilitar Firebase Auth com Google

```bash
# Configure o firebase.json e habilite o Google Sign-In:
npx -y firebase-tools@latest deploy --only auth
```

Ou manualmente em:
https://console.firebase.google.com/project/andrelemos-blog/authentication/providers
→ Habilitar **Google**
→ Adicionar `andrelemos.io` e `localhost` em **Authorized domains**

### 2b. Criar Firestore Database

```bash
npx -y firebase-tools@latest firestore:databases:create "(default)" \
  --location="southamerica-east1"
```

### 2c. Obter as chaves do Firebase

No Console → Project Settings → Your apps → Add web app
Copie as chaves e preencha o arquivo `.env.local`:

```bash
cp .env.local.example .env.local
# Edite .env.local com as chaves do Firebase
```

---

## 3. Primeiro deploy

```bash
npm install
npm run build          # Gera /out e prepara .firebase-public
npx -y firebase-tools@latest use andrelemos-blog
npx -y firebase-tools@latest deploy --only hosting,firestore:rules,firestore:indexes
```

O `npm run build` exporta o site estático e copia o resultado para `.firebase-public` (o `public` do `firebase.json`). `./deploy.sh` faz o mesmo e em seguida publica o hosting.

Acesse: https://andrelemos-blog.web.app/blog

---

## 4. Configurar seu UID de Admin

1. Abra https://andrelemos-blog.web.app/blog
2. Clique em **Entrar com Google** no canto superior direito
3. Após login, vá em: Firebase Console → Authentication → Users
4. Copie o **User UID** do seu usuário
5. Adicione no `.env.local`:
   ```
   NEXT_PUBLIC_ADMIN_UID=seu-uid-aqui
   ```
6. Rebuild e deploy:
   ```bash
   npm run build
   npx -y firebase-tools@latest deploy --only hosting
   ```

Agora o link **"✍ Admin"** aparecerá no menu quando você estiver logado.

---

## 5. Configurar o Cloudflare Worker

### 5a. Criar o Worker

1. Acesse https://dash.cloudflare.com → **Workers & Pages** → **Create application** → **Create Worker**
2. Dê o nome `blog-proxy`
3. Cole o conteúdo do arquivo `cloudflare/worker.js`
4. Troque `andrelemos-blog.web.app` pelo URL real do seu Firebase Hosting
5. Clique em **Deploy**

### 5b. Criar a Route

1. Em **Workers & Pages** → selecione o worker `blog-proxy`
2. Vá em **Settings** → **Triggers** → **Add Route**
3. **Route:** `andrelemos.io/blog/*`
4. **Zone:** `andrelemos.io`
5. Salve

✅ Pronto! `https://andrelemos.io/blog` agora serve o blog.

---

## 6. Conteúdo estático e SEO

Cada `npm run build` lê as cartas com `status == published` na API REST pública do Firestore e grava:

- HTML de `/blog/` com a lista de cartas
- uma pasta por slug, com título, descrição, canonical e Open Graph próprios
- `/blog/sitemap.xml`, `/blog/rss.xml`, `/blog/feed.xml` e `/blog/robots.txt`
- `404.html` na raiz do hosting, para o Firebase responder 404 em slug inexistente

Essa leitura não usa API key nem conta de serviço. O project id padrão é `andrelemos-blog` (ou `NEXT_PUBLIC_FIREBASE_PROJECT_ID`). As regras já permitem a consulta filtrada por `status == published`. Um listagem sem esse filtro continua negada, porque incluiria rascunhos.

Curtidas, login e o painel admin continuam no cliente. Para isso, o build ainda precisa das variáveis `NEXT_PUBLIC_FIREBASE_*` e `NEXT_PUBLIC_ADMIN_UID` (arquivo `.env.local` na sua máquina; no CI o workflow monta os valores, veja a seção 7b). Sem elas o HTML das cartas sai completo, mas o botão de curtir e o admin não autenticam.

Publicar, editar ou apagar uma carta no admin grava no Firestore na hora. O site público, o sitemap e o RSS só mudam no próximo deploy (`./deploy.sh` ou o workflow da seção 7). O painel avisa isso.

O Cloudflare Worker não precisa de alteração: ele repassa status e corpo do Firebase Hosting. O que precisa ir para produção é o hosting novo, incluindo o `firebase.json` sem o rewrite genérico `/blog/**`. Os rewrites de `/blog/admin/**` permanecem, para a edição de cartas continuar no cliente.

O `robots.txt` da raiz (`https://andrelemos.io/robots.txt`) pertence à home, que fica na pasta `home/` deste repositório (seção 8). Os buscadores só obedecem o robots da raiz, e o arquivo `home/public/robots.txt` já aponta para o sitemap do blog:

```
Sitemap: https://andrelemos.io/blog/sitemap.xml
```

## 7. Deploy automático com GitHub Actions

O arquivo `.github/workflows/deploy.yml` compila e publica o blog a cada push na `main` que mexa em algo fora da pasta `home/`. Ele também roda sob demanda: aba **Actions** → **Deploy Blog** → **Run workflow**. Use a execução manual depois de publicar ou editar uma carta no admin, para ela chegar ao site público sem mexer no código.

O workflow precisa de um único secret, a chave de deploy (7a). Enquanto ela não existir, ele falha no primeiro passo e nada é publicado. O `./deploy.sh` continua funcionando na sua máquina.

### 7a. Chave de deploy (uma vez)

O workflow publica com uma conta de serviço do projeto `andrelemos-blog`, guardada no secret `FIREBASE_SERVICE_ACCOUNT_ANDRELEMOS_BLOG`. Há dois caminhos:

**Pela CLI.** Cria a conta de serviço e grava o secret no GitHub:

```bash
npx -y firebase-tools@latest init hosting:github
```

Informe o repositório `andrelemos2/blog`. Se a CLI gerar outros arquivos em `.github/workflows/`, não faça commit deles: o `deploy.yml` já cobre o deploy.

**Manual.** No Google Cloud Console, projeto `andrelemos-blog` → **IAM & Admin** → **Service Accounts** → crie uma conta com os papéis **Firebase Hosting Admin** e **API Keys Viewer** → crie uma chave JSON → cole o conteúdo do JSON no secret `FIREBASE_SERVICE_ACCOUNT_ANDRELEMOS_BLOG`. Apague o arquivo JSON da máquina depois.

### 7b. Variáveis do build (sem secrets)

O workflow monta sozinho as variáveis `NEXT_PUBLIC_*`, sem `.env.local` e sem secrets:

- as seis `NEXT_PUBLIC_FIREBASE_*` vêm da configuração web pública que o Firebase Hosting serve em `https://andrelemos-blog.web.app/__/firebase/init.json`. São os mesmos valores que o navegador de qualquer visitante recebe;
- `NEXT_PUBLIC_ADMIN_UID` vem do `firestore.rules`, que é a regra que de fato libera a escrita para o admin.

Se o admin mudar, mude o UID no `firestore.rules`: o próximo deploy usa o novo valor. O `.env.local` continua necessário só para rodar o projeto na sua máquina.

### 7c. O que o workflow confere antes de publicar

- a chave de deploy existe;
- a configuração web do site respondeu com os seis valores, e o `firestore.rules` tem um único UID de admin;
- o build terminou e gerou `404.html`, a home do blog, `sitemap.xml` e `rss.xml`;
- o RSS tem pelo menos uma carta.

Se alguma conferência falhar, o site no ar fica como estava.

---

## 8. Home (andrelemos.io)

A home de `https://andrelemos.io/` fica na pasta `home/`:

- `home/public/`: os arquivos servidos. `index.html` (a página, com o CSS dentro do arquivo e sem JavaScript), `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg` e `_headers`;
- `home/wrangler.jsonc`: diz ao Cloudflare qual Worker recebe os arquivos (`andrelemos-portfolio`). Não tem `routes`: o domínio e as rotas continuam como estão no painel do Cloudflare.

O arquivo `.github/workflows/deploy-home.yml` publica a home quando um push na `main` muda algo em `home/`. Ele também roda sob demanda: aba **Actions** → **Deploy Home** → **Run workflow**. Uma mudança só em `home/` não dispara o deploy do blog, e uma mudança só no blog não dispara o da home.

### 8a. Token do Cloudflare (uma vez)

O workflow precisa de um secret, `CLOUDFLARE_API_TOKEN`. Enquanto ele não existir, o workflow falha no primeiro passo e nada é publicado.

1. No painel do Cloudflare → **My Profile** → **API Tokens** → **Create Token** → modelo **Edit Cloudflare Workers**.
2. Limite o token à sua conta e à zona `andrelemos.io`.
3. No GitHub, repositório `andrelemos2/blog` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**, com o nome `CLOUDFLARE_API_TOKEN`.

Se o token alcançar mais de uma conta, grave também o secret `CLOUDFLARE_ACCOUNT_ID` com o id da conta.

### 8b. O que o deploy da home faz

- confere que o token existe e que os arquivos da home estão na pasta;
- roda `wrangler deploy`, que troca todos os arquivos servidos pelo Worker `andrelemos-portfolio` pelo conteúdo de `home/public/`. O que não estiver na pasta deixa de existir no ar;
- abre `https://andrelemos.io/` e confere que o título principal da página é o desta versão.

Com `workers_dev: false`, o endereço `*.workers.dev` do Worker fica desligado, e a home responde só pelo domínio.

Para voltar à versão anterior: no painel do Cloudflare → **Workers & Pages** → `andrelemos-portfolio` → **Deployments** → **Rollback**.

---

## Troubleshooting

| Problema | Solução |
|----------|---------|
| `basePath` não funcionando | Verifique `basePath: '/blog'` no `next.config.ts` |
| Google Sign-In bloqueado | Adicione `andrelemos.io` em Firebase Auth → Authorized domains |
| Firestore permission denied | Verifique as regras em `firestore.rules` |
| Cloudflare Worker 1101 error | Verifique se o Firebase Hosting URL está correto no `worker.js` |
| Fonts não carregando | Confirme que `Excalifont-Regular.woff2` está em `public/fonts/` |
| `sitemap.xml` ou `rss.xml` devolve HTML | Confirme o deploy com o `firebase.json` sem o rewrite `/blog/**` e com `.firebase-public/blog/sitemap.xml` gerado |
| Carta nova não aparece no site | Rode o workflow **Deploy Blog** na aba Actions, ou `./deploy.sh` de novo. O HTML é gerado no build, a partir do Firestore |
| Slug inexistente responde 200 | Não recoloque o rewrite `/blog/**` para `/blog/_placeholder/index.html` |
