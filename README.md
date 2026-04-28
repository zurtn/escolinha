# Escolinha de Futebol — Plataforma de Transparência

Site: `projeto.damainvestimentos.com.br`

## Deploy na Vercel (5 minutos)

### 1. Subir o código no GitHub

```bash
cd escolinha-site
git init
git add .
git commit -m "Plataforma de transparência v1"
```

Cria um repositório no GitHub (pode ser privado) e faz o push:

```bash
git remote add origin https://github.com/SEU_USUARIO/escolinha-transparencia.git
git branch -M main
git push -u origin main
```

### 2. Deploy na Vercel

1. Acessa [vercel.com](https://vercel.com) e loga com a conta GitHub
2. Clica em **"Add New" → "Project"**
3. Seleciona o repositório `escolinha-transparencia`
4. A Vercel vai detectar automaticamente que é Vite — só clicar **"Deploy"**
5. Em ~30 segundos o site estará no ar em `escolinha-transparencia.vercel.app`

### 3. Configurar domínio customizado na Vercel

1. No dashboard da Vercel, vai em **Settings → Domains**
2. Digita `projeto.damainvestimentos.com.br` e clica **Add**
3. A Vercel vai mostrar o registro DNS necessário (geralmente um CNAME)

### 4. Configurar DNS na Hostinger

1. Acessa o painel da Hostinger → **DNS / Zona DNS**
2. Adiciona um registro:
   - **Tipo:** CNAME
   - **Nome:** `projeto`
   - **Destino:** `cname.vercel-dns.com.`
   - **TTL:** 14400 (ou automático)
3. Salva e aguarda propagação (pode levar até 48h, geralmente <1h)

### 5. SSL

A Vercel gera o certificado SSL automaticamente após a propagação do DNS.
O site vai rodar em `https://projeto.damainvestimentos.com.br`.

---

## Administração

- Clique em **"Admin"** na barra de navegação
- PIN padrão: `1234`
- No admin você cadastra: doadores (com logo), doações, gastos e metas
- Os dados ficam salvos no navegador (localStorage)

**Importante:** como os dados ficam no localStorage, eles são por navegador/dispositivo.
Para uma versão com dados centralizados (visíveis por todos), será necessário
conectar um backend (Supabase, Firebase, etc.).

---

## Estrutura

```
escolinha-site/
├── index.html          # Entry point
├── vite.config.js      # Build config
├── package.json
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx        # React mount
    └── App.jsx         # Toda a aplicação
```

## Desenvolvimento local

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # gera /dist para deploy
```
