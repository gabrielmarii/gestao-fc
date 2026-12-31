# Gestão FC

Manager de futebol brasileiro para celular e computador. Roda no navegador, instala como aplicativo e funciona sem internet.

- Jogar: https://gabrielmarii.github.io/gestao-fc/
- APK para Android: https://github.com/gabrielmarii/gestao-fc/releases/latest/download/gestao-fc.apk

## Como está organizado

É HTML, CSS e JavaScript puros, sem etapa de compilação. O `index.html` tem o motor do jogo e as telas principais; cada recurso maior fica no próprio arquivo (`mercado.js`, `vestiario.js`, `calendario.js`...). O começo de cada arquivo explica o que ele faz.

| Arquivo | Para quê |
|---|---|
| `index.html` | Motor, dados dos clubes e telas da carreira |
| `album.css` | Identidade visual: cores, letras, quadros e modo escuro |
| `controle.js` | Jogar por teclado e controle |
| `sw.js` | Uso sem internet e atualizações |
| `pwa.js` | Avisos de instalação e de versão nova |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado |
| `android/` | Projeto do APK |
| `ferramentas/` | Scripts que geram estádios, sons, vozes e baixam escudos e fotos |

## Rodar no computador

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` com dois cliques também funciona, mas sem instalação e sem o modo offline.

## Publicar uma versão

1. Troque a linha `const VERSION` no `sw.js`. Sem isso, quem já visitou o site continua na versão antiga.
2. Arquivo novo do jogo entra na lista `CORE` do `sw.js` e na lista de cópia do `.github/workflows/apk.yml`.
3. Junte na `main`. O site atualiza sozinho e o APK é gerado pelo workflow.

O jogador vê o aviso "Nova versão disponível", e o jogo salvo não é apagado.

## Jogos salvos

Ficam no aparelho e no navegador de cada pessoa. Limpar os dados do site apaga os saves; em Config. › Backup do save dá para exportar e restaurar.

## Escudos e logos oficiais

As imagens não ficam no repositório. As fichas estão na tabela `OFC` do `index.html` (ESPN, Wikimedia, TheSportsDB e flagcdn).

- No APK, o workflow roda `ferramentas/baixar-escudos.mjs` e coloca as imagens dentro do app.
- No site, o jogo baixa o que está na tela, depois o resto, e guarda no aparelho.

Enquanto uma imagem não chega aparece uma silhueta, por no máximo 8 segundos; depois vale o desenho do próprio jogo.

As marcas são dos clubes e das organizadoras. Para uma versão de loja, troque `OF_LIB = true` por `false` no `index.html` e tire do workflow o passo "Escudos dentro do app". Os patrocinadores reais também dão lugar a nomes inventados.

## Celular deitado

O jogo usa o layout do computador: o script no topo do `index.html` monta a página com pelo menos 900 px de largura e reduz para caber (classe `land` no `<html>`). Em Config. › Posição da tela dá para travar em pé ou deitado.
