# Gestão FC — pacote para publicar

Dentro da pasta **`site/`** está o jogo pronto para a internet. Ele é um site comum (HTML + alguns arquivos), sem servidor e sem banco de dados. Basta colocar a pasta `site/` em qualquer hospedagem estática.

O que o pacote já faz:

- **Instalável** no celular e no computador, com ícone, tela cheia e sem barra do navegador.
- **Funciona offline** depois da primeira visita.
- **Prévia bonita** quando o link é colado no WhatsApp, Telegram, Discord e redes sociais (imagem `og-image.png`).
- **Atualização sem perder o jogo**: quando você publicar uma versão nova, o jogador vê o aviso "Nova versão disponível".

---

## 1. Publicar (escolha uma opção)

### Opção A — Netlify Drop (a mais rápida, 1 minuto, grátis)

1. Abra **app.netlify.com/drop** (pode entrar com e-mail ou Google).
2. **Arraste a pasta `site`** para a área da página.
3. Pronto: você recebe um endereço como `https://nome-aleatorio.netlify.app`.
4. Em *Site configuration → Change site name*, troque por algo como `gestaofc` (vira `https://gestaofc.netlify.app`).

O arquivo `_headers` já está na pasta e o Netlify o usa sozinho (garante que as atualizações cheguem rápido).

### Opção B — GitHub Pages (grátis, bom para manter versões)

1. Crie um repositório público no GitHub (ex.: `gestao-fc`).
2. Envie **o conteúdo** da pasta `site/` (não a pasta em si) para a raiz do repositório. Em *Add file → Upload files* dá para arrastar tudo.
3. Em *Settings → Pages*, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
4. Em 1–2 minutos o jogo fica em `https://SEU-USUARIO.github.io/gestao-fc/`.

### Opção C — itch.io (para ser encontrado como "jogo")

1. Compacte o **conteúdo** de `site/` em um `.zip` (o `index.html` precisa ficar na raiz do zip).
2. No itch.io: *Upload new project → Kind of project: HTML*, envie o zip e marque *This file will be played in the browser*.
3. Defina o tamanho da janela (sugestão: 420 × 800) e marque *Mobile friendly*.

Atenção: dentro do itch.io o jogo roda em um quadro (iframe), então **o botão de instalar e o modo offline não funcionam lá**. O jogo em si funciona normalmente. Se quiser ter as duas coisas, publique também na opção A ou B e coloque o link no itch.io.

---

## 2. Depois de publicar: ajustar o endereço da prévia (1 minuto)

Redes sociais exigem o endereço **completo** da imagem de prévia. No arquivo `site/index.html` há o texto

```
https://SEU-ENDERECO-AQUI/
```

em **3 lugares** (`og:url`, `og:image` e `twitter:image`, perto do começo do arquivo). Troque `https://SEU-ENDERECO-AQUI/` pelo endereço final do seu site (mantendo a barra no fim), salve e publique de novo.

Dica: cole o link em **opengraph.xyz** ou no próprio WhatsApp para conferir a prévia. As redes guardam a prévia antiga por um tempo; se não mudar, é cache delas.

---

## 3. Como o jogador instala

| Aparelho | Como |
|---|---|
| **Android (Chrome)** | Aparece um aviso "Instalar o Gestão FC" na tela. Ou menu **⋮ → Instalar app**. |
| **iPhone / iPad (Safari)** | Toque em **Compartilhar → Adicionar à Tela de Início**. (O jogo mostra essa dica sozinho.) |
| **Computador (Chrome / Edge)** | Ícone de instalar na barra de endereço, ou menu **⋮ → Instalar Gestão FC**. |

Mesmo sem instalar, o jogo funciona normalmente no navegador.

---

## 4. Atualizar o jogo

1. Gere/receba a pasta `site/` nova e **publique por cima** (Netlify: arraste de novo; GitHub: envie os arquivos).
2. Na próxima vez que o jogador abrir, aparece **"Nova versão disponível → Atualizar"**. O jogo salvo não é apagado.

Se você alterar o jogo manualmente, mude também a linha `const VERSION = 'hidratacao-2026-12-02';` no `sw.js` (qualquer texto novo serve). Sem isso, os aparelhos que já visitaram podem continuar com a versão antiga guardada.

---

## 5. Sobre os jogos salvos

- O save fica **no aparelho e no navegador** de cada pessoa (armazenamento local). Não há conta nem nuvem: cada celular tem o seu campeonato.
- Limpar os "dados do site" apaga o save. No iPhone, jogos **instalados na tela inicial** não sofrem a limpeza automática de 7 dias que atinge sites comuns do Safari, então vale incentivar a instalação.
- Trocar de navegador ou de aparelho começa um jogo novo.

---

## 6. Testar no seu computador antes de publicar

O modo offline só funciona via `http://` ou `https://` (não ao abrir o arquivo com duplo clique). Para testar:

```
cd site
python3 -m http.server 8000
```

Abra `http://localhost:8000`, jogue um pouco, desligue a internet e recarregue: o jogo deve abrir normalmente.

Abrir o `index.html` por duplo clique também funciona para jogar, só que sem instalação e sem offline.

---

## 7. Solução de problemas

- **Continua aparecendo a versão antiga** → feche e abra o app duas vezes (a primeira baixa, a segunda aplica), ou aceite o aviso "Atualizar".
- **A fonte parece diferente na primeira vez offline** → as fontes vêm do Google Fonts na primeira visita com internet; depois ficam guardadas. Sem elas, o jogo usa fontes do sistema e continua funcionando.
- **Não aparece "Instalar" no Android** → precisa ser `https://` (Netlify/GitHub já são) e o jogador precisa ter aberto o site no Chrome.

---

## Arquivos da pasta `site/`

| Arquivo | Para quê |
|---|---|
| `index.html` | O jogo inteiro |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado |
| `sw.js` | Modo offline e atualizações |
| `pwa.js` | Aviso de instalação / atualização |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon.png` | Ícones |
| `og-image.png` | Imagem de prévia ao compartilhar o link (1200×630) |
| `_headers` | Regras de cache do Netlify (ignorado em outras hospedagens) |
| `.nojekyll` | Evita processamento do GitHub Pages |

---

## Escudos e logos oficiais

Os escudos dos clubes, os logos dos campeonatos e as bandeiras **não ficam neste repositório**. As fichas estão na tabela `OFC` do `index.html` (ESPN, Wikimedia, TheSportsDB e flagcdn).

- **No APK:** o workflow roda `ferramentas/baixar-escudos.mjs` antes de compilar e coloca as imagens dentro do app, que abre com tudo mesmo sem internet. O que faltar na compilação é baixado depois, no aparelho.
- **No site:** o jogo baixa primeiro o que está na tela e depois o resto em segundo plano, e guarda no aparelho para usar sem internet.

Enquanto uma imagem não chega aparece uma silhueta neutra, por no máximo 8 segundos; depois vale o escudo minimalista do jogo até a imagem vir. O jogador liga e desliga em *Config. › Escudos e logos oficiais*.

As marcas são dos clubes e das organizadoras. Para uma versão de loja (Play Store), troque `OF_LIB = true` por `false` no `index.html` (o botão some e nada é baixado) e tire do workflow o passo *Escudos dentro do app*. Com `false`, os patrocinadores reais (`patrocinios.js`) também dão lugar a nomes inventados.

---

## Celular deitado

Com o celular deitado, o jogo usa o mesmo layout do computador: o script no topo do `index.html` monta a página com pelo menos 900 px de largura e reduz para caber na tela (classe `land` no `<html>`). Em pé nada muda. Em *Config. › Posição da tela* dá para deixar automático ou travar em pé ou deitado.
