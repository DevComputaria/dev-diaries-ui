# Dev Diaries UI 🚀

> "Computer… display the captain's log." — Jean-Luc Picard

Um **engineering social feed** em estilo Tumblr para commits do GitHub, totalmente estático e pronto para GitHub Pages.

O projeto carrega no navegador uma cópia dos feeds Atom publicada junto com o site, transforma cada entrada em um post e abre o conteúdo completo dentro da própria UI — incluindo **Markdown renderizado** com headings, listas, blockquotes e code blocks.

## ✨ Funcionalidades atuais

- ⚛️ **React + Vite** para uma SPA rápida e leve
- 🎨 **Tailwind CSS** com visual dark / Tumblr técnico
- 🌍 **Sem backend**: o site e a cópia dos feeds são arquivos estáticos
- 📡 **Feeds Atom servidos pelo próprio GitHub Pages**
- 🧠 **Parser próprio** para limpar o payload do GitHub Atom
- 📝 **Renderização Markdown** com `react-markdown` + `remark-gfm`
- 🔎 **Página interna de detalhe** para cada post/commit
- 🧭 **Navegação por hash** (`#/post/...`) compatível com GitHub Pages
- 🔁 **Consulta automática** da cópia publicada a cada 5 minutos
- 🚀 **Deploy automático** no GitHub Pages via GitHub Actions

## 🛰️ Arquitetura atual

```text
GitHub commits.atom
  ↓
sincronização no build → dist/feeds.json
  ↓
fetch no navegador (mesma origem)
  ↓
DOMParser + limpeza do conteúdo
  ↓
extração de title / body / issueLink / markdown
  ↓
timeline React + página interna do post
```

## 🖼️ Fluxo da interface

```text
Sidebar           → filtros por repositório + refresh
Timeline          → cards com preview do conteúdo
Post detail page  → renderização completa do markdown
```

Ao clicar em um card, o usuário abre o conteúdo completo dentro da própria SPA, em vez de ir direto para o commit no GitHub.

## 🚀 Como rodar localmente

### 1. Instale as dependências

```bash
npm install
```

### 2. Rode em desenvolvimento

```bash
npm run dev
```

### 3. Gere a build estática

```bash
npm run build
```

### 4. Visualize a build localmente

```bash
npm run preview
```

## 📦 Estrutura do projeto

```text
feed-rss-commit/
├── .github/
│   ├── prompts/
│   └── workflows/
│       └── deploy-pages.yml
├── config/
│   └── feeds.yaml
├── scripts/
│   └── sync-feeds.js
├── src/
│   ├── components/
│   │   ├── CommitCard.jsx
│   │   ├── PostDetail.jsx
│   │   └── Sidebar.jsx
│   ├── services/
│   │   └── rssParser.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

## ⚙️ Configuração dos feeds

Edite `config/feeds.yaml` para adicionar ou remover feeds Atom:

```yaml
feeds:
  - name: dev-diaries
    url: https://github.com/DevComputaria/dev-diaries/commits/main.atom
  - name: outro-repo
    url: https://github.com/username/repo/commits/main.atom
```

## 🧩 Como o parser trata o conteúdo

O GitHub Atom pode trazer mensagens de commit com conteúdo rico, como:

- `Issue link:`
- `Body:`
- Markdown com `##`, listas, code spans e separadores `---`

O serviço em `src/services/rssParser.js` faz:

1. leitura do XML via `DOMParser`
2. extração do `<pre>` do feed
3. normalização de whitespace e indentação
4. separação entre cabeçalho e corpo
5. extração de `issueLink`
6. geração de `excerpt` para o card
7. envio do conteúdo completo para a página de detalhe

## 📝 Renderização Markdown

O detalhe do post usa:

- `react-markdown`
- `remark-gfm`

Com isso, a UI renderiza corretamente:

- headings `#`, `##`, `###`
- listas ordenadas e não ordenadas
- blockquotes
- code blocks e inline code
- links
- divisores `---`
- negrito e itálico

## 🌐 Deploy no GitHub Pages

Este projeto usa **GitHub Actions** para publicar a pasta `dist/`.

### Configuração no GitHub

1. Vá em **Settings → Pages**
2. Em **Source**, selecione **GitHub Actions**
3. Faça push para a branch principal

O workflow irá:

1. instalar dependências
2. baixar e validar os feeds Atom de `config/feeds.yaml`
3. gerar a build com Vite e publicar `dist/` no GitHub Pages

O workflow roda em pushes para `main`, aproximadamente uma vez por hora e sob demanda em **Actions → Deploy to GitHub Pages → Run workflow**. Se um feed falhar durante a sincronização, a publicação anterior continua disponível. O botão **Atualizar** consulta a última cópia publicada.

## 📌 Observações importantes

- A build usa `base: "./"` para funcionar em subdiretórios do GitHub Pages sem depender do nome do repositório.
- A navegação interna usa hash routing para evitar problemas de refresh em hospedagem estática.
- O GitHub Atom pode mudar o formato do conteúdo; por isso o parser foi feito para ser tolerante a variações comuns.

## 🔧 Scripts disponíveis

- `npm run sync-feeds` — baixa e valida os feeds em `public/feeds.json`
- `npm run dev` — sincroniza os feeds e inicia o servidor local com Vite
- `npm run build` — sincroniza os feeds e gera a build de produção
- `npm run preview` — pré-visualização da build gerada

## 🌌 Próximos upgrades possíveis

- [ ] Infinite scroll
- [ ] Filtro por autor
- [ ] Busca textual nos posts
- [ ] Feed de releases / PRs / issues
- [ ] Cards com preview de diff
- [ ] Rotas amigáveis por slug
- [ ] Tipografia editorial mais rica para os posts

## 📝 License

MIT

---

**Engineering Social Feed** — diário de bordo de commits, sem backend, com Markdown de verdade e com menos drama orbital.
