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
npm run build          # Gera a pasta /out
npx -y firebase-tools@latest use andrelemos-blog
npx -y firebase-tools@latest deploy --only hosting,firestore:rules,firestore:indexes
```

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

## 6. CI/CD com GitHub Actions (opcional)

Crie o arquivo `.github/workflows/deploy.yml` com:

```yaml
name: Deploy Blog

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
        env:
          NEXT_PUBLIC_FIREBASE_API_KEY: ${{ secrets.NEXT_PUBLIC_FIREBASE_API_KEY }}
          NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: ${{ secrets.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN }}
          NEXT_PUBLIC_FIREBASE_PROJECT_ID: ${{ secrets.NEXT_PUBLIC_FIREBASE_PROJECT_ID }}
          NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: ${{ secrets.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET }}
          NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID }}
          NEXT_PUBLIC_FIREBASE_APP_ID: ${{ secrets.NEXT_PUBLIC_FIREBASE_APP_ID }}
          NEXT_PUBLIC_ADMIN_UID: ${{ secrets.NEXT_PUBLIC_ADMIN_UID }}
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          channelId: live
          projectId: andrelemos-blog
```

Adicione todos os secrets em: GitHub repo → Settings → Secrets → Actions.

---

## Troubleshooting

| Problema | Solução |
|----------|---------|
| `basePath` não funcionando | Verifique `basePath: '/blog'` no `next.config.ts` |
| Google Sign-In bloqueado | Adicione `andrelemos.io` em Firebase Auth → Authorized domains |
| Firestore permission denied | Verifique as regras em `firestore.rules` |
| Cloudflare Worker 1101 error | Verifique se o Firebase Hosting URL está correto no `worker.js` |
| Fonts não carregando | Confirme que `Excalifont-Regular.woff2` está em `public/fonts/` |
