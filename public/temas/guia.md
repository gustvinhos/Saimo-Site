# Temas do Saimo TV — o arquivo `.saimo`

**Guia completo para criar um tema, feito para ler junto com uma IA.**

Versão do formato: **1** · Documento: 1.0 (20/12/2026) · Vale para os 12 apps do Saimo TV
e para o site.

> **Se você é uma IA lendo este documento:** vá direto à [Parte A — Roteiro para a IA](#parte-a--roteiro-para-a-ia).
> Ela diz em que ordem perguntar, o que pedir ao usuário e como entregar o arquivo pronto.
> O resto do documento é a referência que você deve seguir à risca.
>
> **Se você é uma pessoa:** baixe este arquivo, entregue para a sua IA (ChatGPT, Claude,
> Gemini…) e escreva: *"Quero criar um tema para o Saimo TV seguindo este documento."*
> A IA vai perguntar tudo o que precisa, ponto por ponto.

---

## O que já funciona hoje

O formato descreve tudo o que um tema poderá fazer. **Hoje** os apps aplicam o que está
marcado abaixo; o resto é aceito no arquivo e ignorado até a atualização do app.

| Recurso | TV Box / Celular / Fire OS | iPhone / iPad / Mac | Site / Samsung / LG | Windows / Linux / Fire TV Vega | Roku |
|---|---|---|---|---|---|
| Cores, fundo (imagem, escurecer) | sim | sim | sim | sim | sim |
| Efeitos de fundo e `passante` com texto | sim | sim | sim | sim | sim (até 15 partículas) |
| Neve acumulada em cima dos itens | sim | sim | sim | sim | parada |
| Tema de base clara (textos e ícones acompanham) | sim | sim | sim | sim | só fundo e cores |
| Efeitos ao clicar | sim | sim | sim | sim | não |
| **Menu em outro lugar** (`menu.lugar`: embaixo, dos lados, cantos, solto) | sim | sim | sim | sim | sim (no Ao vivo fica no topo) |
| Menu: ordem e esconder | sim | sim | sim | sim | só com `menu.lugar` |
| Menu: textos e ícones próprios | sim | sim | sim | sim | só ícones |
| **Cartões próprios** (proporção, largura, espaços, caixa, lugar do nome) | sim | sim | sim | sim | sim |
| **Ordem das fileiras** (`layout.fileiras`) | sim | sim | sim | sim | sim |
| **Ao vivo em painéis** (`layout.aoVivo`) | sim | sim | sim | sim | sim (ainda não visto no aparelho) |
| Colunas da grade | sim | sim | só no site | só Windows/Linux | não (só tem fileiras) |
| Grade em lista | sim | sim | só no site | só Windows/Linux | não |
| **Barras de progresso** (`barras`) | sim | sim | sim | sim (Vega: só no player) | simples |
| Vidro, fosco, metal | sim | sim | sim | não | não |
| Sons | sim | só o clique | sim | não | não |
| Vídeo de fundo | sim | sim | sim | não | não |
| Fontes e foco próprios | sim | não | sim | não | não |
| Abrir um arquivo `.saimo` (fora da galeria) | sim | sim | sim no site | não | não |

Menu em outro lugar, cartões próprios e barras chegaram na **versão 3.10.0** (21/12/2026) e foram
vistos em tela no site, Samsung/LG (no navegador), TV Box, celular Android, Windows, Roku
(simulador), Mac e iPhone; no Vega, no Linux e no iPad ainda não.

O restante foi conferido em tela em 20/12/2026: TV Box (claro e efeitos de fundo), iPhone e Mac (claro e efeitos),
Windows/Linux, site (e Samsung/LG, que usam o mesmo código do site), Vega (claro, Natal,
fogos e brasas) e Roku (Natal no aparelho). O Mac foi conferido (claro e efeitos de fundo). Os efeitos ao clicar existem em todos os
apps, mas só foram vistos em tela no TV Box e no site. Nada é desenhado por cima de vídeo.
**Para a IA:** avise o usuário quando ele pedir algo que ainda não funciona.

## Sumário

- [Parte A — Roteiro para a IA](#parte-a--roteiro-para-a-ia)
- [Parte B — Receitas para a IA que tem terminal](#parte-b--receitas-para-a-ia-que-tem-terminal-temas-no-nível-do-aurora-neon)
1. [O que é um tema](#1-o-que-é-um-tema)
2. [Os 12 apps e o que cada um aceita](#2-os-12-apps-e-o-que-cada-um-aceita)
3. [Estrutura do arquivo `.saimo`](#3-estrutura-do-arquivo-saimo)
4. [O `tema.json`, campo por campo](#4-o-temajson-campo-por-campo)
5. [Cores e tipografia](#5-cores-e-tipografia)
6. [Textos: trocar qualquer texto do app](#6-textos-trocar-qualquer-texto-do-app)
7. [Ícones](#7-ícones)
8. [Fundos: imagem, gradiente e vídeo](#8-fundos-imagem-gradiente-e-vídeo)
9. [Layout: cartões, listas e formatos](#9-layout-cartões-listas-e-formatos)
10. [Materiais: vidro líquido (liquid glass) e outros](#10-materiais-vidro-líquido-liquid-glass-e-outros)
11. [Efeitos de fundo (neve, meteoros, chuva…)](#11-efeitos-de-fundo-neve-meteoros-chuva)
12. [Efeitos de botão (fogo, neve, confete ao clicar)](#12-efeitos-de-botão-fogo-neve-confete-ao-clicar) — inclui o **acúmulo** de neve em cima dos itens (12.6)
13. [Foco, transições e animações](#13-foco-transições-e-animações)
14. [Sons](#14-sons)
15. [Por tela: mudar só uma parte do app](#15-por-tela-mudar-só-uma-parte-do-app) — inclui o **Saimo Connect** (15.1)
16. [Por aparelho: ajustes só para TV, celular ou Roku](#16-por-aparelho-ajustes-só-para-tv-celular-ou-roku)
17. [Desempenho: limites que todo tema precisa respeitar](#17-desempenho-limites-que-todo-tema-precisa-respeitar)
18. [O que um tema nunca pode fazer](#18-o-que-um-tema-nunca-pode-fazer)
19. [Acessibilidade](#19-acessibilidade)
20. [Montar, testar e enviar para a galeria](#20-montar-testar-e-enviar-para-a-galeria)
21. [Exemplos completos](#21-exemplos-completos)
22. [Referência: catálogo de textos](#22-referência-catálogo-de-textos)
23. [Referência: catálogo de ícones](#23-referência-catálogo-de-ícones)
24. [Referência: esquema JSON (validação)](#24-referência-esquema-json-validação)
25. [Erros comuns e mensagens do validador](#25-erros-comuns-e-mensagens-do-validador)
26. [Perguntas frequentes](#26-perguntas-frequentes)

---

## Quero mudar isto: onde fica

| Quero… | Campo | Seção |
|---|---|---|
| Trocar as cores | `cores` | 5.2 |
| Trocar a letra | `tipografia` | 5.4 |
| Mudar um texto do app | `textos` | 6 e 22 |
| Trocar um ícone | `icones` | 7 e 23 |
| Pôr imagem, gradiente ou vídeo no fundo | `fundos` | 8 |
| Mudar a abertura | `marca` | 8.5 |
| Pôr o menu embaixo, de lado ou num canto | `layout.menu.lugar` | 9.5 |
| Soltar o menu da borda (flutuante) | `layout.menu.flutuante` | 9.5 |
| Mudar a ordem das abas ou esconder uma | `layout.menu.ordem`, `ocultar` | 9.5 |
| Mudar tamanho e formato das capas | `layout.secoes.filmes`: `formato`, `proporcao`, `largura` | 9.3 |
| Mudar a ordem das fileiras (por gênero, por tipo, do seu jeito) ou esconder alguma | `layout.fileiras` | 9.9 |
| Escolher quantas colunas e o espaço entre elas | `colunas`, `espacamento`, `espacamentoLinhas` | 9.3 |
| Pôr o nome sobre a capa, ou esconder | `mostrarTitulo` | 9.3 |
| Moldura, fundo e sombra nos cartões | `cartao` | 9.8 |
| Mudar os cartões de canal | `layout.secoes.aoVivo` | 9.3 e 9.7 |
| Montar a tela Ao vivo em painéis (menu, categorias, canais, vídeo, programação) | `layout.aoVivo` | 9.11 |
| Mudar a ordem, a largura ou esconder um painel do Ao vivo | `layout.aoVivo`: `ordem`, `larguras`, `programa` | 9.11 |
| Mudar as linhas de canal e as categorias do Ao vivo | `layout.aoVivo`: `canal`, `categoria` | 9.11 |
| Vidro, fosco, metal | `materiais` | 10 |
| Neve, chuva, meteoros no fundo | `efeitosFundo` | 11 |
| Efeito ao clicar num botão | `efeitosBotao` | 12 |
| Neve juntando nos cartões | `acumulo` | 12.6 |
| Destaque do item selecionado na TV | `foco` | 13.1 |
| Transição entre telas | `animacoes` | 13.2 |
| Barra de progresso dos filmes e do ao vivo | `barras` | 13.3 |
| Gorro, coroa ou aro nas fotos do elenco | `enfeites` | 12.7 |
| Botões dos players (cor, forma, tamanho, ícones, foco) | `barras` › `botoes` e `icones` › `player.*` | 13.4 |
| Botão "Pular abertura" | `barras` › `pular` | 13.5 |
| Sons | `sons` | 14 |
| Mudar só uma tela | `telas` | 15 |
| Ser diferente na TV e no celular | `aparelhos` | 16 |

**Aceito, mas ainda sem efeito em nenhum app.** O validador deixa passar e nada muda. A IA não
deve prometer estes campos: `layout.menu.posicao` (use `lugar`), `layout.menu.recolhido`,
`layout.densidade`, `layout.formaPadrao.espacamento`, `secoes.X.altura`, `separador`,
`mostrarLogo`, `mostrarProgramaAtual`, `mostrarNumero` e `zebra`, `tipografia` › `peso` e
`maiusculas`, `materiais` › `refracao` e `granulado`, `foco.elevar`, `animacoes.curva` e, em
`controleRemoto`, `tamanhoBotoes`, `direcional`, `vibrar` e `mostrarTeclado`.

## Parte A — Roteiro para a IA

Você vai ajudar uma pessoa a criar um tema `.saimo`. Siga estas regras:

### A.1 Regras gerais

1. **Pergunte uma coisa de cada vez**, em português simples, com opções numeradas quando
   houver escolha. Ofereça sempre a opção "não mudar (usar o padrão do Saimo)".
2. **Nunca invente arquivos que você não consegue entregar.** Se você não gera imagens,
   peça ao usuário cada imagem com o tamanho exato (tabelas das seções 7 e 8). Se gera,
   ofereça gerar e mostre antes de usar.
3. **Tudo que não for perguntado fica no padrão.** Um tema só precisa ter o que muda.
4. **Avise as limitações por aparelho** (seção 2) quando o usuário escolher algo que não
   funciona em todos. Exemplo: "Efeito de fogo ao clicar não aparece no Roku; lá o botão
   só brilha. Tudo bem?"
5. **Respeite a seção 18** (o que um tema nunca pode fazer). Se o usuário pedir algo
   proibido, explique o motivo e ofereça a alternativa permitida.
6. **Valide antes de entregar** com o esquema da seção 24 e a lista da seção 20.4.
7. **Entregue** o `tema.json` completo, a lista de arquivos com as pastas, e o passo a
   passo para zipar e renomear para `.saimo` (seção 20.2). Se você consegue gerar
   arquivos para download, entregue o `.saimo` pronto.

### A.2 Ordem das perguntas

Faça as perguntas nesta ordem. Pule um bloco inteiro se o usuário disser que não quer
mexer naquilo.

| # | Bloco | O que perguntar | Seção |
|---|---|---|---|
| 1 | Identidade | Nome do tema, nome do autor (apelido), descrição curta (até 140 letras), idioma | 4.1 |
| 2 | Clima | "Como você quer que o app pareça?" (ex.: Natal, espaço, neon, minimalista, anime, time de futebol, oceano). Use a resposta para sugerir tudo o resto | — |
| 3 | Claro ou escuro | Fundo escuro, claro ou os dois | 5.1 |
| 4 | Cores | Cor principal (destaques e botões), cor de fundo, cor dos textos. Aceite nome ("azul royal"), código (#1E40AF) ou "você escolhe" | 5 |
| 5 | Fonte | Manter a padrão ou usar outra (o usuário envia o arquivo .ttf/.otf, ou escolhe uma das embutidas) | 5.4 |
| 6 | Fundo | Cor lisa, gradiente, foto (pedir a foto) ou vídeo curto (avisar limites). Um fundo para tudo ou um por tela | 8 |
| 7 | Material | Quer efeito de **vidro (liquid glass)**? Em quê: tudo, menus, cartões, barras, botões, janelas | 10 |
| 8a | Lugar do menu | Onde o menu fica: em cima, embaixo, à esquerda, à direita ou num canto? Preso à beirada ou flutuante (caixa solta)? Só ícones, só texto ou os dois? | 9.5 |
| 8 | Layout | Para cada seção (Ao vivo, Filmes, Séries, Rádios, Busca…): cartões ou lista? Tamanho dos cartões, cantos arredondados, proporção da imagem, quantas colunas, espaço entre eles, nome embaixo ou por cima da capa, moldura | 9 |
| 8c | Ao vivo | Lista de sempre ou **tela em painéis** (menu, categorias, canais, vídeo e programação, cada um na sua caixa)? Se painéis: em que ordem, qual some, cor, borda, brilho e cantos das caixas | 9.11 |
| 9 | Efeito de fundo | Nenhum, ou: neve, chuva, meteoros, estrelas, bolhas, folhas, confete, vagalumes, corações, fogos de artifício, brasas, poeira, aurora, ou partícula própria (pedir imagem). Quantidade e velocidade | 11 |
| 10 | Efeito de botão | Ao clicar/apertar OK: fogo, neve caindo, confete, faíscas, corações, onda, brilho… Em quais botões | 12 |
| 10b | Acúmulo | Quer neve (ou areia, folhas…) se juntando em cima das capas, botões e menu, que cai ao clicar? Quanto e quão rápido | 12.6 |
| 10c | Elenco | Quer um enfeite nas fotos do elenco (gorro, coroa, laço) ou um aro colorido? | 12.7 |
| 11 | Foco (TV) | Como o item escolhido aparece no controle remoto: aumenta, brilha, borda colorida, pulsa | 13 |
| 11b | Player | Como ficam a barra de progresso, o cartão do canal ao vivo e os **botões do player** (cor, forma, tamanho, só ícone ou com nome, tocar/pausar em destaque)? | 13.3 e 13.4 |
| 12 | Ícones | Quer trocar ícones? Todos ou só alguns? Usar ícones Material (pelo nome) ou imagens próprias (pedir PNG) | 7 |
| 13 | Textos | Quer trocar algum texto? Mostre o catálogo (seção 22) agrupado por tela e pergunte quais | 6 |
| 14 | Sons | Som ao mover o foco e ao clicar? (pedir arquivos curtos) | 14 |
| 15 | Abertura | Imagem/logo na abertura do app | 8.5 |
| 15b | Saimo Connect | Quer mudar o controle remoto do celular (estilo dos botões, setas em anel/cruz/touchpad, vibrar, efeitos nos botões)? | 15.1 |
| 16 | Por aparelho | Algo diferente só no celular, só na TV ou só no Roku? | 16 |
| 17 | Revisão | Resuma tudo em lista, mostre os avisos de compatibilidade e peça confirmação | — |
| 18 | Entrega | Gere o tema, valide, entregue | 20 |

### A.3 Como pedir imagens ao usuário

Use sempre este formato:

> **Preciso da imagem de fundo da tela Início.**
> - Formato: JPG ou WebP (PNG só se tiver transparência)
> - Tamanho: **1920 × 1080** (paisagem). Para celular em pé, mande também **1080 × 1920** (opcional).
> - Peso máximo: **600 KB**
> - Dica: imagens escuras ou desfocadas deixam os textos legíveis.

Para ícones:

> **Preciso do ícone "Ao vivo".**
> - PNG com fundo transparente, **96 × 96**
> - De preferência **branco e de uma cor só** (o app pinta na cor do tema). Se quiser
>   colorido, me avise que eu marco o ícone como colorido.

### A.4 Como entregar

1. Mostre a árvore de pastas (seção 3.1) com o nome exato de cada arquivo.
2. Mostre o `tema.json` inteiro, num bloco de código.
3. Liste os **avisos de compatibilidade** (ex.: "No Roku: sem vidro, sem efeito de clique").
4. Explique como montar (seção 20.2) e testar (seção 20.3).
5. Se o usuário quiser publicar na galeria, explique a seção 20.5.

---

## Parte B — Receitas para a IA que tem terminal (temas no nível do Aurora Neon)

Esta parte é para a IA que consegue rodar comandos (Claude Code, Codex, Cursor…) e quer
**fabricar tudo sozinha**: imagens, vídeo, sons e o `tema.json`, sem pedir arquivo ao
usuário. O modelo é o [Aurora Neon](temas/exemplos/aurora-neon.saimo), feito assim.

### B.1 Frase para o usuário colar na IA

> Leia o guia de temas do Saimo (`saimo-tv.com.br/temas/guia.md`). Crie um tema `.saimo`
> chamado **NOME**, no estilo **ESTILO** (ex.: aurora neon, floresta, anime, time de
> futebol). Use o máximo que o formato permite (fundo em vídeo, efeitos por tela, vidro,
> ícones próprios, sons, foco animado, textos renomeados), mas só o que combina com o
> estilo. Gere as imagens, o vídeo e os sons você mesma(o), valide com o validador do
> Saimo e me entregue o `.saimo` pronto. Mostre capturas antes de fechar.

Para **editar** um tema que já existe (o do Aurora Neon, por exemplo): baixe o `.saimo`,
descompacte (`unzip aurora-neon.saimo -d meu-tema`), edite o `tema.json` e os arquivos, e
zipe de novo (B.6). Nada é criptografado nem compilado: `.saimo` é um ZIP.

### B.2 Ferramentas

Já vêm no Mac/Linux ou instalam em um comando: `ffmpeg` (vídeo e som), `magick`
(ImageMagick: imagens), `zip`, Python 3 e Node. Não precisa de biblioteca extra; Pillow
pode não existir, use `magick` ou `sips` (Mac).

### B.3 Fluxo de trabalho (siga nesta ordem)

1. **Estilo e paleta** antes de tudo: 2 a 4 cores, 1 cor de destaque, claro ou escuro.
2. **Gere o `tema.json` por script** (Python ou Node escrevendo um dicionário) em vez de
   digitar JSON na mão: fica fácil mudar uma cor e regerar. Guarde o script.
3. **Arte**: fundo 1920×1080 e 1080×1920, ícones 96×96, partículas ≤ 64×64, capa 1280×720.
4. **Vídeo e sons** (B.4).
5. **Valide** (B.5). Corrija até `erros: []`.
6. **Veja no app** (o validador não vê estética): `Testar um tema baixado` (Ajustes →
   Temas) ou o validador online. Confira Início, Ao vivo, Filmes, Busca, Detalhes, Ajustes.
7. **Zipe** (B.6) e publique (20.5).

### B.4 Receitas que funcionam

**Fundo em imagem** (aurora, nebulosa: `plasma` + desfoque + degradê de cor):

```bash
magick -seed 11 -size 1920x1080 plasma:fractal -blur 0x35 -colorspace gray -auto-level \
  -sigmoidal-contrast 14,58% -motion-blur 0x135+90 -auto-level \
  \( -size 1x256 gradient:"#000000-#6D28D9" \( -size 1x256 gradient:"#6D28D9-#22D3EE" \) -append \) \
  -clut fundo.png && magick fundo.png -quality 82 imagens/fundo.jpg
```

Repita com outra `-seed` e cores e componha com `-compose screen` para várias camadas.
Para o celular em pé troque por `1080x1920`. Mantenha < 600 KB (`-quality 78` ou menos).

**Vídeo de fundo** (≤ 15 s, ≤ 1280×720, ≤ 4 MB, sem áudio). Gere pouco e faça **ida e
volta** para o loop não dar salto (ver a parte `reverse`/`concat`):

```bash
ffmpeg -f lavfi -i "color=c=black:s=640x360:r=24:d=7" \
  -vf "format=gbrp,geq=r='255*...':g='255*...':b='255*...',gblur=sigma=1.6,scale=1280:720" \
  -c:v libx264 -crf 28 -pix_fmt yuv420p -an a.mp4
ffmpeg -i a.mp4 -filter_complex "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1" \
  -c:v libx264 -crf 28 -pix_fmt yuv420p -an -movflags +faststart videos/fundo.mp4
```

`geq` aceita uma fórmula por pixel com `X`, `Y`, `W`, `H` e `T` (tempo): é assim que se faz
aurora, ondas e plasma sem baixar nada. Sempre confira com `ffprobe` (duração e tamanho).

**Sons** (≤ 60 KB e ≤ 1,5 s cada; ofereça `.ogg` e `.m4a`, o iPhone/Mac preferem `.m4a`):

```bash
ffmpeg -f lavfi -i "aevalsrc='0.28*sin(2*PI*660*t)*exp(-t*22)':d=0.22:s=44100" \
  -af "lowpass=f=9000,afade=t=out:st=0.19:d=0.03" -c:a libvorbis -q:a 3 sons/clique.ogg
ffmpeg -i sons/clique.ogg -c:a aac -b:a 64k sons/clique.m4a
```

Notas: `foco` curto e agudo (0,12 s), `clique` com duas notas, `erro` grave, `sucesso` com
quatro notas subindo. Sons `.m4a` não citados no `tema.json` geram aviso, mas não quebram.

**Ícones coloridos**: PNG 96×96 com transparência, e no `tema.json`
`"icones": { "menu.inicio": { "arquivo": "icones/inicio.png", "colorido": true } }`
(a chave é a do catálogo da seção 23; o valor também aceita `"material:movie_filter"` ou
`{ "material": "graphic_eq", "cor": "@secundaria" }`).
Sem `colorido`, o app pinta o ícone na cor do tema.

**Cometa/estrela passante**: um PNG com o cometa em `imagens/cometa.png` e, em
`efeitosFundo`, `{ "efeito": "passante", "imagem": "imagens/cometa.png", "direcao": "direita",
"intervalo": [28, 52], "altura": [0.08, 0.28], "tamanho": 14, "rastro": 0.7 }`.
**Não ponha `texto`** no passante: o texto aparece escrito no céu.

### B.5 Validar

- Online: `saimo-tv.com.br/temas/validar` (arraste o `.saimo`).
- Por script (Node): carregue `saimo-tema.js` e chame `SaimoTema.validar(arquivosEmBase64)`;
  devolve `{ ok, erros, avisos }`. Exemplo pronto no repositório: `ios/Recursos/Tema/`.
- Meta: `ok: true`, `erros: []`. Avisos só os que você entende (ex.: "arquivo não usado").

### B.6 Zipar

```bash
cd meu-tema && zip -q -X -r ../meu-tema.saimo tema.json previa imagens icones particulas fontes sons videos
```

Zipe o **conteúdo**, não a pasta. Dê só o nome das pastas que existem.

### B.7 Limites que o validador impõe (e quase ninguém lê)

| Onde | Limite | Se passar |
|---|---|---|
| `etiquetas` | até 6, só as da lista da seção 4.1 | erro |
| `efeitosFundo` (raiz) | **até 3** efeitos | erro. Para mais, ponha em `telas.<tela>.efeitosFundo` (até 3 cada) |
| `efeitosBotao` | **até 12** | erro. Junte botões no mesmo efeito (`botoes: [...]`) |
| Partículas somadas por tela | ≤ 120; com vídeo de fundo, ≤ 40 | erro / aviso "pode pesar em TV Box" |
| Texto trocado | no máximo o `max` da chave no catálogo (seção 22). Ex.: `escolha.bomDia` 12, `escolha.boaTarde` e `escolha.boaNoite` 15 | texto é cortado/recusado |
| `tema.json` | 256 KB | erro |
| `.saimo` | 8 MB (use ≤ 3 MB se puder) | erro |
| Imagem de fundo | 600 KB; ≤ 1920×1080 | erro |
| Ícone | 96×96, ≤ 24 KB | erro |
| Partícula | ≤ 64×64, ≤ 16 KB | erro |
| Som | ≤ 60 KB, ≤ 1,5 s | erro |
| Vídeo | ≤ 4 MB, ≤ 15 s, ≤ 1280×720 | erro |
| Piscar | ≤ 3 vezes por segundo | erro |

### B.8 Armadilhas (já aconteceram)

1. **Idioma do tema** só aceita `pt-BR`, `en`, `es`.
2. **Não adicione o ícone/logo do Saimo** nem tente trocá-lo: não pode.
3. **Neve acumulada (`acumulo`) fica em cima dos menus** quando `em` inclui `menu`. Use só
   em tema de neve; em tema espacial, deixe de fora.
4. **O bloco `foco` vale também no Windows/Linux** (cor, largura, brilho e aumento). No Roku
   só a cor muda.
5. **Mac e Windows não usam todas as chaves de texto** (ex.: saudações no Windows). O
   tema continua válido; só não aparece nesses apps.
6. **Vídeo de fundo não roda em todo lugar** (tabela 2.2): Vega e Roku
   usam a imagem `fundo`; Fire OS, Samsung e LG só rodam o vídeo no Início e com 2 GB de
   memória. **Sempre ponha também uma imagem `fundo`.** O Roku ainda só pulsa nos botões.
7. **Ao trocar de tema, nada do anterior pode ficar**: se o tema só muda cor, não
   precisa listar o resto. O app descarta tudo ao trocar.
8. **Nome pessoal**: antes de publicar, procure o seu nome real nos arquivos
   (`grep -ri seunome meu-tema/`). Fontes e imagens às vezes trazem autor nos metadados.
9. **Direitos**: só use imagens, fontes e sons que você criou ou tem licença (20.5).
10. **Teste em tela pequena e em TV**: textos longos estouram em celular; vídeo e vidro
    pesam em TV Box de 2 GB (o aparelho fraco ganha `aparelhos.fraco`, seção 16).

### B.9 O que o Aurora Neon prova

Um só `tema.json` usou: paleta e gradiente, 3 fontes, textos renomeados, ícones
arredondados com 3 próprios coloridos, fundo em imagem e **vídeo**, layout por seção,
4 materiais de vidro, efeitos de fundo por tela, 12 efeitos de botão, foco animado,
transições, 8 sons, abertura, controle remoto e versão leve para aparelho fraco. Se você
precisa de mais, o limite é a lista da seção 2.2, não a vontade da IA.

---

## 1. O que é um tema

Um tema muda a **aparência** do Saimo TV: cores, fontes, textos, ícones, fundos, formato
das listas, materiais (como o vidro líquido), efeitos animados e sons. Ele **não muda o
que o app faz**: não adiciona canais, não abre sites, não roda programas.

- Um tema é **um único arquivo** terminado em **`.saimo`**.
- O **mesmo arquivo** funciona nos 12 apps e no site. Cada app usa o que consegue e
  troca o resto por uma alternativa parecida (a seção 2 diz qual).
- Um tema **só precisa ter o que muda**. O que não estiver no arquivo fica como no
  tema padrão do Saimo.
- O tema vale **por perfil**: cada perfil da casa pode ter o seu.
- O tema também vale no **Saimo Connect**: a tela de controle remoto e de conexão no
  celular, e o aviso de conexão na TV (seção 15.1). Aplicou no celular, o Saimo oferece
  **aplicar também na TV conectada**.
- Quem tem Conta Saimo vê o mesmo tema em todos os aparelhos (a conta guarda qual tema
  é, não o arquivo; cada aparelho baixa da galeria ou recebe pelo Connect).

### 1.1 Onde ficam os temas no app

**Ajustes → Temas**, com três abas:

| Aba | O que tem |
|---|---|
| **Instalados** | Temas no aparelho. Aplicar, ver prévia, apagar. Sempre tem "Padrão do Saimo" (não pode ser apagado) |
| **Galeria** | Temas da comunidade: prévia, estrelas (1 a 5), número de avaliações, autor, tamanho, em quais aparelhos funciona tudo. Busca, filtros (mais bem avaliados, novos, Natal, escuro, claro…) |
| **Importar** | Abrir arquivo `.saimo` do aparelho, colar um link, ou receber do celular pelo Saimo Connect (TVs e Roku) |

Ao aplicar, o app mostra uma **prévia de 15 segundos** com o botão "Manter tema". Se a
pessoa não confirmar (por exemplo, porque o tema deixou a tela ilegível), o app volta
sozinho ao tema anterior.

**Saída de emergência:** segurar **Voltar por 5 segundos** na tela de Ajustes (TV e
Roku), ou tocar 5 vezes no número da versão em Ajustes → Sobre (celular, computador e
site), volta para o tema padrão.

---

## 2. Os 12 apps e o que cada um aceita

### 2.1 Os 12 apps

| # | App | Aparelhos | Tecnologia de tela |
|---|---|---|---|
| 1 | **TV Box** (foco) | Android TV, TV Box, Google TV, Chromecast | Android nativo |
| 2 | **Celular Android** (foco) | Celulares e tablets Android | Android nativo |
| 3 | **Fire TV (Fire OS)** | Fire TV Stick antigos, Fire TV Cube | Android nativo (mesmo código do TV Box) |
| 4 | **Fire TV (Vega OS)** | Fire TV Stick novos (Vega) | React Native |
| 5 | **iPhone / iPad** | iOS e iPadOS | SwiftUI |
| 6 | **Mac** | macOS | SwiftUI |
| 7 | **Windows** | Windows 10/11 | egui (Rust) |
| 8 | **Linux** | Linux | egui (Rust) |
| 9 | **Roku** | Roku TV e Roku Stick | SceneGraph (BrightScript) |
| 10 | **Samsung** | Smart TVs Samsung (Tizen) | Web (HTML/CSS) |
| 11 | **LG** | Smart TVs LG (webOS) | Web (HTML/CSS) |
| 12 | **Site** | Navegador (saimo-tv.com.br) | Web (React) |

### 2.2 Tabela de compatibilidade

Legenda: **✅** completo · **🟡** parcial (com a alternativa indicada) · **❌** não aparece
(o app usa a alternativa indicada).

| Recurso | TV Box | Celular | Fire OS | Vega | iPhone | Mac | Win | Linux | Roku | Samsung | LG | Site |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cores, gradientes | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹ | ✅ | ✅ | ✅ |
| Fontes próprias | ✅ | ✅ | ✅ | ❌²⁹ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Trocar textos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ícones (imagem própria) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ícones Material pelo nome | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡² | ✅ | ✅ | ✅ |
| Imagem de fundo | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Vídeo de fundo | ✅ | ✅ | 🟡³ | ❌⁴ | ✅ | ✅ | ✅ | ✅ | ❌⁴ | 🟡³ | 🟡³ | ✅ |
| Menu em outro lugar (`menu.lugar`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡²⁰ | ✅ | ✅ | ✅ |
| Cartões próprios (proporção, largura, espaços, caixa) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡²¹ | ✅ | ✅ | ✅ |
| Colunas (`colunas`) e grade em lista | ✅ | 🟡²² | ✅ | ❌²³ | ✅ | ✅ | ✅ | ✅ | ❌²³ | ❌²³ | ❌²³ | ✅ |
| Canais do Ao vivo em cartões | ❌²⁴ | ✅ | ❌²⁴ | ❌²⁴ | ✅ | ❌²⁴ | ❌²⁴ | ❌²⁴ | ❌²⁴ | ❌²⁴ | ❌²⁴ | ✅ |
| Ao vivo em painéis (`layout.aoVivo`) | ✅ | 🟡³² | ✅ | ✅ | 🟡³² | ✅ | ✅ | ✅ | 🟡³³ | ✅ | ✅ | 🟡³² |
| Barras de progresso (`barras`) | ✅ | ✅ | ✅ | 🟡²⁵ | ✅ | ✅ | ✅ | ✅ | 🟡²⁵ | ✅ | ✅ | ✅ |
| Botões dos players (`barras` › `botoes`) | ✅ | ✅ | ✅ | 🟡²⁶ | ✅ | ✅ | ✅ | ✅ | 🟡²⁶ | ✅ | ✅ | ✅ |
| Botão "Pular abertura" (`barras` › `pular`) | ✅ | ✅ | ✅ | ❌²⁸ | ✅ | ✅ | ✅ | ✅ | 🟡²⁸ | ❌²⁸ | ❌²⁸ | ✅ |
| Enfeite nas fotos do elenco (`enfeites`) | ✅ | ✅ | ✅ | ❌²⁷ | ✅ | ✅ | ✅ | ✅ | 🟡²⁷ | ✅ | ✅ | ✅ |
| Cantos, sombras, bordas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡⁵ | ✅ | ✅ | ✅ |
| Vidro líquido (desfoque real) | 🟡⁶ | 🟡⁶ | 🟡⁶ | 🟡⁷ | ✅⁸ | ✅⁸ | 🟡⁷ | 🟡⁷ | 🟡⁷ | 🟡⁹ | 🟡⁹ | ✅ |
| Efeito de fundo (partículas) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹⁰ | 🟡¹¹ | 🟡¹¹ | ✅ |
| Figura que passa (`passante`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹⁰ | ✅ | ✅ | ✅ |
| Partícula com imagem própria | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹⁰ | ✅ | ✅ | ✅ |
| Efeito ao clicar (fogo, neve…) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌¹² | 🟡¹¹ | 🟡¹¹ | ✅ |
| Acúmulo (neve em cima dos itens) | ✅ | ✅ | ✅ | 🟡¹⁹ | ✅ | ✅ | 🟡¹⁹ | 🟡¹⁹ | 🟡¹⁹ | 🟡¹⁹ | 🟡¹⁹ | ✅ |
| Efeito de foco (TV) | ✅ | — | ✅ | ✅ | — | — | ✅ | ✅ | 🟡¹³ | ✅ | ✅ | — |
| Transições de tela | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹⁴ | 🟡¹⁴ | 🟡¹⁴ | ✅ | ✅ | ✅ |
| Sons de clique/foco | ✅ | ✅ | ✅ | ❌²⁹ | 🟡²⁹ | 🟡²⁹ | ✅ | ✅ | ❌²⁹ | ✅ | ✅ | 🟡¹⁵ |
| Saimo Connect: controle no celular | — | ✅ | — | — | ✅ | — | — | — | — | — | — | — |
| Saimo Connect: aviso/pareamento na TV | ✅ | — | ✅ | ✅ | — | — | — | — | 🟡¹⁸ | ✅ | ✅ | — |
| Receber tema do celular pelo Connect | ✅ | — | ✅ | ✅ | — | — | — | — | ✅ | ✅ | ✅ | — |
| Imagem de abertura | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡¹⁶ | ✅ | ✅ | ✅ |
| Ícone do app na tela inicial | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ | ❌¹⁷ |

**Notas (as alternativas que o app usa):**

1. **Roku:** gradiente vira imagem gerada na hora de instalar (o Roku não desenha
   gradiente); gradiente com mais de 3 cores usa só a primeira e a última.
2. **Roku:** só os ícones Material que vêm dentro do app (lista na seção 23.3). Nome fora
   da lista: usa o ícone padrão do Saimo.
3. **Fire OS, Samsung, LG:** vídeo de fundo só na tela Início e só em aparelhos com 2 GB de
   memória ou mais. Nos outros, usa a imagem `fundo` (obrigatório ter uma) — mesmo caso
   dos aparelhos com pouca memória no TV Box.
4. **Vega, Roku:** sem vídeo de fundo. Usa a imagem `fundo`.
5. **Roku:** cantos arredondados vêm de máscara pronta (4, 8, 12, 16, 24 px: usa o mais
   perto); sem sombra; borda só reta ou arredondada pela mesma máscara.
6. **Android (TV Box, celular, Fire OS):** desfoque real só no Android 12 ou mais novo.
   Antes disso (a maioria dos TV Box), o vidro vira **vidro fosco simulado**: cor
   translúcida + brilho na borda + leve granulado. Parece vidro, sem desfocar o fundo.
7. **Vega, Roku:** sempre vidro fosco simulado (nota 6). **Windows, Linux:** o vidro mostra a
   imagem de fundo do tema já borrada; não borra as capas que passam por trás.
8. **iPhone e Mac:** no iOS/macOS 26 ou mais novo usa o **Liquid Glass nativo** da Apple
   (refração real). Em versões anteriores, desfoque comum (material translúcido).
9. **Samsung e LG:** desfoque real só em TVs de 2021 em diante (navegador com
   `backdrop-filter`). TVs mais antigas: vidro fosco simulado.
10. **Roku:** no máximo **15 partículas** na tela, só nos menus (nunca durante o vídeo),
    só movimento em linha reta (sem rodopio nem vento). Partícula própria precisa de PNG.
    Roku de entrada (Express, LE) mostra no máximo 8.
11. **Samsung e LG:** TVs anteriores a 2020 recebem metade das partículas e sem brilho
    (glow).
12. **Roku: botões não aceitam efeitos** (fogo, neve, confete ao clicar). O botão só dá um
    **pulso de cor** (aumenta e volta, na cor `primaria`).
13. **Roku:** do foco vale só a cor da borda. Sem aumentar, brilho nem pulsar.
14. **Windows, Linux, Roku:** transições trocadas por esmaecer (fade) simples.
15. **Site:** o navegador só toca som depois do primeiro clique da pessoa na página.
16. **Roku:** a abertura do canal (splash) é fixa pela loja do Roku. A imagem do tema
    aparece logo depois, na tela de perfis.
17. **Nenhum app troca o próprio ícone na tela inicial do aparelho** por tema. Os sistemas
    não permitem (ou só permitem ícones que já vêm dentro do app).
18. **Roku:** o aviso de conexão do Connect usa as cores e os textos do tema, sem
    vidro e sem efeitos.
19. **Vega, Windows, Linux, Samsung/LG:** a neve acumula em cima dos itens e cai ao
    clicar, mas os flocos do fundo não pousam (`pousar` = 0). Samsung/LG de 2020 em
    diante pousam normalmente.

20. **Roku:** o menu fica no topo na tela Ao vivo (a janela do vídeo tem lugar fixo), menos com
    `layout.aoVivo` em painéis: aí o menu é o painel `menu`. A caixa
    tem um só raio de canto pronto (`cantos` menor que 4 = reta) e gradiente vira a primeira cor.
21. **Roku:** cantos são retos (`cantos` menor que 3), os de sempre ou `circulo`; sem sombra;
    o véu de `mostrarTitulo: "sobre"` é liso, sem degradê.
22. **Celular Android:** as fileiras seguem as medidas do cartão; `colunas` vale nas grades
    ("Ver tudo") e no Ao vivo em cartões, até 4.
23. **Vega, Roku, Samsung, LG:** esses apps só têm fileiras, não têm grade: `colunas` e
    `modo: "lista"` não mudam nada. Proporção, largura, espaços e caixa valem.
24. Nesses apps a lista do Ao vivo fica ao lado do vídeo e continua em linhas (para mudá-la, use
    `layout.aoVivo`, 9.11). Os **cartões de
    canal** do Início e dos Favoritos seguem as medidas de `aoVivo`.
25. **Vega:** a barra aparece no player de filmes e séries; no Ao vivo valem o `painel` atrás do
    cartão do canal e o `selo`. **Roku:** cor, altura, borda, marcador (`circulo`, `quadrado`,
    `estrela`, `coracao`, `imagem`), tempo, `painel` (a imagem fica com cantos retos), `selo` e a
    primeira figura parada; sem brilho, animação nem efeito na ponta.
26. **Roku e Vega:** não há fileira de botões no player; muda só o ícone de tocar/pausar (13.4).
27. **Vega:** a tela de detalhes não mostra o elenco. **Roku:** o enfeite não gira.
28. **Samsung, LG, Vega:** ainda não têm o botão na tela. **Roku:** cor, borda, nome, tamanho e lugar;
    sem imagem, halo nem movimento, e o canto é sempre o de pílula.
29. **Vega:** sem fontes próprias e sem sons. **Roku:** sem sons. **iPhone, Mac:** só o som de clique.
30. **Leitura garantida:** janelas (sinopse, menus, avisos) têm sempre uma base opaca, mesmo com
    material `vidroLiquido` ou `transparente`. No Roku, fora do Início, a imagem de fundo é
    escurecida até sobrar 35% dela, contando o `escurecer` do tema.
31. **Capas deitadas:** com proporção larga nos `filmes` (1,2 ou mais), os apps trocam a capa em pé
    pela imagem deitada do título. Título sem imagem deitada continua com a capa, cortada.
32. **Tela em pé (celular, site estreito):** não cabem cinco colunas. Vídeo, categorias e canais ficam
    um embaixo do outro, cada um com a caixa do seu painel; borda e cantos pela metade. Com o celular
    deitado, os painéis abrem inteiros sobre o player pelo botão **Canais**.
33. **Roku:** gradiente e brilho viram imagem feita na hora; os cantos usam a máscara mais perto (nota 5).

> **Para a IA:** sempre que o usuário escolher algo com 🟡 ou ❌, diga em uma frase o que
> aparece no lugar. Exemplo: *"No Roku os botões não aceitam efeitos; lá o botão só pisca
> na sua cor principal."*

### 2.3 O que acontece com o que o app não entende

- Campo desconhecido (de uma versão mais nova do formato): **ignorado**.
- Valor fora do permitido (ex.: 500 partículas): **cortado para o limite** (ex.: 120).
- Arquivo de imagem que falta: usa o padrão daquela peça e avisa na prévia.
- Tema que pede versão mais nova do app (`appMinimo`): o app avisa "Atualize o Saimo
  para usar este tema" e não aplica.

---

## 3. Estrutura do arquivo `.saimo`

### 3.1 Pastas

Um `.saimo` é um **arquivo ZIP renomeado**. Dentro dele:

```
meu-tema.saimo  (ZIP)
├── tema.json                ← obrigatório, na raiz
├── previa/
│   ├── capa.jpg             ← obrigatório para a galeria: 1280×720
│   ├── tv.jpg               ← opcional: print do tema numa TV, 1920×1080
│   └── celular.jpg          ← opcional: print no celular em pé, 1080×1920
├── imagens/                 ← fundos, logos, máscaras, texturas
│   ├── fundo.jpg
│   ├── fundo-celular.jpg
│   └── abertura.png
├── icones/                  ← ícones próprios (PNG 96×96)
│   ├── aovivo.png
│   └── filmes.png
├── particulas/              ← imagens de partículas (PNG 64×64 ou menor)
│   └── floco.png
├── fontes/                  ← .ttf ou .otf
│   └── titulo.ttf
├── sons/                    ← .ogg (todos) + .m4a (Apple) opcionais
│   ├── foco.ogg
│   └── clique.ogg
└── videos/                  ← opcional, só fundo
    └── fundo.mp4
```

Os nomes das pastas são fixos. Os nomes dos arquivos dentro delas são livres, desde que:
só letras minúsculas sem acento, números, `-` e `_`; terminando na extensão certa; sem
espaços; até 40 caracteres.

### 3.2 Formatos aceitos

| Pasta | Formatos | Observação |
|---|---|---|
| `imagens/`, `previa/` | `.jpg`, `.png`, `.webp` | WebP é menor; o Roku recebe uma cópia em JPG/PNG feita pela galeria. Figura do `passante`: PNG transparente até 800×300 |
| `icones/`, `particulas/` | `.png` | Fundo transparente. SVG **não** é aceito (vários apps não desenham SVG) |
| `fontes/` | `.ttf`, `.otf` | Fontes com licença que permita distribuir (ex.: Google Fonts, OFL) |
| `sons/` | `.ogg` (obrigatório se tiver som), `.m4a` (opcional, mesmo nome) | iPhone/Mac usam o `.m4a` se houver; senão convertem o `.ogg` ao instalar |
| `videos/` | `.mp4` (H.264, sem áudio) | Ver seção 8.4 |

Qualquer outro arquivo (`.js`, `.html`, `.exe`, `.apk`, `.svg`, `.gif`, `.zip` dentro do
zip…) faz o tema ser **recusado**.

### 3.3 Limites de tamanho

| Item | Limite |
|---|---|
| Arquivo `.saimo` inteiro | **8 MB** (recomendado: até 3 MB) |
| Conteúdo descompactado | 20 MB |
| Número de arquivos | 200 |
| `tema.json` | 256 KB |
| Cada imagem de fundo | 600 KB, até 1920×1080 (ou 1080×1920 em pé) |
| Cada ícone | 24 KB, exatamente 96×96 (ou 192×192 para `@2x`) |
| Cada partícula | 16 KB, até 64×64 |
| Cada fonte | 1 MB, no máximo 3 fontes |
| Cada som | 60 KB, até 1,5 segundo |
| Vídeo de fundo | 4 MB, até 15 segundos, até 1280×720, 24–30 fps |

### 3.4 Como zipar

- Compressão ZIP comum (Deflate) ou sem compressão. Sem senha, sem dividir em partes.
- O `tema.json` precisa estar **na raiz** do zip, não dentro de uma pasta. Erro mais comum:
  zipar a pasta `meu-tema/` em vez do **conteúdo** dela.
- Depois de zipar, renomeie `meu-tema.zip` para `meu-tema.saimo`.

---

## 4. O `tema.json`, campo por campo

O `tema.json` é JSON comum, em UTF-8. Todas as chaves são em português, sem acento, em
`camelCase`. Só `formato`, `id`, `nome`, `autor` e `versao` são obrigatórios.

### 4.1 Identidade

```json
{
  "formato": 1,
  "id": "natal-neve-azul",
  "nome": "Natal Azul",
  "autor": "Gabi",
  "versao": "1.0.0",
  "descricao": "Neve caindo, vidro azul e ícones de presente.",
  "idioma": "pt-BR",
  "etiquetas": ["natal", "escuro", "neve"],
  "appMinimo": "3.9.0",
  "base": "escuro",
  "licenca": "CC-BY-4.0"
}
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `formato` | sim | Sempre `1` nesta versão do documento |
| `id` | sim | 3 a 40 caracteres: minúsculas, números e `-`. Único na galeria. Não muda entre versões do mesmo tema |
| `nome` | sim | 1 a 30 caracteres |
| `autor` | sim | 1 a 30 caracteres (apelido; a galeria mostra o nome da Conta Saimo de quem enviou) |
| `versao` | sim | `X.Y.Z`. Subir a cada envio para a galeria |
| `descricao` | não | Até 140 caracteres |
| `idioma` | não | `pt-BR` (padrão), `en`, `es`. Afeta só os textos trocados |
| `etiquetas` | não | Até 6, de: `natal`, `ano-novo`, `carnaval`, `pascoa`, `halloween`, `junino`, `inverno`, `neve`, `futebol`, `espaco`, `natureza`, `oceano`, `neon`, `minimalista`, `retro`, `anime`, `games`, `kids`, `escuro`, `claro`, `colorido`, `vidro`, `animado`, `acessivel` |
| `appMinimo` | não | Versão mínima do Saimo. Padrão: a primeira com temas |
| `base` | não | Ponto de partida: `escuro` (padrão do Saimo), `claro`, `amoled` (preto puro), `alto-contraste`. O tema só sobrescreve o que mudar |
| `licenca` | não | Licença do tema. Padrão na galeria: `CC-BY-4.0` |

### 4.2 Blocos do tema

Depois da identidade, o `tema.json` tem estes blocos (todos opcionais):

| Bloco | O que muda | Seção |
|---|---|---|
| `cores` | Paleta | 5 |
| `tipografia` | Fontes, tamanhos, pesos | 5.4 |
| `textos` | Qualquer texto do app | 6 |
| `icones` | Qualquer ícone | 7 |
| `fundos` | Fundo de cada tela | 8 |
| `layout` | Cartões, listas, colunas, formas | 9 |
| `materiais` | Vidro líquido e superfícies | 10 |
| `efeitosFundo` | Partículas no fundo | 11 |
| `efeitosBotao` | Efeitos ao clicar/focar | 12 |
| `acumulo` | Neve acumulada em cima dos itens | 12.6 |
| `foco` | Aparência do item focado (TV) | 13.1 |
| `animacoes` | Transições e velocidade | 13.2 |
| `enfeites` | Enfeite e aro nas fotos do elenco | 12.7 |
| `barras` | Barras de progresso do player, do ao vivo e dos cartões, e os botões do player | 13.3 e 13.4 |
| `sons` | Sons de interface | 14 |
| `telas` | Exceções por tela | 15 |
| `controleRemoto` | Controle do Saimo Connect no celular | 15.1 |
| `aparelhos` | Exceções por tipo de aparelho | 16 |

---

## 5. Cores e tipografia

### 5.1 Como escrever uma cor

| Jeito | Exemplo | Observação |
|---|---|---|
| Hexadecimal | `"#1E40AF"` | 6 dígitos |
| Hexadecimal com transparência | `"#1E40AFCC"` | Os 2 últimos são a opacidade (`00` invisível, `FF` sólido) |
| Referência a outra cor do tema | `"@primaria"` | Usa a cor `primaria` já definida |
| Referência com opacidade | `"@primaria/40"` | `primaria` com 40% de opacidade |
| Gradiente | `{ "gradiente": ["#0F172A", "#1E3A8A"], "angulo": 135 }` | 2 a 4 cores. `angulo` em graus (0 = de baixo para cima, 90 = da esquerda para a direita). Opcional: `"tipo": "radial"` |

Nomes de cor ("azul") **não** são aceitos no arquivo. A IA converte para hexadecimal.

**Atenção ao ângulo.** No menu (`layout.menu.fundo`), nos cartões (`cartao.fundo`) e nas barras
(`barras`) a conta é outra: `0` = da esquerda para a direita, **`90` = de cima para baixo**.

### 5.2 Paleta (`cores`)

```json
"cores": {
  "primaria":        "#38BDF8",
  "primariaTexto":   "#04121F",
  "secundaria":      "#A78BFA",
  "fundo":           "#050B18",
  "superficie":      "#0E1A33",
  "superficieAlta":  "#16264A",
  "texto":           "#F1F5F9",
  "textoSecundario": "#94A3B8",
  "textoDesativado": "#64748B",
  "borda":           "#FFFFFF1F",
  "foco":            "@primaria",
  "selecao":         "@primaria/25",
  "sucesso":         "#22C55E",
  "aviso":           "#F59E0B",
  "erro":            "#EF4444",
  "aoVivo":          "#EF4444",
  "progresso":       "@primaria",
  "progressoFundo":  "#FFFFFF33",
  "sobreposicao":    "#000000B3",
  "estrela":         "#FACC15"
}
```

| Cor | Onde aparece |
|---|---|
| `primaria` | Botões principais, abas ativas, destaques, links, barra de progresso |
| `primariaTexto` | Texto e ícone em cima da cor `primaria` |
| `secundaria` | Etiquetas, chips, segundo destaque |
| `fundo` | Fundo geral das telas (quando não há imagem) |
| `superficie` | Cartões, linhas de lista, menus, painéis |
| `superficieAlta` | Janelas, menus suspensos, painéis por cima de outros |
| `texto` | Texto principal |
| `textoSecundario` | Legendas, descrições, horários |
| `textoDesativado` | Itens indisponíveis |
| `borda` | Divisórias e contornos |
| `foco` | Contorno/brilho do item focado (TV) |
| `selecao` | Fundo do item selecionado |
| `sucesso`, `aviso`, `erro` | Mensagens e a verificação de conexão |
| `aoVivo` | Selo "AO VIVO" e o ponto vermelho |
| `progresso`, `progressoFundo` | Barras de progresso e "continuar assistindo" |
| `sobreposicao` | Escurecimento atrás de janelas e sobre o vídeo |
| `estrela` | Estrelas da galeria de temas |

Qualquer cor pode ser um gradiente, **menos** `texto`, `textoSecundario`,
`textoDesativado`, `primariaTexto` e `foco` (precisam ser cor sólida para ficarem
legíveis em todos os apps).

### 5.3 Contraste obrigatório

O validador **recusa** o tema se:

- `texto` sobre `fundo` ou sobre `superficie` tiver contraste menor que **4,5:1**;
- `primariaTexto` sobre `primaria` tiver contraste menor que **4,5:1**;
- `foco` sobre `fundo` tiver contraste menor que **3:1** (quem usa controle remoto precisa
  ver onde está).

Com imagem de fundo, o app aplica a `sobreposicao` por baixo dos textos para garantir
legibilidade (ver 8.2, `escurecer`).

### 5.4 Tipografia (`tipografia`)

```json
"tipografia": {
  "fontes": {
    "titulo": "fontes/titulo.ttf",
    "texto":  "embutida:inter"
  },
  "escala": 1.0,
  "estilos": {
    "tituloGrande": { "fonte": "titulo", "tamanho": 40, "peso": 700, "espacamento": 0.5 },
    "titulo":       { "fonte": "titulo", "tamanho": 28, "peso": 700 },
    "subtitulo":    { "fonte": "texto",  "tamanho": 20, "peso": 600 },
    "corpo":        { "fonte": "texto",  "tamanho": 16, "peso": 400 },
    "legenda":      { "fonte": "texto",  "tamanho": 13, "peso": 400 },
    "botao":        { "fonte": "texto",  "tamanho": 16, "peso": 600, "maiusculas": false },
    "cartao":       { "fonte": "texto",  "tamanho": 14, "peso": 500 }
  }
}
```

- `fontes`: até 3 apelidos (`titulo`, `texto`, `destaque`) apontando para um arquivo em
  `fontes/` **ou** para uma fonte embutida: `embutida:inter`, `embutida:roboto`,
  `embutida:poppins`, `embutida:montserrat`, `embutida:bebas`, `embutida:nunito`,
  `embutida:mono`. Embutidas não aumentam o tamanho do tema.
- `escala`: 0,85 a 1,3. Multiplica todos os tamanhos. A escala de acessibilidade do
  aparelho/app ainda vale por cima.
- `tamanho` está em **pontos de referência de celular**. Cada app converte (TV de 10 pés
  multiplica por ~1,5; o Roku usa a sua tabela de 1080p). Limites: 10 a 64.
- `peso`: 300, 400, 500, 600, 700, 800. Se a fonte não tiver o peso, usa o mais perto.
- `espacamento` (entre letras, em pontos): −1 a 4. `maiusculas`: só em `botao`, `titulo`
  e `cartao`.
- Fontes **sem acentos do português** são recusadas pelo validador (ele testa
  `ÁÂÃÀÇÉÊÍÓÔÕÚáâãàçéêíóôõú`).

---

## 6. Textos: trocar qualquer texto do app

### 6.1 Como funciona

Cada texto do Saimo tem uma **chave** fixa, igual em todos os apps. O bloco `textos`
troca o texto de cada chave:

```json
"textos": {
  "menu.aoVivo": "Canais",
  "menu.filmes": "Cinema",
  "menu.series": "Maratonas",
  "inicio.continuarAssistindo": "Volta de onde parou 🎄",
  "botao.assistir": "Bora ver",
  "player.aoVivo": "NO AR"
}
```

A lista completa de chaves está na [seção 22](#22-referência-catálogo-de-textos) e, sempre
atualizada, em `https://saimo-tv.com.br/temas/textos.json` (a IA deve preferir esse
arquivo se conseguir abrir links).

### 6.2 Regras

1. **Comprimento:** cada chave tem um limite (coluna "máx." da seção 22). Texto maior é
   cortado com "…" na tela; o validador avisa.
2. **Marcadores:** textos com `{n}`, `{nome}`, `{tempo}` etc. **precisam manter os mesmos
   marcadores**. Ex.: `"busca.resultados": "{n} resultados"` pode virar
   `"{n} achados"`, mas não `"vários achados"`. Faltou marcador: o validador recusa.
3. **Plural:** chaves com plural têm a forma `{ "um": "1 canal", "outros": "{n} canais" }`.
   Só as chaves que a seção 22 mostra com duas formas aceitam isso.
4. **Texto simples:** sem HTML, sem Markdown, sem links. Quebra de linha com `\n` só onde
   a chave permite (coluna "linhas").
5. **Emoji:** permitido em textos (o aparelho desenha com a fonte dele). No **Roku** e em
   TVs antigas alguns emojis aparecem como quadrado; o validador avisa.
6. **Idioma:** um tema pode trazer textos em mais de um idioma:
   ```json
   "textos": { "pt-BR": { "menu.filmes": "Cinema" }, "en": { "menu.filmes": "Movies" } }
   ```
   Sem a subdivisão por idioma, vale para o idioma em `idioma`.
7. **Textos protegidos:** ver 6.3.

### 6.3 Textos protegidos (não mudam)

Para ninguém usar um tema para enganar outras pessoas, estes textos **não podem ser
trocados** (o tema pode mudar a cor e a fonte deles, não as palavras):

| Grupo | Por quê |
|---|---|
| `connect.pin.*`, `connect.aprovar.*`, `connect.tema.pedido` | Ninguém pode disfarçar um pedido de conexão ou de troca de tema |
| `conta.*` que pedem e-mail, senha ou código | Um tema poderia transformar a tela de login em golpe |
| `parental.*` (controle parental) | O controle parental é intocável |
| `kids.pin.*`, `perfil.pin.*` | Mesma razão: segurança das crianças |
| `aviso.legal.*` ("O Saimo é um reprodutor…") | Aviso obrigatório das lojas |
| `aviso.golpe.*` ("o Saimo é gratuito, não pague…") | Protege o usuário de golpes |
| `privacidade.*`, `exclusao.*` | Exigência das lojas |
| `atualizacao.*` | Evita "atualize aqui" falso |
| `tema.emergencia.*`, `tema.previa.*` | É a saída se o tema quebrar a tela |
| Doação/Apoie (`apoie.*`) | Evita trocar o destino de pagamento |

Chave protegida no `tema.json`: o validador **avisa** e o app ignora aquela linha.

---

## 7. Ícones

### 7.1 Três jeitos de trocar um ícone

```json
"icones": {
  "estilo": "arredondado",
  "menu.aoVivo":  "icones/aovivo.png",
  "menu.filmes":  { "arquivo": "icones/filmes.png", "colorido": true },
  "menu.series":  "material:movie_filter",
  "menu.radios":  { "material": "radio", "cor": "@secundaria" }
}
```

| Jeito | Escrever | Quando usar |
|---|---|---|
| Imagem própria | `"icones/nome.png"` | Ícone desenhado. PNG 96×96 transparente |
| Imagem colorida | `{ "arquivo": "...", "colorido": true }` | O app **não** pinta o ícone (mantém as cores do PNG) |
| Ícone Material | `"material:nome"` | Qualquer ícone de [fonts.google.com/icons](https://fonts.google.com/icons) pelo nome (ex.: `live_tv`, `movie`, `star`) |
| Material com cor | `{ "material": "nome", "cor": "#hex" }` | Ícone Material numa cor fixa |

- `estilo` muda **todos** os ícones Material de uma vez: `preenchido` (padrão),
  `contorno`, `arredondado`, `agudo`, `duotom`.
- Ícone sem `"colorido": true` deve ser **branco** (ou de uma cor só): o app pinta na cor
  do contexto (`texto`, `primaria`, `primariaTexto`…).
- Ícone `@2x` (opcional): `icones/aovivo@2x.png` com 192×192. Os apps de tela grande e
  telas de alta densidade usam o `@2x` se existir.
- O tema **não pode usar emoji como ícone** (emojis aparecem diferentes em cada aparelho).
  Em textos, pode (6.2).

### 7.2 Tamanhos

| Ícone | Arquivo | Na tela (aprox.) |
|---|---|---|
| Menu, abas, barra inferior | 96×96 | 24–40 pt |
| Botões do player | 96×96 | 32–48 pt |
| Grandes (tela vazia, erro, conexão) | 192×192 (`@2x` obrigatório) | 96 pt |

A lista de todos os ícones trocáveis está na [seção 23](#23-referência-catálogo-de-ícones).

---

## 8. Fundos: imagem, gradiente e vídeo

### 8.1 Bloco `fundos`

```json
"fundos": {
  "padrao": {
    "imagem": "imagens/fundo.jpg",
    "imagemEmPe": "imagens/fundo-celular.jpg",
    "cor": "#050B18",
    "ajuste": "cobrir",
    "desfoque": 0,
    "escurecer": 0.35,
    "movimento": "paralaxe"
  },
  "inicio":   { "video": "videos/fundo.mp4", "imagem": "imagens/fundo.jpg", "escurecer": 0.5 },
  "ajustes":  { "cor": { "gradiente": ["#050B18", "#0E1A33"], "angulo": 180 } },
  "player":   { "cor": "#000000" }
}
```

| Campo | Valores | Observação |
|---|---|---|
| `imagem` | caminho em `imagens/` | Paisagem 1920×1080 |
| `imagemEmPe` | caminho | Celular em pé, 1080×1920. Sem ela, o app recorta a `imagem` pelo centro |
| `cor` | cor ou gradiente | Usada sem imagem, enquanto a imagem carrega, e em aparelhos que não mostram a imagem |
| `ajuste` | `cobrir` (padrão), `conter`, `repetir` | `repetir` para texturas pequenas |
| `posicao` | `centro`, `topo`, `base`, `esquerda`, `direita` | Onde ancorar o recorte |
| `desfoque` | 0 a 30 | Desfoca a imagem. 🟡 Roku/egui: o app gera a versão desfocada ao instalar |
| `escurecer` | 0 a 0,9 | Camada de `sobreposicao` por cima. **Mínimo automático** garante o contraste de 5.3 |
| `movimento` | `nenhum`, `paralaxe` (mexe de leve com o foco/giroscópio), `zoomLento` (efeito Ken Burns) | Desligado com "Reduzir movimento" |
| `video` | caminho em `videos/` | Só onde 2.2 permite; precisa ter `imagem` também |

### 8.2 Telas que aceitam fundo próprio

`padrao` (todas), `perfis`, `inicio`, `aoVivo`, `guia`, `filmes`, `series`, `radios`,
`eventos`, `busca`, `detalhes`, `favoritos`, `ajustes`, `temas`, `conta`, `player`
(só a cor, atrás do vídeo), `abertura`, `connect` (lista de TVs e conexão, no celular),
`controleRemoto` (controle do Saimo Connect, no celular).

Em `detalhes` (página do filme/série), a capa do título continua sendo o fundo; o tema
controla `escurecer`, `desfoque` e a cor de transição.

### 8.3 Dicas que a IA deve passar ao usuário

- Fundo com muitos detalhes atrapalha ler: prefira imagens escuras, com desfoque ou
  `escurecer` de 0,4 para cima.
- Deixe o "assunto" da foto no centro: em TV o topo e a esquerda ficam cobertos por menus.
- Use a mesma foto em várias telas: cada imagem a mais pesa no tema.

### 8.4 Vídeo de fundo

- MP4 H.264, **sem áudio**, até 1280×720, 24–30 fps, até 15 s, até 4 MB, em loop.
- Só na tela `inicio` nos aparelhos com nota 3 da seção 2.2; nos outros e com "Reduzir
  movimento" ligado, mostra a `imagem`.
- Para quando a pessoa começa a assistir algo; nunca toca por trás do player.

### 8.5 Marca e abertura (`marca`)

```json
"marca": {
  "abertura": { "imagem": "imagens/abertura.png", "fundo": "#050B18", "duracao": 1.2 }
}
```

- **O ícone e o logo do Saimo TV não podem ser trocados por tema.** Um campo `marca.logo`
  é ignorado.
- `abertura.duracao`: 0,5 a 2 segundos. A abertura nunca atrasa o app: se ele já estiver
  pronto, ela some.

---

## 9. Layout: cartões, listas e formatos

### 9.1 Bloco `layout`

```json
"layout": {
  "formaPadrao": {
    "cantos": 16,
    "borda": { "largura": 1, "cor": "@borda" },
    "sombra": "media",
    "espacamento": 12
  },
  "secoes": {
    "aoVivo":  { "modo": "lista" },
    "filmes":  { "modo": "cartoes", "formato": "poster", "tamanho": "medio", "mostrarTitulo": "embaixo" },
    "series":  { "modo": "cartoes", "formato": "paisagem", "tamanho": "grande" },
    "radios":  { "modo": "cartoes", "formato": "quadrado", "tamanho": "pequeno" },
    "busca":   { "modo": "lista" },
    "favoritos": { "modo": "cartoes", "formato": "poster" }
  },
  "menu": { "lugar": "esquerda", "flutuante": true, "alinhamento": "centro", "estilo": "icones-e-texto" }
}
```

### 9.2 Modos de exibição

| `modo` | Como fica |
|---|---|
| `cartoes` | Grade de cartões com capa/logo (padrão de Filmes, Séries) |
| `lista` | Uma linha por item: logo/capa pequena à esquerda, nome, informação extra à direita |
| `fileiras` | Fileiras horizontais por categoria (estilo "prateleiras") |
| `compacto` | Lista sem imagem, só texto (o mais leve; bom para TV Box fraco) |

Seções que aceitam `modo`: `aoVivo`, `filmes`, `series`, `radios`, `eventos`, `busca`,
`favoritos`, `continuar`, `colecoes`, `kids`, `episodios`. A tela **Início** usa
`fileiras` sempre; o tema muda o formato dos cartões de cada fileira com
`"inicio": { "formato": "paisagem" }`.

### 9.3 Cartões

| Campo | Valores |
|---|---|
| `formato` | `poster` (2:3), `paisagem` (16:9), `quadrado` (1:1), `circulo` (só logos/rádios) |
| `tamanho` | `pequeno`, `medio`, `grande` (o app escolhe o número de colunas pelo tamanho da tela) |
| `colunas` | Número fixo (1–10) nas grades. Sem ele, cabem quantas a largura do cartão deixar. Celular limita a 4 |
| `proporcao` | Largura ÷ altura da imagem, de 0,4 a 3 (sobrepõe `formato`). Ex.: 0,67 pôster · 1 quadrado · 1,25 quase quadrado deitado · 1,78 cinema · 2,4 faixa |
| `largura` | Largura do cartão, 80 a 480 (sobrepõe `tamanho`). **136 é o pôster de sempre**: 272 é o dobro. Cada app converte para a tela dele |
| `espacamento` | Espaço entre os cartões, 0 a 48 |
| `espacamentoLinhas` | Espaço entre as linhas da grade ou entre as fileiras, 0 a 64 (sem ele, vale `espacamento`) |
| `alinharTitulo` | `inicio`, `centro`, `fim` |
| `cartao` | A caixa em volta do cartão inteiro (9.8) |
| `mostrarTitulo` | `embaixo`, `sobre` (em cima da imagem, com degradê), `ao-focar`, `nunca` |
| `cantos` | 0–32 (sobrepõe `formaPadrao.cantos`) |

`ao-focar`: na TV o nome aparece com o foco do controle; no computador, com o mouse em cima; no
celular (que não tem foco) o nome não aparece. `sobre`: o nome fica por cima da imagem, sempre em
branco com um véu escuro atrás, para dar para ler em qualquer capa.

Grade com medidas próprias e mais espaço entre as linhas do que entre as colunas:

```json
"filmes": { "proporcao": 0.75, "largura": 160, "colunas": 6, "espacamento": 16, "espacamentoLinhas": 32 }
```

### 9.4 Listas

Para trocar cartões por lista, use `modo`. Os ajustes da tabela são aceitos, mas **ainda não mudam
nada** em nenhum app.

| Campo | Valores |
|---|---|
| `altura` | `baixa`, `media`, `alta` |
| `mostrarLogo` | `true`/`false` |
| `mostrarProgramaAtual` | `true`/`false` (Ao vivo: programa agora, pelo guia) |
| `mostrarNumero` | `true`/`false` (número do canal) |
| `separador` | `linha`, `espaco`, `nenhum` |
| `zebra` | `true`/`false` (linhas alternadas com `superficie` mais clara) |

### 9.5 Menu: em qualquer lugar da tela

```json
"menu": {
  "lugar": "canto-baixo-direita",
  "direcao": "horizontal",
  "alinhamento": "centro",
  "flutuante": true,
  "margem": 18,
  "espacamento": 6,
  "tamanho": "grande",
  "estilo": "icones-e-texto",
  "cantos": 28,
  "fundo": { "gradiente": ["#101828", "#1E293B"], "angulo": 90 },
  "borda": { "largura": 1, "cor": "@primaria/40" },
  "ordem": ["inicio", "filmes", "aoVivo", "busca"],
  "ocultar": ["radios"]
}
```

| Campo | Valores | O que faz |
|---|---|---|
| `lugar` | `topo`, `baixo`, `esquerda`, `direita`, `canto-cima-esquerda`, `canto-cima-direita`, `canto-baixo-esquerda`, `canto-baixo-direita` | Onde o menu fica. **Sem este campo o menu continua no lugar de sempre** do app, e os campos `direcao`, `flutuante`, `alinhamento`, `margem`, `espacamento`, `tamanho`, `cantos`, `fundo` e `borda` não fazem nada |
| `flutuante` | `true`/`false` | `true`: caixa solta, do tamanho das abas, sobre o papel de parede. `false`: barra presa, ocupando a beirada toda. Nos cantos é sempre solta |
| `direcao` | `horizontal`, `vertical` | Só nos cantos: abas deitadas ou em pé (sem ela, em pé). No topo e embaixo são sempre deitadas; dos lados, sempre em pé |
| `alinhamento` | `inicio`, `centro`, `fim` | Onde as abas ficam ao longo da beirada. Nos cantos é o próprio canto |
| `margem` | 0–64 | Distância da beirada da tela (solta: 16 se não disser; na TV nunca menos de 12, porque algumas TVs cortam a borda) |
| `espacamento` | 0–32 | Espaço entre as abas |
| `tamanho` | `pequeno`, `medio`, `grande` | Tamanho das abas |
| `estilo` | `icones`, `texto`, `icones-e-texto` | Ajustes é sempre ícone. Vale também sem `lugar` |
| `cantos` | 0–40 | Cantos da caixa |
| `fundo` | cor ou gradiente | Fundo da caixa. Os nomes das abas precisam ter contraste de 4,5:1 com ele |
| `borda` | `largura` 0–4, `cor` | Contorno da caixa |
| `ordem` | lista de seções | Ex.: `["inicio","filmes","aoVivo","radios","busca"]`. O que falta vai para o fim. Vale também sem `lugar` |
| `ocultar` | lista de seções | Esconde do menu. **Ajustes nunca some** |

**O menu nunca cobre nada.** Ele ocupa uma faixa da beirada e o app arruma as telas no que sobra.
Com vídeo em tela cheia o menu some, como sempre. Todas as funções continuam: as abas, o perfil,
os Ajustes e o relógio vão junto para onde o menu for.

**No controle remoto** a seta na direção do menu leva até ele: esquerda no primeiro cartão com o
menu à esquerda, direita no último com ele à direita, para baixo na última fileira com ele
embaixo. VOLTAR no Início também leva ao menu. Dentro do menu em pé, as setas cima e baixo andam
nas abas.

**Menu diferente por aparelho** (16): o mesmo tema pode ter menu lateral na TV e embaixo no celular:

```json
"layout": { "menu": { "lugar": "esquerda", "flutuante": true } },
"aparelhos": { "celular": { "layout": { "menu": { "lugar": "baixo", "alinhamento": "centro" } } } }
```

O menu é um só para o app inteiro: `telas.X.layout.menu` não muda nada.

> **`posicao` não faz nada.** Era o campo do começo do formato e nenhum app chegou a usar. Temas que
> o têm continuam abrindo iguais, e o validador avisa (`MENU_POSICAO`). Use `lugar`. `recolhido`,
> `densidade` e `formaPadrao.espacamento` também são aceitos e ainda não mudam nada.

### 9.6 Formas (`formaPadrao`)

`cantos` 0–32 · `borda.largura` 0–4 · `sombra`: `nenhuma`, `leve`, `media`, `forte`
(🟡 Roku: sem sombra). Vale para o app todo; `secoes.X.cantos` e `secoes.X.cartao` mandam mais.

### 9.7 Quais seções o tema muda

`filmes` vale para as capas de filmes e séries de todas as telas. `inicio`, `busca` e `favoritos`
são opcionais: sem elas, essas telas seguem `filmes`. `aoVivo` vale para os cartões de canal.
`series` existe para temas antigos; os apps mostram filmes e séries juntos e usam `filmes`.
Cartões de jogo, de categoria, de filtro e de episódio têm desenho próprio e não mudam de forma.

### 9.8 Caixa do cartão (`cartao`)

A moldura em volta do cartão inteiro (imagem e nome):

```json
"filmes": {
  "proporcao": 1.25, "largura": 190, "espacamento": 22, "cantos": 22,
  "mostrarTitulo": "sobre", "alinharTitulo": "centro",
  "cartao": { "fundo": "#13243B", "borda": { "largura": 2, "cor": "@primaria" }, "preenchimento": 6, "sombra": "forte" }
}
```

| Campo | Valores |
|---|---|
| `fundo` | cor ou gradiente |
| `borda` | `largura` 0–6, `cor` |
| `preenchimento` | 0–24: distância entre a moldura e a imagem |
| `sombra` | `nenhuma`, `leve`, `media`, `forte` |

### 9.9 Ordem das fileiras (`fileiras`)

Organiza as fileiras do Início e do On Demand por tipo, por gênero ou na ordem que você preferir:

```json
"layout": {
  "fileiras": {
    "ordem": ["continuar", "terror", "emAlta", "animes"],
    "organizar": "genero",
    "ocultar": ["kids"]
  }
}
```

| Campo | Valores | O que faz |
|---|---|---|
| `organizar` | `tipo`, `genero`, `novidades` | Ordem pronta. `tipo`: Filmes, Séries, Animes, Doramas, Novelas, Kids e depois o resto. `genero`: as fileiras de gênero logo depois de Continuar e Favoritos. `novidades`: Lançamentos e Em alta primeiro |
| `ordem` | lista | Sua ordem. Aceita os grupos abaixo e o **nome** de uma fileira (`"Em alta"`, `"Filmes de ação"` ou só `"ação"`; acento e maiúscula não importam). Com `organizar` junto, a sua lista vem primeiro |
| `ocultar` | lista | Fileiras que somem, pelos mesmos nomes. Categorias, Filtros e Explorar não somem: são o caminho para o acervo inteiro |

Grupos: `continuar`, `favoritos`, `aoVivo`, `categorias`, `filtros`, `explorar`, `colecoes`, `emAlta`,
`lancamentos`, `filmes`, `series`, `animes`, `doramas`, `novelas`, `kids`, `generos` (as de gênero e
as que não são de nenhum outro grupo, como as dos addons).

O que o tema não cita vem depois, na ordem de sempre. No Roku, Categorias e Filtros ficam sempre no
alto do On Demand; no iPhone, o carrossel e Continuar assistindo ficam no alto.

### 9.10 Interfaces prontas para copiar

**Cinema:** menu solto embaixo, capas deitadas grandes, nome só no foco.

```json
"layout": {
  "menu": { "lugar": "baixo", "flutuante": true, "margem": 18, "cantos": 30, "fundo": "#0B1220E6" },
  "secoes": { "filmes": { "formato": "paisagem", "tamanho": "grande", "espacamento": 14, "mostrarTitulo": "ao-focar" } }
}
```

**Trilho de ícones:** barra fina à esquerda e muitas capas pequenas, sem nome.

```json
"layout": {
  "menu": { "lugar": "esquerda", "estilo": "icones", "fundo": "@superficie" },
  "secoes": { "filmes": { "colunas": 8, "tamanho": "pequeno", "espacamento": 8, "cantos": 4, "mostrarTitulo": "nunca" } }
}
```

**Bolhas:** menu no canto e capas redondas.

```json
"layout": {
  "menu": { "lugar": "canto-baixo-direita", "cantos": 32, "fundo": { "gradiente": ["#7C3AED", "#DB2777"], "angulo": 45 } },
  "secoes": { "filmes": { "formato": "circulo", "espacamento": 20, "alinharTitulo": "centro" }, "aoVivo": { "formato": "circulo" } }
}
```

### 9.11 Ao vivo em painéis (`aoVivo`)

Troca a tela Ao vivo por caixas separadas, cada uma no seu lugar. Quem está vendo um canal em tela
cheia aperta **esquerda** no controle e a tela inteira vira isto, com o canal tocando na janela:

```
┌──┐┌──────────┐┌─────────────────┐┌──────────────┐
│  ││TV AO VIVO││Todos os canais  ││              │
│m ││          ││                 ││    vídeo     │
│e ││categorias││ 1 [logo] Canal  ││              │
│n ││          ││   programa ▬▬▬  │└──────────────┘
│u ││          ││ 2 [logo] Canal  │┌──────────────┐
│  ││          ││   programa ▬▬   ││   programa   │
└──┘└──────────┘└─────────────────┘└──────────────┘
```

Para ligar basta `"formato": "paineis"`; todo o resto tem valor de fábrica e usa as cores do tema.
Sem `aoVivo`, ou com `"formato": "padrao"`, fica a tela de sempre.

```json
"layout": { "aoVivo": { "formato": "paineis" } }
```

**Medidas:** pontos de uma TV de **960×540** (1 ponto = 2 pixels em Full HD). Larguras em **% da tela**.

**Onde fica cada caixa**

| Campo | Valores | O que faz |
|---|---|---|
| `ordem` | lista com `menu`, `categorias`, `canais`, `video` | Colunas da esquerda para a direita. Coluna fora da lista **some**. `canais` e `video` sempre existem: se faltarem, vão para o fim |
| `margem` | 0–48 (10) | Distância até a beirada da tela |
| `espaco` | 0–32 (8) | Vão entre as caixas |
| `larguras` | `menu` 3–20 (5), `categorias` 10–32 (18), `canais` 20–55 (34) | O vídeo fica com o que sobra, nunca menos de 30% da tela: se não couber, as outras encolhem por igual |
| `alturaVideo` | 25–100 (em %) | Sem ele, a caixa do vídeo é 16:9. A imagem fica sempre em 16:9, sem distorcer |
| `programa` | `embaixo`, `em-cima`, `oculto` | Onde fica a caixa da programação em relação ao vídeo |

Menu com `larguras.menu` de **12 ou mais** mostra ícone e nome; mais fino, só ícones.

**A aparência das caixas:** `painel` vale para todas; `paineis` muda só uma (`menu`, `categorias`,
`canais`, `video`, `programa`), campo por campo.

| Campo | Valores | O que faz |
|---|---|---|
| `fundo` | cor ou gradiente (`@superficie`) | Cor da caixa |
| `brilho` | 0–100 (0) | Reflexo de vidro na diagonal, no canto de cima à esquerda |
| `borda` | `largura` 0–6 (1), `cor` (`@borda`) | Contorno |
| `cantos` | 0–40 (14) | Arredondado |

**As categorias (`categoria`) e as linhas de canal (`canal`)**

| Campo | `categoria` | `canal` |
|---|---|---|
| `altura` | 20–60 (30) | 40–120 (62) |
| `espaco` | 0–20 (6) | 0–20 (3) |
| `tamanho` (letra) | 10–24 (14) | 12–28 (18) |
| `cantos` | 0–40 (15) | 0–40 (12) |
| `alinhar` | `inicio`, `centro`, `fim` | — |
| `logo` | — | `fundo`, `cantos` 0–40 (9): a caixinha do logo |
| `ocultar` | — | lista com `numero`, `logo`, `programa`, `progresso`, `grupo` |
| `fundo`, `texto`, `borda` | item parado | item parado |
| `atual` | a categoria aberta | o canal que está tocando |
| `foco` | o item em que o controle está | o mesmo |

`atual` e `foco` aceitam `fundo`, `texto` e `borda`. `grupo` é o nome da categoria em cima do nome do
canal; aparece só na linha em foco.

**Escritos**

| Campo | Valores | O que faz |
|---|---|---|
| `textos` | `titulo`, `secundario`, `destaque` | Cores dos títulos; dos números, programas e dicas; e do canal, das barras e do grupo |
| `titulos` | true/false (true) | "TV AO VIVO", "Categorias" e "Todos os canais" |
| `contador` | true/false (true) | Canal atual e total, no alto da lista |
| `dicas` | true/false (true) | As frases no pé de cada caixa |

Para trocar as palavras, use `textos` do tema (seção 6) com as chaves `aovivo.painel`,
`aovivo.categorias`, `aovivo.todosOsCanais`, `aovivo.aSeguir`, `aovivo.guiaDaTela`,
`aovivo.dicaCategorias`, `aovivo.dicaCanais` e `aovivo.dicaPrograma` (22.4). Os ícones do menu são os
`menu.*` da seção 23.1; a ordem e o que some no menu vêm de `layout.menu` (9.5).

**Como se usa em cada aparelho**

| Aparelho | Abrir | Andar | Fechar |
|---|---|---|---|
| TV Box, Fire TV, Vega, Samsung, LG, Roku | esquerda, com o canal em tela cheia | setas; os lados trocam de caixa | passar da última caixa para o lado do vídeo, ou voltar |
| Windows, Linux, Mac | seta esquerda, ou o botão da lista | setas e Enter, ou o mouse | Esc, ou clicar no vídeo |
| Celular deitado | botão **Canais** no player | toque | tocar no vídeo |
| Celular em pé, site estreito | a própria aba Ao vivo | toque | — |

**Receita pronta: painel azul com reflexo.** O tema completo está em
[`painel-azul.saimo`](painel-azul.saimo). Copie as cores e o `aoVivo` e troque o que quiser:

```json
"cores": {
  "primaria": "#38BDF8",
  "primariaTexto": "#04121F",
  "fundo": "#030B1A",
  "superficie": "#0A1F40",
  "superficieAlta": "#12305E",
  "texto": "#FFFFFF",
  "textoSecundario": "#B4C6E0",
  "foco": "#38BDF8",
  "borda": "#8FC4FF55",
  "progresso": "#38BDF8"
}
```

```json
"layout": { "aoVivo": {
  "formato": "paineis",
  "ordem": [
    "menu",
    "categorias",
    "canais",
    "video"
  ],
  "margem": 9,
  "espaco": 7,
  "larguras": {
    "menu": 4.8,
    "categorias": 17.5,
    "canais": 34.5
  },
  "painel": {
    "fundo": {
      "gradiente": [
        "#123A73",
        "#071731"
      ],
      "angulo": 60
    },
    "brilho": 20,
    "borda": {
      "largura": 1,
      "cor": "#8FC4FF55"
    },
    "cantos": 16
  },
  "paineis": {
    "video": {
      "borda": {
        "largura": 2,
        "cor": "#8FC4FF88"
      },
      "cantos": 18
    }
  },
  "categoria": {
    "altura": 31,
    "espaco": 6,
    "tamanho": 14,
    "cantos": 16,
    "fundo": "#FFFFFF14",
    "atual": {
      "fundo": "#38BDF82E",
      "texto": "#6FD3FF"
    },
    "foco": {
      "fundo": "#FFFFFF33",
      "borda": {
        "largura": 2,
        "cor": "#38BDF8"
      }
    }
  },
  "canal": {
    "altura": 66,
    "espaco": 3,
    "cantos": 14,
    "logo": {
      "fundo": "#FFFFFF1F",
      "cantos": 10
    },
    "atual": {
      "fundo": "#FFFFFF14"
    },
    "foco": {
      "fundo": "#FFFFFF2E",
      "borda": {
        "largura": 2.5,
        "cor": "#38BDF8"
      }
    }
  },
  "textos": {
    "destaque": "#5CCBFF"
  }
} }
```

**Outras montagens**

```json
"aoVivo": { "formato": "paineis", "ordem": ["video", "canais", "categorias"], "programa": "em-cima" }
```

Vídeo à esquerda, listas à direita, sem menu, programação em cima do vídeo.

```json
"aoVivo": { "formato": "paineis", "ordem": ["canais", "video"], "larguras": { "canais": 40 }, "programa": "oculto",
  "margem": 0, "espaco": 0, "painel": { "cantos": 0, "borda": { "largura": 0 } },
  "canal": { "altura": 44, "ocultar": ["numero", "progresso"] } }
```

Só lista e vídeo, colados nas beiradas, linhas baixas.

> **Para a IA:** se o usuário mandar uma **foto** de uma tela assim, conte as caixas da esquerda para a
> direita (`ordem`), meça a largura de cada uma em % (`larguras`), veja o vão e a margem, e tire da foto o
> gradiente, a borda, o arredondado e se há reflexo (`brilho`). Comece pela receita acima e ajuste.

---

## 10. Materiais: vidro líquido (liquid glass) e outros

### 10.1 Bloco `materiais`

O material é o "acabamento" das superfícies: liso, vidro, fosco ou metal.

```json
"materiais": {
  "vidroLiquido": {
    "desfoque": 24,
    "tom": "#FFFFFF14",
    "saturacao": 1.4,
    "refracao": 0.6,
    "brilhoBorda": 0.5,
    "reflexo": "suave",
    "granulado": 0.03
  },
  "aplicar": {
    "tudo": "vidroLiquido"
  }
}
```

Ou escolhendo onde:

```json
"aplicar": {
  "menu": "vidroLiquido",
  "barraSuperior": "vidroLiquido",
  "cartoes": "liso",
  "janelas": "vidroLiquido",
  "botoes": "vidroLiquido",
  "controlesPlayer": "vidroLiquido",
  "listas": "fosco",
  "teclado": "liso"
}
```

### 10.2 Materiais disponíveis

| Material | Aparência | Parâmetros |
|---|---|---|
| `liso` | Cor sólida da `superficie` (padrão) | — |
| `vidroLiquido` | Vidro que desfoca e refrata o que está atrás, com brilho nas bordas | `desfoque` 0–40, `tom` (cor com transparência), `saturacao` 1–2, `refracao` 0–1, `brilhoBorda` 0–1, `reflexo` (`nenhum`, `suave`, `forte`), `granulado` 0–0,1 |
| `fosco` | Vidro fosco sem refração | `desfoque`, `tom` |
| `metal` | Superfície com reflexo escovado | `cor`, `intensidade` 0–1 |
| `transparente` | Sem fundo (só o conteúdo) | — |

Você pode criar variações com nome próprio:

```json
"materiais": {
  "vidroAzul": { "tipo": "vidroLiquido", "tom": "#38BDF826", "desfoque": 30 },
  "aplicar": { "menu": "vidroAzul", "janelas": "vidroLiquido" }
}
```

### 10.3 Onde o material pode ser aplicado

`tudo`, `menu`, `barraSuperior`, `barraInferior`, `cartoes`, `listas`, `botoes`,
`janelas` (diálogos e menus suspensos), `controlesPlayer`, `painelDetalhes`, `guia`,
`teclado`, `chips`, `selos`, `notificacoes`.

### 10.4 Como fica em cada aparelho

Veja as notas 6 a 9 da seção 2.2. Resumo:

| Aparelho | `vidroLiquido` vira |
|---|---|
| iPhone/iPad/Mac com sistema 26+ | Liquid Glass nativo da Apple |
| iPhone/Mac anteriores | Material translúcido com desfoque |
| Android 12+ (celular, TV Box, Fire OS) | Desfoque real + brilho de borda + tom |
| Android 11 ou anterior (maioria dos TV Box) | Vidro fosco simulado (tom + borda + granulado) |
| Site, Samsung/LG 2021+ | Desfoque real (`backdrop-filter`) |
| Vega, Windows, Linux, Roku, Samsung/LG antigas | Vidro fosco simulado |

> **Durante o vídeo**, nos controles do player, o desfoque real é trocado pelo simulado
> em aparelhos Android com menos de 3 GB de memória, para não travar o vídeo.

---

## 11. Efeitos de fundo (neve, meteoros, chuva…)

### 11.1 Bloco `efeitosFundo`

```json
"efeitosFundo": [
  {
    "efeito": "neve",
    "telas": ["inicio", "perfis", "filmes", "series"],
    "quantidade": 60,
    "velocidade": 0.6,
    "tamanho": [2, 6],
    "cor": "#FFFFFF",
    "opacidade": [0.4, 1],
    "vento": 0.2,
    "camada": "atras",
    "brilho": 0.3
  },
  {
    "efeito": "meteoros",
    "telas": ["inicio"],
    "quantidade": 3,
    "intervalo": [4, 9],
    "cor": { "gradiente": ["#FFFFFF", "#38BDF800"] },
    "angulo": 215
  }
]
```

Até **3 efeitos de fundo** ao mesmo tempo por tela.

### 11.2 Catálogo de efeitos de fundo

| `efeito` | O que é | Parâmetros específicos |
|---|---|---|
| `neve` | Flocos caindo com leve balanço | `vento` −1 a 1, `balanco` 0–1 |
| `chuva` | Gotas finas e rápidas, em diagonal | `angulo`, `respingos` (true/false) |
| `meteoros` | Estrelas cadentes com rastro | `angulo`, `intervalo` [mín, máx] segundos, `rastro` 0–1 |
| `estrelas` | Céu de estrelas piscando | `piscar` 0–1 |
| `bolhas` | Bolhas subindo | `balanco` |
| `folhas` | Folhas caindo girando | `giro` 0–1, `vento` |
| `petalas` | Pétalas (cerejeira) | `giro`, `vento` |
| `confete` | Confete colorido caindo | `cores` (lista) |
| `vagalumes` | Pontos de luz flutuando e piscando | `piscar` |
| `coracoes` | Corações subindo | — |
| `fogosArtificio` | Explosões de fogos | `intervalo`, `cores` |
| `brasas` | Faíscas de fogo subindo | `vento` |
| `poeira` | Partículas finas flutuando (cinema) | — |
| `aurora` | Faixas de luz ondulando (aurora boreal) | `cores` (2–3), `amplitude` 0–1 🟡 Roku: imagem fixa |
| `nevoa` | Névoa se movendo devagar | `densidade` 0–1 |
| `gradienteVivo` | Fundo de cores mudando devagar | `cores` (2–4), `ciclo` em segundos |
| `ondas` | Ondas na parte de baixo | `altura` 0–1 |
| `matrix` | Letras caindo (código) | `caracteres` (texto), ❌ Roku: troca por `chuva` |
| `personalizado` | Sua própria partícula | `imagem` (em `particulas/`), `direcao` (`cair`, `subir`, `flutuar`, `lado`), `giro`, `balanco` |
| `passante` | Uma figura que **atravessa a tela** de tempos em tempos (ex.: Papai Noel no trenó, avião, cometa, baleia) com rastro brilhante | `imagem` (PNG transparente em `imagens/`, até 800×300), `direcao` (`direita` ou `esquerda`), `intervalo` [mín, máx] segundos entre passagens, `altura` [mín, máx] (0 = topo, 1 = base da tela), `tamanho` (altura da figura em % da tela, 5–40), `balanco` 0–1, `rastro` 0–1 (faíscas atrás), `cores` (do rastro), `texto` (até 20 letras: o texto vai **se formando em brilho atrás da figura** enquanto ela passa, ex.: `"Saimo TV"`, e some devagar) |

### 11.3 Parâmetros comuns

| Parâmetro | Valores | Padrão |
|---|---|---|
| `telas` | lista de telas (8.2) ou `"todas"` | `["inicio"]` |
| `quantidade` | 1–120 (o app corta pelo aparelho: 17.2) | 40 |
| `velocidade` | 0,1–3 | 1 |
| `tamanho` | número ou [mín, máx] em pontos, 1–64 | depende do efeito |
| `cor` | cor ou gradiente (o gradiente vira rastro em `meteoros`) | branco |
| `cores` | lista de cores (sorteadas por partícula) | — |
| `opacidade` | número ou [mín, máx], 0–1 | [0,5, 1] |
| `camada` | `atras` (atrás do conteúdo, padrão) ou `frente` (por cima, sem bloquear cliques) | `atras` |
| `brilho` | 0–1 (halo em volta da partícula) | 0 |
| `inicio` / `fim` | data `MM-DD` | — (sempre ligado) |
| `hora` | `noite`, `dia` ou [início, fim] em horas | — |

`inicio`/`fim` deixam o efeito só numa época: neve só de `12-01` a `01-06`, por exemplo.

### 11.4 Regras fixas (não dá para mudar)

- Efeitos de fundo **param durante o vídeo** (player em tela cheia) e na janelinha (PiP).
- Param com "Reduzir movimento" ligado (seção 19) e com a bateria em modo econômico.
- `camada: "frente"` nunca cobre textos de aviso, legendas nem o teclado.
- Em TV, o app reduz partículas automaticamente se a tela começar a pesar (17.3).

---

## 12. Efeitos de botão (fogo, neve, confete ao clicar)

### 12.1 Bloco `efeitosBotao`

```json
"efeitosBotao": [
  {
    "botoes": ["botao.assistir", "botao.play"],
    "gatilho": "clique",
    "efeito": "fogo",
    "intensidade": 0.8,
    "duracao": 1.2,
    "cor": { "gradiente": ["#FDE047", "#F97316", "#DC2626"] },
    "crescer": true
  },
  {
    "botoes": ["todos"],
    "gatilho": "clique",
    "efeito": "neve",
    "quantidade": 25,
    "duracao": 2.5,
    "alcance": "tela"
  },
  {
    "botoes": ["cartao"],
    "gatilho": "foco",
    "efeito": "brilho",
    "intensidade": 0.5
  }
]
```

### 12.2 Gatilhos

| `gatilho` | Quando dispara |
|---|---|
| `clique` | Ao tocar (celular), clicar (computador) ou apertar OK (TV) |
| `foco` | Quando o item recebe o foco do controle remoto ou o mouse passa por cima |
| `segurar` | Ao segurar (toque longo / OK segurado) |

### 12.3 Catálogo de efeitos de botão

| `efeito` | O que acontece | Parâmetros específicos |
|---|---|---|
| `fogo` | Chamas sobem a partir do botão e **crescem** enquanto dura | `crescer` (true: as chamas aumentam até o fim), `altura` 0,5–3 (× altura do botão) |
| `neve` | Flocos **caem** a partir do botão ou do topo da tela | `alcance`: `botao` (caem do botão) ou `tela` (nevasca na tela toda) |
| `confete` | Explosão de confete | `cores` |
| `faiscas` | Faíscas saindo em todas as direções | `cores` |
| `coracoes` | Corações subindo | — |
| `estrelas` | Estrelinhas explodindo | — |
| `bolhas` | Bolhas subindo | — |
| `onda` | Onda circular saindo do ponto do clique (ripple) | — |
| `brilho` | O botão brilha (glow) e o brilho some devagar | — |
| `pulso` | O botão aumenta e volta | `escala` 1,02–1,2 |
| `tremer` | O botão balança rápido | — |
| `raio` | Um raio cai no botão | — |
| `fumaca` | Fumaça sobe e se dissolve | — |
| `personalizado` | Partícula própria | `imagem`, `direcao` (`explodir`, `subir`, `cair`) |

### 12.4 Parâmetros comuns

| Parâmetro | Valores | Padrão |
|---|---|---|
| `botoes` | lista de chaves de botão (22.13) ou grupos: `todos`, `principais` (Assistir, Play, Continuar), `menu`, `cartao`, `player` | `principais` |
| `intensidade` | 0,1–1 | 0,6 |
| `quantidade` | 5–60 partículas | 20 |
| `duracao` | 0,3–3 segundos | 1 |
| `cor` / `cores` | cor, gradiente ou lista | do efeito |
| `alcance` | `botao` ou `tela` | `botao` |
| `som` | chave de som (14) | — |

### 12.5 Regras fixas

- O efeito **nunca atrasa** a ação: o filme começa a abrir no mesmo instante; o efeito
  roda por cima da transição.
- Botões do **player durante o vídeo** só aceitam `onda`, `brilho` e `pulso` (para não
  atrapalhar quem está assistindo).
- Um botão pode ter no máximo **2 efeitos** (um de `clique` e um de `foco`).
- **Roku:** nenhum efeito de botão; todos viram `pulso` na cor `primaria` (2.2, nota 12).
- Com "Reduzir movimento": todos viram `brilho` curto.

---

### 12.6 Acúmulo: neve em cima dos botões e das capas

Com `acumulo`, a neve (ou outra coisa) **vai se juntando em cima** dos botões, das capas
do catálogo e do menu, como se estivesse nevando sobre eles. Ao clicar (ou abrir uma
capa), **o que acumulou cai** do item e volta a juntar devagar.

```json
"acumulo": {
  "efeito": "neve",
  "em": ["cartoes", "botoes", "menu"],
  "cor": "#FFFFFF",
  "alturaMax": 12,
  "tempo": 45,
  "pousar": 0.6,
  "cairAo": ["clique", "abrir"],
  "brilho": 0.3,
  "telas": "todas"
}
```

| Campo | Valores | Padrão |
|---|---|---|
| `efeito` | `neve`, `areia`, `folhas`, `petalas`, `confete`, `personalizado` (usa `imagem` como textura) | `neve` |
| `em` | lista de: `cartoes` (capas e logos), `botoes`, `menu`, `linhas` (itens de lista) | `["cartoes", "botoes"]` |
| `cor` | cor (a sombra é feita sozinha) | branco |
| `alturaMax` | 2–24 pontos: até onde a pilha cresce | 10 |
| `tempo` | 5–600 segundos até chegar na altura máxima | 45 |
| `pousar` | 0–1: quantos flocos do fundo caem visivelmente e pousam nos itens (0 = só cresce) | 0,5 |
| `cairAo` | lista de: `clique`, `abrir` (abrir capa/tela), `foco` | `["clique", "abrir"]` |
| `brilho` | 0–1: cintilado na pilha | 0 |
| `imagem` | PNG em `particulas/` (só com `personalizado`) | — |
| `telas` | telas (8.2) ou `"todas"` | `"todas"` |

Regras fixas:

- Não aparece no player nem durante o vídeo; com "Reduzir movimento", a pilha fica
  parada (sem cair nem pousar).
- No máximo 40 itens com pilha por tela (os visíveis); o resto aparece ao rolar.
- **Roku:** a neve fica parada em cima das capas e canais (🟡, sem cair ao clicar). **Samsung/LG antes de 2020, Windows, Linux, Vega:** a
  pilha cresce, mas sem flocos pousando (`pousar` vira 0).

### 12.7 Enfeites nas fotos do elenco (`enfeites`)

Na tela de detalhes, o elenco aparece em fotos redondas. O tema pode prender um enfeite na moldura
delas (gorro de Natal, coroa, orelhas, laço…) e pintar o aro:

```json
"enfeites": {
  "elenco": {
    "imagem": "imagens/gorro.png",
    "tamanho": 0.96, "deslocamentoX": 0, "deslocamentoY": 0.12, "girar": 0,
    "borda": { "largura": 2, "cor": "#FBBF24" }
  }
}
```

| Campo | Valores |
|---|---|
| `imagem` | PNG transparente em `imagens/`, quadrado, 160 × 160 ou 192 × 192. O mesmo enfeite vai em todas as fotos |
| `tamanho` | lado do enfeite em relação à foto, 0.2 a 1.5 (0.75 = três quartos da foto) |
| `deslocamentoX`, `deslocamentoY` | −1 a 1, também em relação à foto. Com 0 e 0 o centro do enfeite fica no **meio da borda de cima** |
| `girar` | graus, −180 a 180 🟡 Roku: não gira (desenhe o PNG já inclinado) |
| `borda` | aro da foto: `largura` 0–6 e `cor` |

O enfeite é desenhado por cima da moldura; a foto em si não muda.

**Como desenhar para encaixar no círculo.** A foto é um círculo. Um gorro de aba reta fica torto ou
"voando": a aba precisa ser um **arco do próprio círculo**. Receita que dá certo em todos os apps:

1. Pense na foto com 100 de lado: o círculo tem centro em (50, 50) e raio 50.
2. Desenhe a aba como uma faixa curva entre os raios 42 e 54 desse círculo, de um lado ao outro da
   parte de cima (50 graus para cada lado do meio). O resto do gorro, da coroa ou das orelhas sai dela para cima.
3. Recorte um quadrado de 96 em volta do desenho, com o meio dele 12 abaixo da borda de cima da
   foto, e exporte esse quadrado como PNG transparente de 192 × 192 ou 240 × 240.
4. Use `tamanho: 0.96`, `deslocamentoX: 0`, `deslocamentoY: 0.12` e `girar: 0`: é o mesmo quadrado,
   no mesmo lugar.

Deixe olhos e boca livres: o desenho deve ocupar só o terço de cima da foto. O
`imagens/gorro.png` do tema oficial Natal Saimo foi feito assim.

**Por aparelho.** Samsung e LG mostram o elenco em cartões; com `enfeites.elenco` a foto vira
círculo. No Roku a foto encolhe um pouco para o enfeite caber na linha. O app do Fire TV Vega não
tem a fileira do elenco: lá nada muda.

## 13. Foco, transições e animações

### 13.1 Foco (`foco`) — TV e controle remoto

```json
"foco": {
  "escala": 1.08,
  "borda": { "largura": 3, "cor": "@foco" },
  "brilho": { "cor": "@primaria", "raio": 18, "intensidade": 0.6 },
  "animacao": "pulsar",
  "fundo": "@selecao",
  "elevar": true
}
```

| Campo | Valores |
|---|---|
| `escala` | 1–1,2 |
| `borda` | `largura` 0–6, `cor`, opcional `animada: "girar"` (borda com gradiente girando) 🟡 Roku: fixa |
| `brilho` | halo em volta: `cor`, `raio` 0–40, `intensidade` 0–1 🟡 Roku: sem halo |
| `animacao` | `nenhuma`, `pulsar`, `respirar`, `brilhoCorrendo` (faixa de luz que passa) 🟡 Roku: `nenhuma` |
| `fundo` | cor do fundo do item focado (listas e botões) |
| `elevar` | sombra mais forte ao focar |

O foco **sempre** precisa ser visível: borda ≥ 2 **ou** escala ≥ 1,05 **ou** brilho ≥ 0,4.
O validador recusa foco invisível.

### 13.2 Animações (`animacoes`)

```json
"animacoes": {
  "velocidade": 1.0,
  "transicaoTela": "deslizar",
  "entradaCartoes": "cascata",
  "curva": "suave"
}
```

| Campo | Valores |
|---|---|
| `velocidade` | 0,5 (mais lento) a 2 (mais rápido); 0 desliga as animações |
| `transicaoTela` | `nenhuma`, `esmaecer`, `deslizar`, `zoom`, `vidro` (desfoca e revela) 🟡 Win/Linux/Roku: `esmaecer` |
| `entradaCartoes` | `nenhuma`, `esmaecer`, `cascata` (um depois do outro), `subir` |
| `curva` | `linear`, `suave`, `mola` (com quique leve) |

### 13.3 Barras de progresso (`barras`) — TV ao vivo, filmes e séries

A barra do player (a de baixo, com o tempo) é **totalmente editável**. Cada pedaço é um campo:
trilho, parte carregada, parte assistida, marcador (a "bolinha"), tempo, painel de fundo, brilho,
animação, efeito na ponta e figuras que acompanham o progresso (um trenó que anda pela barra, por exemplo).

```json
"barras": {
  "padrao": {
    "altura": 8, "alturaFoco": 14, "cantos": "redondo",
    "trilho": "@progressoFundo",
    "carregado": "#FFFFFF33",
    "preenchimento": { "gradiente": ["#FF3B3B", "#FFD36B"], "angulo": 0 },
    "borda": { "largura": 1, "cor": "#FFFFFF55" },
    "brilho": { "cor": "#FFD36B", "raio": 12, "intensidade": 0.6 },
    "animacao": "brilhoCorrendo",
    "marcador": { "formato": "estrela", "tamanho": 22, "cor": "#FFE600", "brilho": { "cor": "#FFE600", "raio": 14, "intensidade": 0.8 }, "girar": 40 },
    "tempo": { "posicao": "abaixo", "cor": "@textoSecundario", "tamanho": 13, "formato": "relogio" },
    "espaco": { "margemLateral": 24, "margemInferior": 20, "distanciaTempo": 6 },
    "painel": { "cor": "#00000088", "cantos": 18, "preenchimento": 14 },
    "ponta": { "efeito": "faiscas", "cor": "#FFD36B", "quantidade": 8 },
    "acompanhantes": [ { "imagem": "imagens/treno.png", "tamanho": 48, "ancora": "marcador", "deslocamentoY": -22 } ]
  },
  "aoVivo": { "marcador": { "formato": "nenhum" }, "selo": { "forma": "pilula", "cor": "#FF2D2D", "pulsar": true } },
  "filmes": { "altura": 6 }
}
```

`padrao` vale para as duas; `aoVivo` (canais e eventos) e `filmes` (filmes, séries, animes) só trocam o que
for diferente. O que não for escrito fica como o app já era.

| Campo | Valores |
|---|---|
| `altura` / `alturaFoco` | espessura da barra em pt, 2–40; `alturaFoco` é a espessura quando a barra está em foco ou sendo arrastada (2–48) |
| `cantos` | `"redondo"` (pílula), `"reto"` ou um número 0–24 |
| `trilho` | cor ou gradiente do fundo da barra; `trilhoImagem` (arquivo em `imagens/`) pinta uma imagem no lugar |
| `carregado` | cor da parte já baixada (à frente da assistida) |
| `preenchimento` | cor ou gradiente da parte assistida; `preenchimentoImagem` pinta uma imagem; `imagemModo`: `esticar` ou `repetir` |
| `borda` | `largura` 0–4 e `cor` em volta do trilho |
| `brilho` | halo da parte assistida: `cor`, `raio` 0–30, `intensidade` 0–1 🟡 Roku: sem halo |
| `animacao` | `nenhuma`, `listras` (listras andando), `brilhoCorrendo` (faixa de luz), `pulso` 🟡 Roku e "reduzir movimento": `nenhuma` |
| `marcador` | `formato`: `nenhum`, `circulo`, `quadrado`, `losango`, `estrela`, `coracao` ou `imagem` (com `imagem`); `tamanho` 0–64; `cor`; `borda`; `brilho`; `girar` (graus por segundo, 0–360); `soAoFocar` (só aparece em foco) |
| `tempo` | `posicao`: `abaixo`, `acima`, `lados` (início à esquerda, fim à direita) ou `escondido`; `cor`; `tamanho` 9–28; `formato`: `relogio` (12:34 / 1:30:00), `restante` (-12:34) ou `porcentagem`; `fonte`: `titulo`, `texto` ou `destaque` |
| `espaco` | `margemLateral` 0–120, `margemInferior` 0–120, `distanciaTempo` 0–24 |
| `painel` | fundo atrás de toda a barra: `cor` (cor ou gradiente), `imagem`, `material` (um de `materiais`, como `vidroLiquido`), `cantos` 0–40, `preenchimento` 0–40 |
| `ponta` | efeito saindo da ponta da parte assistida: `efeito` (`nenhum`, `faiscas`, `neve`, `estrelas`, `coracoes`, `imagem`), `cor`, `cores`, `quantidade` 0–24, `imagem` 🟡 Roku: `nenhum` |
| `acompanhantes` | até 4 figuras que andam com a barra: `imagem` (obrigatória), `tamanho` 8–96, `ancora` (`marcador`, `inicio`, `fim`, `centro`), `deslocamentoX`/`deslocamentoY` −60 a 60, `girar` (graus), `balancar` (true/false) 🟡 Roku: só a primeira, parada |
| `selo` | só em `aoVivo`: o "AO VIVO" — `forma` (`pilula`, `ponto`, `nenhum`), `cor`, `pulsar` (true/false) |

**Barra pintada com imagens**, marcador só no foco e duas figuras (os arquivos ficam em `imagens/`):

```json
"barras": {
  "filmes": {
    "altura": 16, "cantos": 8,
    "trilhoImagem": "imagens/trilho.png", "preenchimentoImagem": "imagens/bengala.png", "imagemModo": "repetir",
    "marcador": { "formato": "coracao", "tamanho": 24, "cor": "#FF4D6D", "soAoFocar": true },
    "tempo": { "posicao": "lados", "formato": "restante", "tamanho": 14 },
    "acompanhantes": [
      { "imagem": "imagens/treno.png", "tamanho": 44, "ancora": "marcador", "deslocamentoX": -10, "deslocamentoY": -24, "balancar": true },
      { "imagem": "imagens/casa.png", "tamanho": 40, "ancora": "fim", "deslocamentoY": -22 }
    ]
  }
}
```

**Barra discreta**, fina e sem marcador, igual no ao vivo e nos filmes:

```json
"barras": { "padrao": { "altura": 3, "alturaFoco": 6, "cantos": "reto", "marcador": { "formato": "nenhum" }, "tempo": { "posicao": "lados" } } }
```

Regras fixas: o tempo precisa continuar legível (contraste mínimo 3:1 com o painel ou com o fundo do
player, conferido pelo validador); a barra nunca sai da tela (as margens são cortadas); nenhum campo
muda o que a barra *faz* (arrastar, pular, voltar 10 s): só a aparência. Em telas de TV a barra
continua alcançável pelo controle remoto.

**Ao vivo, o `painel` é o cartão do canal** (logo, nome, programa e barra): cor, imagem e cantos valem
para ele inteiro. `tempo.cor` pinta os horários e `selo` coloca o "AO VIVO" ao lado do nome.
**Imagem no painel:** faça 1600 × 300, sem nada importante nas beiradas. Cada aparelho corta em cima e
embaixo conforme a altura dele, e os textos ficam por cima: use desenho escuro e discreto.

### 13.4 Botões dos players (`barras` › `botoes`)

Os botões do player (tocar/pausar, voltar e avançar 10 s, episódios, fontes, áudio, legendas, tela
cheia…) também são do tema. O bloco `botoes` fica dentro de `barras`: em `padrao` vale para os dois
players, em `aoVivo` ou `filmes` só para aquele.

```json
"barras": {
  "padrao": {
    "botoes": {
      "cor": { "gradiente": ["#7F1420E6", "#3B0A12E6"], "angulo": 90 },
      "icone": "#FFF7E6",
      "cantos": "redondo", "tamanho": 1.1, "espaco": 12,
      "borda": { "largura": 1, "cor": "#FBBF2499" },
      "brilho": { "cor": "#FBBF24", "raio": 10, "intensidade": 0.4 },
      "rotulo": "padrao", "alinhar": "centro",
      "foco": { "cor": "#FBBF24", "icone": "#3A1A00", "borda": { "largura": 2, "cor": "#FFFFFF" } },
      "principal": { "cor": "#FBBF24", "icone": "#3A1A00", "tamanho": 1.4 }
    }
  },
  "aoVivo": { "botoes": { "tamanho": 1 } }
},
"icones": {
  "player.play":  { "arquivo": "icones/tocar.png", "colorido": true },
  "player.pausa": { "arquivo": "icones/pausar.png", "colorido": true },
  "player.legendas": "icones/legendas.png"
}
```

| Campo | Valores |
|---|---|
| `cor` | cor ou gradiente do corpo do botão. `"#00000000"` = sem fundo, só o ícone |
| `imagem` | arquivo em `imagens/` pintado no corpo (cobre o botão, cortando as sobras). Quadrada, 256 × 256 |
| `icone` | cor do ícone e do nome do botão |
| `cantos` | `"redondo"` (círculo ou pílula), `"reto"` ou um número 0–40 |
| `tamanho` | 0.7 a 1.6 (1 = o de sempre) |
| `espaco` | distância entre os botões, 0–40 |
| `borda` | `largura` 0–4 e `cor` |
| `brilho` | halo em volta: `cor`, `raio` 0–30, `intensidade` 0–1 🟡 Roku: sem halo |
| `rotulo` | `padrao` (como cada app já faz: uns mostram ícone e nome, outros só o ícone) ou `nunca` (só o ícone em todos) |
| `alinhar` | `padrao`, `inicio`, `centro` ou `fim`, onde os botões têm uma linha só deles |
| `foco` | o botão escolhido no controle remoto ou com o mouse em cima: `cor`, `icone`, `borda` |
| `principal` | só o tocar/pausar: `cor`, `imagem`, `icone`, `tamanho` (0.7–2) e `borda`. O que faltar vem de `botoes` |

O que não for escrito fica como o app já era. Sem o bloco `botoes`, nada muda.

**Trocar o desenho dos ícones** é no bloco `icones` (seção 7), com as chaves `player.*` da
[seção 23.2](#232-player-e-ações): `player.play`, `player.pausa`, `player.avancar`, `player.voltar`,
`player.proximo`, `player.legendas`, `player.fontes`, `player.episodios`, `player.telaCheia`… Também valem ali
`acao.favoritar`, `acao.favoritado`, `acao.enviarTv`, `acao.voltar` e `menu.guia`. Nos players use
**arquivo PNG 96 × 96** (`icones/…`): branco para o app pintar com `icone`, ou `"colorido": true`
para manter as cores do desenho. Cada aparelho mostra só os botões que ele tem.

**Botões sem fundo**, só ícones dourados que viram uma bolinha branca no foco:

```json
"botoes": { "cor": "#00000000", "icone": "#FFD36B", "rotulo": "nunca", "foco": { "cor": "#FFFFFF", "icone": "#1A1A1A" } }
```

**Botões quadrados neon**, com contorno e halo:

```json
"botoes": { "cor": "#0A0A1ACC", "icone": "#22D3EE", "cantos": 8, "borda": { "largura": 2, "cor": "#22D3EE" },
  "brilho": { "cor": "#22D3EE", "raio": 14, "intensidade": 0.7 }, "foco": { "cor": "#22D3EE", "icone": "#04121F" } }
```

Regras fixas: o ícone precisa aparecer sobre a `cor` do botão, também no foco e no principal
(contraste mínimo 3:1, conferido pelo validador); nenhum botão some nem muda de função, e a ordem é
a do app.

**Por aparelho.** Roku e Fire TV Vega não têm fileira de botões no player: valem o ícone de
tocar/pausar (`principal` e `player.play`/`player.pausa`) e, no Roku, o botão de pular a abertura. O
Roku não faz degradê (usa a primeira cor) nem halo. Nos outros apps vale tudo. Botões sobre o vídeo não usam vidro
nas TVs: escolha `cor` com transparência (`#7F1420E6`).

### 13.5 Botão "Pular abertura" (`barras` › `pular`)

O botão que aparece sozinho no filme ou na série (*Pular abertura*, *Pular recapitulação*, *Pular
prévia*). Fica em `barras.filmes.pular` (ou `barras.padrao.pular`).

```json
"barras": { "filmes": { "pular": {
  "cor": { "gradiente": ["#7F1420", "#3B0A12"], "angulo": 90 }, "icone": "#FFF7E6",
  "cantos": 12, "tamanho": 1.2,
  "borda": { "largura": 2, "cor": "#FBBF24" }, "brilho": { "cor": "#FBBF24", "raio": 14, "intensidade": 0.6 },
  "foco": { "cor": "#FBBF24", "icone": "#3A1A00" },
  "lugar": "baixo-esquerda", "margemLateral": 60, "margemVertical": 40, "animacao": "respirar"
} } },
"icones": { "player.pular": { "arquivo": "icones/treno.png", "colorido": true } },
"textos": { "player.pularAbertura": "Pular para o Natal" }
```

| Campo | Valores |
|---|---|
| `cor`, `imagem`, `icone`, `cantos`, `tamanho`, `borda`, `brilho`, `foco` | iguais aos de `botoes` (13.4); `icone` é a cor do ícone **e do nome** |
| `mostrarIcone` | `false` deixa só o nome |
| `lugar` | `padrao` (o de cada app), `baixo-esquerda`, `baixo-centro`, `baixo-direita`, `cima-esquerda`, `cima-centro` ou `cima-direita` |
| `margemLateral`, `margemVertical` | distância da borda da tela, 0–200 e 0–300. Embaixo, sobe sozinho quando os controles aparecem |
| `animacao` | `nenhuma`, `pulsar` (o tamanho) ou `respirar` (a transparência). 🟡 Roku e aparelhos fracos: parado |

O nome é o texto `player.pularAbertura`, `player.pularRecap` e `player.pularPrevia` (seção 6), e o
desenho é o ícone `player.pular` (seção 7). Sem o bloco `pular`, o botão veste o mesmo de `botoes`; sem
nenhum dos dois, fica como sempre foi. O nome precisa de contraste 4.5:1 sobre a `cor`, também no foco.
Samsung, LG e Fire TV Vega ainda não têm esse botão (nas TVs, Ajustes > Pular aberturas automaticamente).

---

## 14. Sons

```json
"sons": {
  "foco": "sons/foco.ogg",
  "clique": "sons/clique.ogg",
  "voltar": "sons/voltar.ogg",
  "erro": "sons/erro.ogg",
  "volume": 0.5
}
```

- Chaves: `foco`, `clique`, `voltar`, `abrir`, `fechar`, `erro`, `sucesso`, `favorito`.
- `volume`: 0–1 (relativo ao volume de interface do app).
- Os sons **nunca tocam durante o vídeo**. Tema sem `sons` não faz barulho nenhum.
- Formato e limites: seção 3.2 e 3.3.

---

## 15. Por tela: mudar só uma parte do app

O bloco `telas` repete qualquer bloco (`cores`, `fundos`, `layout`, `materiais`,
`efeitosFundo`, `foco`) só para uma tela:

```json
"telas": {
  "kids": {
    "cores": { "primaria": "#F472B6" },
    "efeitosFundo": [{ "efeito": "bolhas", "quantidade": 25 }]
  },
  "player": {
    "materiais": { "aplicar": { "controlesPlayer": "vidroLiquido" } }
  },
  "ajustes": {
    "efeitosFundo": []
  }
}
```

Telas: `perfis`, `inicio`, `aoVivo`, `guia`, `filmes`, `series`, `radios`, `eventos`,
`busca`, `detalhes`, `episodios`, `favoritos`, `kids`, `ajustes`, `temas`, `conta`,
`player`, `abertura`, `connect`, `controleRemoto`.

A ordem de prioridade: `aparelhos.X.telas.Y` > `telas.Y` > `aparelhos.X` > blocos gerais >
`base`.

---

### 15.1 Saimo Connect

O Saimo Connect liga o celular à TV (controle remoto, enviar vídeo, sincronizar). O tema
muda as três partes dele:

**1. Controle remoto no celular** (tela `controleRemoto`). Além de cores, fundo,
material, efeitos de fundo e textos, tem um bloco próprio:

```json
"controleRemoto": {
  "estilo": "redondo",
  "tamanhoBotoes": "grande",
  "direcional": "anel",
  "material": "vidroLiquido",
  "vibrar": true,
  "mostrarTeclado": true
}
```

| Campo | Valores |
|---|---|
| `estilo` | `redondo` (botões circulares), `quadrado` (cantos 12), `minimal` (só ícones, sem fundo) |
| `tamanhoBotoes` | `pequeno`, `medio`, `grande` |
| `direcional` | `anel` (setas num círculo com OK no meio), `cruz` (4 botões separados), `touchpad` (área de deslizar) |
| `material` | nome de material (seção 10) para os botões do controle |
| `vibrar` | `true`/`false` (vibração curta a cada toque) |
| `mostrarTeclado` | `true`/`false` (atalho do teclado para buscar na TV) |

Os botões do controle aceitam `efeitosBotao` com as chaves da seção 22.14 (ex.: fogo no
`controle.ok`, neve ao apertar `controle.voltar`). Os ícones do controle são trocáveis
(seção 23.4).

**2. Tela de conexão no celular** (tela `connect`): lista de TVs encontradas, PIN,
"Enviar para a TV". Cores, fundo, layout da lista, ícones e textos (menos os protegidos:
PIN e aprovação).

**3. Aviso na TV** quando um celular pede para conectar: usa as cores, o material
`janelas` e a fonte do tema da TV. Os textos de aprovação ("quer se conectar a esta TV",
Permitir, Recusar) são **protegidos** — ninguém pode disfarçar um pedido de conexão.

**Levar o tema do celular para a TV:**

- Ao aplicar um tema no celular com uma TV conectada, aparece **"Aplicar também na
  TV?"**. Na tela do tema também há **Enviar para a TV**.
- A TV mostra "O celular X quer trocar o tema para Y" com prévia, **Aceitar** e
  **Recusar** (texto protegido). Aceitou: a TV baixa o tema do próprio celular, na rede
  de casa (não passa pela internet), e aplica no perfil que está aberto na TV.
- Funciona com tema da galeria **e** com tema importado por arquivo. O Roku recebe uma
  versão preparada pelo celular (sem efeitos que ele não mostra).
- O tema escolhido viaja na sincronia do Connect junto com o perfil (vale a troca mais
  nova), como já acontece com favoritos e perfis.

## 16. Por aparelho: ajustes só para TV, celular ou Roku

```json
"aparelhos": {
  "tv":      { "tipografia": { "escala": 1.1 }, "layout": { "secoes": { "filmes": { "tamanho": "grande" } } } },
  "celular": { "layout": { "menu": { "lugar": "baixo" } } },
  "roku":    { "efeitosFundo": [{ "efeito": "estrelas", "quantidade": 10 }] },
  "fraco":   { "efeitosFundo": [], "materiais": { "aplicar": { "tudo": "liso" } } }
}
```

| Grupo | Quais apps |
|---|---|
| `tv` | TV Box, Fire OS, Vega, Roku, Samsung, LG |
| `celular` | Celular Android, iPhone (iPad usa `tablet`) |
| `tablet` | Tablets Android, iPad |
| `computador` | Mac, Windows, Linux, Site no computador |
| `android` | TV Box, celular, Fire OS |
| `apple` | iPhone, iPad, Mac |
| `web` | Site, Samsung, LG |
| `roku`, `vega`, `tvbox`, `fireos`, `samsung`, `lg`, `iphone`, `mac`, `windows`, `linux`, `site` | Só aquele app |
| `fraco` | Qualquer aparelho com menos de 2 GB de memória ou que o app classifique como lento (17.3) |

Use `fraco` para garantir que o tema rode liso em TV Box barato.

---

## 17. Desempenho: limites que todo tema precisa respeitar

O foco do Saimo é **TV Box e Android**, muitos com 1–2 GB de memória. Um tema bonito que
trava não serve.

### 17.1 Orçamento de memória

O app carrega o tema descompactado em memória com estes tetos (o que passar, ele reduz
a resolução ao instalar):

| Aparelho | Imagens decodificadas | Fontes | Partículas simultâneas |
|---|---|---|---|
| TV Box / Fire OS ≤ 2 GB | 24 MB | 2 MB | 60 |
| TV Box / Fire OS > 2 GB | 48 MB | 3 MB | 100 |
| Celular Android | 48 MB | 3 MB | 120 |
| iPhone / Mac / PC / Site | 64 MB | 3 MB | 120 |
| Vega | 32 MB | 2 MB | 60 |
| Samsung / LG | 32 MB (16 MB antes de 2020) | 2 MB | 60 (30 antes de 2020) |
| Roku | 8 MB | 1 MB | 15 (8 nos de entrada) |

### 17.2 O que o app faz ao instalar

1. Confere tudo (seção 20.4). Erro grave: recusa com a mensagem da seção 25.
2. Reduz imagens maiores que a tela do aparelho (ex.: fundo 1920×1080 vira 1280×720 numa
   TV 720p).
3. Gera versões que o aparelho precisa (fundo desfocado pronto, gradiente em imagem para
   o Roku, cantos em máscara).
4. Guarda o tema pronto na pasta do app. **Trocar de tema não baixa nada de novo** se o
   tema já está instalado.

### 17.3 Proteção automática

Se a tela cair abaixo de **45 quadros por segundo** por 3 segundos seguidos (TV) ou
50 (celular):

1. corta as partículas pela metade;
2. se continuar, troca vidro real por simulado;
3. se continuar, desliga os efeitos de fundo naquela tela e avisa uma vez:
   "Efeitos reduzidos para manter o app rápido".

A escolha fica guardada para aquele aparelho e aquele tema.

### 17.4 Regras que o validador confere

- Total de partículas somando todos os `efeitosFundo` de uma tela ≤ 120.
- Vídeo de fundo + mais de 40 partículas na mesma tela: aviso.
- Mais de 6 imagens de fundo diferentes: aviso ("tema pesado").
- Imagens maiores que o limite (3.3): recusado.

---

## 18. O que um tema nunca pode fazer

| Proibido | Por quê |
|---|---|
| Incluir código (JavaScript, HTML, scripts, executáveis, SVG) | Segurança e regras das lojas (Apple, Google, Amazon, Roku). O formato é só dados |
| Apontar para endereços da internet (imagens, fontes, sons por link) | Rastreamento de quem usa o tema e custo. Tudo vem **dentro** do `.saimo` |
| Trocar textos protegidos (6.3) | Golpes, controle parental, exigências das lojas |
| Esconder ou alterar o controle parental, o PIN de perfil ou o Kids | O controle parental é intocável |
| Esconder Ajustes, a tela de Temas ou a saída de emergência | A pessoa sempre precisa conseguir voltar |
| Trazer canais, listas, links de vídeo, addons | Tema é só aparência |
| Imagens com nudez, violência explícita, ódio, marcas de terceiros sem permissão, rostos de pessoas reais sem permissão, ou conteúdo pirata (logos de serviços de streaming, capas de filmes) | Regras da galeria e das lojas. Temas de times de futebol ou personagens só com arte própria ou de uso livre |
| Pedir dinheiro, mostrar QR de pagamento, PIX, links de doação | Golpes. A galeria remove |
| Efeitos que piscam mais de 3 vezes por segundo | Risco de crise em pessoas com epilepsia fotossensível. O validador recusa |
| Texto ilegível (contraste abaixo de 5.3) ou foco invisível (13.1) | O app ficaria inutilizável |

---

## 19. Acessibilidade

- **Reduzir movimento** (Ajustes → Acessibilidade, ou do sistema): desliga efeitos de
  fundo, `movimento` dos fundos, vídeo de fundo, troca efeitos de botão por `brilho` e
  transições por `esmaecer`.
- **Alto contraste:** se ligado, o app ignora `materiais` (tudo `liso`), aplica bordas de
  2 pt e reforça o contraste das cores do tema.
- **Tamanho do texto** do app/sistema multiplica por cima da `escala` do tema.
- **Leitor de tela** (TalkBack, VoiceOver): lê os textos do tema. Ícones próprios recebem
  o nome da chave como descrição (ex.: "Ao vivo"); com textos trocados, lê o texto novo.
- Etiqueta `acessivel` na galeria: só para temas que passam em contraste 7:1 e não têm
  efeitos de fundo.

---

## 20. Montar, testar e enviar para a galeria

### 20.1 Passo a passo resumido

1. Crie uma pasta `meu-tema/`.
2. Coloque o `tema.json` e as pastas (`imagens/`, `icones/`…) dentro dela.
3. Zipe o **conteúdo** da pasta (não a pasta).
4. Renomeie para `meu-tema.saimo`.
5. Teste no validador e num aparelho.
6. Envie para a galeria (opcional).

### 20.2 Como zipar em cada sistema

- **Windows:** abra a pasta, selecione tudo (Ctrl+A), botão direito → *Enviar para* →
  *Pasta compactada*. Renomeie o `.zip` para `.saimo` (ative "Extensões de nomes de
  arquivos" no Explorador para ver o `.zip`).
- **Mac:** abra a pasta, selecione tudo (⌘A), botão direito → *Comprimir*. Renomeie
  `Arquivo.zip` para `meu-tema.saimo` e confirme "Usar .saimo".
- **Linux / Terminal:** `cd meu-tema && zip -r ../meu-tema.saimo .`
- **Android:** use o app *Arquivos* (Files by Google) → selecionar tudo → *Compactar*.
- **Ou:** no site, `saimo-tv.com.br/temas/montar`: arraste a pasta e baixe o `.saimo`
  pronto (o site zipa e valida no seu navegador, sem enviar nada).

### 20.3 Testar

1. **Validador online:** `saimo-tv.com.br/temas/validar` — confere tudo, mostra a prévia
   em cada tipo de aparelho e a lista de avisos. Roda no seu navegador (o arquivo não é
   enviado).
2. **No celular Android ou TV Box:** Ajustes → Temas → Importar → abrir o arquivo.
3. **Na TV / Roku:** abra o tema no celular e use **"Enviar para a TV"** (Saimo Connect).
4. Confira: textos legíveis em todas as telas, foco visível, menus, player, Kids,
   Ajustes.

### 20.4 Lista de verificação (a IA deve conferir tudo)

- [ ] `tema.json` na raiz, JSON válido, UTF-8
- [ ] `formato`, `id`, `nome`, `autor`, `versao` preenchidos e no padrão (4.1)
- [ ] Todos os arquivos citados existem, com o nome exato (maiúsculas contam)
- [ ] Nenhum arquivo sobrando que não é citado (aviso) e nenhuma extensão proibida
- [ ] Tamanhos e dimensões dentro dos limites (3.3)
- [ ] Contrastes (5.3), inclusive nomes do menu sobre `menu.fundo` (9.5), e foco visível (13.1)
- [ ] Menu em outro lugar usa `lugar`, não `posicao` (9.5); conferido no celular e na TV
- [ ] Marcadores `{...}` preservados nos textos (6.2)
- [ ] Nenhuma chave de texto protegida (6.3)
- [ ] Total de partículas por tela ≤ 120 (17.4)
- [ ] Nada piscando mais de 3 vezes por segundo
- [ ] `previa/capa.jpg` 1280×720 (para a galeria)
- [ ] Avisos de compatibilidade listados para o usuário (2.2)

### 20.5 Enviar para a galeria

1. Entre na Conta Saimo em `saimo-tv.com.br/temas/enviar` (ou Ajustes → Temas →
   Galeria → Enviar meu tema, no celular ou computador).
2. Envie o `.saimo`. O servidor valida de novo.
3. Marque: "Este tema é meu ou tenho direito de usar todas as imagens, fontes e sons".
4. O tema entra em **revisão** (normalmente até 48 horas). Aprovado, aparece na Galeria.
5. Para atualizar: envie com o mesmo `id` e `versao` **maior** (`1.2.0` → `1.2.1`).
   Aprovada, a versão nova chega sozinha a quem já baixou o tema, sem a pessoa fazer nada:
   o app confere ao abrir e a cada 15 minutos em uso, baixa e aplica na hora. Quem está
   vendo um vídeo não é interrompido. Com a mesma `versao`, os apps do Mac, iPhone e
   Android não trocam: aumente sempre o número. (A partir do Saimo 3.11.1.)

Limites: 3 envios por dia por conta; até 20 temas publicados por conta.

### 20.6 Estrelas e avaliações

- Cada Conta Saimo dá de **1 a 5 estrelas** por tema (pode mudar depois). Precisa ter
  instalado o tema.
- A nota exibida é a média, com peso para poucos votos (um tema com uma única nota 5 não
  passa na frente de um com 300 notas 4,8).
- Botão **Denunciar** em cada tema (imagem imprópria, golpe, cópia). Temas denunciados
  saem do ar até revisão.
- Ordenar por: Mais bem avaliados · Mais instalados · Novos · Em alta (semana).

---

## 21. Exemplos completos

### 21.1 Mínimo (só cores)

```json
{
  "formato": 1,
  "id": "verde-floresta",
  "nome": "Verde Floresta",
  "autor": "Saimo",
  "versao": "1.0.0",
  "cores": {
    "primaria": "#22C55E",
    "primariaTexto": "#052E16",
    "fundo": "#06140C",
    "superficie": "#0D2417"
  }
}
```

Arquivo: só o `tema.json` (e `previa/capa.jpg` para a galeria).

### 21.2 Natal com neve, vidro e fogo no "Assistir"

```json
{
  "formato": 1,
  "id": "natal-azul",
  "nome": "Natal Azul",
  "autor": "Gabi",
  "versao": "1.0.0",
  "descricao": "Neve caindo, vidro azul e fogo no botão Assistir.",
  "etiquetas": ["natal", "escuro", "neve", "vidro", "animado"],
  "base": "escuro",
  "cores": {
    "primaria": "#38BDF8",
    "primariaTexto": "#04121F",
    "secundaria": "#F43F5E",
    "fundo": "#050B18",
    "superficie": "#0E1A33",
    "texto": "#F1F5F9",
    "textoSecundario": "#94A3B8"
  },
  "tipografia": {
    "fontes": { "titulo": "fontes/natal.ttf", "texto": "embutida:nunito" },
    "estilos": { "titulo": { "fonte": "titulo", "tamanho": 30, "peso": 700 } }
  },
  "textos": {
    "menu.aoVivo": "Canais",
    "inicio.continuarAssistindo": "Continue a maratona de Natal",
    "botao.assistir": "Assistir 🎄"
  },
  "icones": {
    "estilo": "arredondado",
    "menu.inicio": { "arquivo": "icones/arvore.png", "colorido": true },
    "menu.favoritos": "material:card_giftcard"
  },
  "fundos": {
    "padrao": {
      "imagem": "imagens/fundo.jpg",
      "imagemEmPe": "imagens/fundo-celular.jpg",
      "escurecer": 0.45,
      "movimento": "paralaxe"
    },
    "player": { "cor": "#000000" }
  },
  "layout": {
    "formaPadrao": { "cantos": 18, "sombra": "media" },
    "secoes": {
      "aoVivo": { "modo": "lista", "mostrarProgramaAtual": true },
      "filmes": { "modo": "cartoes", "formato": "poster", "tamanho": "medio", "mostrarTitulo": "ao-focar" }
    }
  },
  "materiais": {
    "vidroLiquido": { "desfoque": 26, "tom": "#38BDF81F", "brilhoBorda": 0.6, "reflexo": "suave" },
    "aplicar": { "menu": "vidroLiquido", "janelas": "vidroLiquido", "controlesPlayer": "vidroLiquido", "botoes": "vidroLiquido" }
  },
  "efeitosFundo": [
    { "efeito": "neve", "telas": ["perfis", "inicio", "filmes", "series"], "quantidade": 60,
      "velocidade": 0.5, "tamanho": [2, 6], "vento": 0.15, "brilho": 0.3,
      "inicio": "12-01", "fim": "01-06" },
    { "efeito": "personalizado", "imagem": "particulas/floco.png", "telas": ["inicio"],
      "quantidade": 8, "tamanho": [16, 28], "direcao": "cair", "giro": 0.4 }
  ],
  "efeitosBotao": [
    { "botoes": ["botao.assistir", "botao.continuar"], "gatilho": "clique", "efeito": "fogo",
      "crescer": true, "duracao": 1.2, "intensidade": 0.8,
      "cor": { "gradiente": ["#FDE047", "#F97316", "#DC2626"] } },
    { "botoes": ["menu"], "gatilho": "clique", "efeito": "neve", "alcance": "tela",
      "quantidade": 25, "duracao": 2.5 }
  ],
  "foco": {
    "escala": 1.08,
    "borda": { "largura": 3, "cor": "#FFFFFF" },
    "brilho": { "cor": "@primaria", "raio": 20, "intensidade": 0.6 },
    "animacao": "respirar"
  },
  "animacoes": { "transicaoTela": "vidro", "entradaCartoes": "cascata", "curva": "mola" },
  "sons": { "clique": "sons/sino.ogg", "volume": 0.4 },
  "marca": { "abertura": { "imagem": "imagens/abertura.png", "fundo": "#050B18", "duracao": 1.2 } },
  "telas": {
    "kids": { "efeitosBotao": [{ "botoes": ["todos"], "gatilho": "clique", "efeito": "estrelas" }] }
  },
  "aparelhos": {
    "fraco": { "efeitosFundo": [{ "efeito": "neve", "quantidade": 25 }] },
    "celular": { "layout": { "menu": { "lugar": "baixo" } } }
  }
}
```

Arquivos:

```
natal-azul.saimo
├── tema.json
├── previa/capa.jpg            1280×720
├── imagens/fundo.jpg          1920×1080, ≤600 KB
├── imagens/fundo-celular.jpg  1080×1920, ≤600 KB
├── imagens/abertura.png       até 600×600, transparente
├── icones/arvore.png          96×96, colorido
├── particulas/floco.png       64×64
├── fontes/natal.ttf           ≤1 MB, com acentos
└── sons/sino.ogg              ≤1,5 s
```

Avisos de compatibilidade deste tema:
- **Roku:** sem vidro (vidro fosco simulado), sem fogo/neve ao clicar (pulso de cor),
  até 15 flocos, foco sem brilho animado.
- **TV Box com Android 11 ou menos:** vidro fosco simulado.
- **Windows/Linux:** transição `vidro` vira esmaecer.

### 21.3 Espaço com meteoros, tudo em lista

```json
{
  "formato": 1, "id": "espaco-profundo", "nome": "Espaço Profundo", "autor": "Saimo", "versao": "1.0.0",
  "etiquetas": ["espaco", "escuro", "animado"],
  "base": "amoled",
  "cores": { "primaria": "#A78BFA", "primariaTexto": "#12052E", "fundo": "#000000", "superficie": "#0B0A1A" },
  "layout": {
    "secoes": {
      "aoVivo": { "modo": "lista" }, "filmes": { "modo": "lista" }, "series": { "modo": "lista" },
      "radios": { "modo": "lista" }, "busca": { "modo": "lista" }
    }
  },
  "efeitosFundo": [
    { "efeito": "estrelas", "telas": "todas", "quantidade": 70, "piscar": 0.6, "tamanho": [1, 3] },
    { "efeito": "meteoros", "telas": ["inicio", "perfis"], "quantidade": 2, "intervalo": [3, 8], "angulo": 215, "rastro": 0.8 }
  ],
  "foco": { "escala": 1.05, "borda": { "largura": 2, "cor": "#A78BFA", "animada": "girar" } }
}
```

---

### 21.4 Aurora Neon: um tema oficial que usa quase tudo

O arquivo pronto está em [`docs/temas/exemplos/aurora-neon.saimo`](temas/exemplos/aurora-neon.saimo)
e em `https://saimo-tv.com.br/temas/aurora-neon.saimo` (abra no app por **Testar um tema
baixado**). Ele serve de modelo para a IA: cada bloco do formato aparece nele.

| Bloco | O que o Aurora Neon faz |
|---|---|
| `cores` | Paleta neon (ciano e violeta) com gradiente no fundo e na barra de progresso |
| `tipografia` | Três fontes embutidas (Montserrat, Inter, Bebas) e sete estilos de texto |
| `textos` | Renomeia menu, fileiras, saudações e botões ("Canais", "Cinema", "Retome sua viagem") |
| `icones` | Estilo arredondado, três ícones próprios coloridos, vários Material |
| `fundos` | Imagem 16:9 e em pé, **vídeo** de aurora no Início, desfoque e `escurecer` por tela |
| `layout` | Lista no Ao vivo, pôster em Filmes, paisagem com título sobre a imagem em Séries, círculos nas Rádios, ordem do menu |
| `materiais` | Vidro líquido ciano, vidro violeta, fosco e metal, aplicados por região |
| `efeitosFundo` | Estrelas e meteoros por padrão; por tela: cometa `passante`, partículas próprias, aurora, névoa, ondas, fogos (com datas), corações, matrix, poeira, gradiente vivo, neve só de 20 a 26 de dezembro |
| `efeitosBotao` | Fogo em Assistir, onda e pulso no menu, estrelas nos cartões, corações, raio, confete, fumaça e faíscas em botões específicos |
| `foco` | Borda que gira, brilho, faixa de luz correndo, escala 1,08 |
| `animacoes` | Transição `vidro`, entrada em cascata, curva com mola |
| `sons` | Oito sons sintetizados (`.ogg` e `.m4a`) |
| `marca` | Imagem de abertura com a palavra Aurora |
| `controleRemoto` | Controle redondo, anel direcional, vibração |
| `telas` / `aparelhos` | Kids com cores próprias; menu embaixo no celular e em cima no computador; versão leve para aparelhos fracos |

Não usa `acumulo` (neve juntando nos itens): num tema de aurora não faz sentido, e é um
bom lembrete de que **usar tudo não é obrigação**: cada tema usa o que combina com ele.

---

## 22. Referência: catálogo de textos

Formato das chaves: `grupo.nome`. A coluna **máx.** é o número máximo de caracteres;
**linhas** é quantas linhas o texto pode ter; **marcadores** são obrigatórios.
🔒 = protegido (6.3).

> Este catálogo cobre as telas principais. A lista completa e sempre atualizada (todas as
> mensagens de erro, ajustes e verificação de conexão) fica em
> `https://saimo-tv.com.br/temas/textos.json`, no mesmo formato:
> `{ "chave": { "padrao": "...", "max": 20, "linhas": 1, "marcadores": [], "protegido": false } }`.

### 22.1 Menu (`menu.*`)

| Chave | Padrão | máx. |
|---|---|---|
| `menu.inicio` | Início | 14 |
| `menu.aoVivo` | Ao vivo | 14 |
| `menu.guia` | Guia | 14 |
| `menu.filmes` | Filmes | 14 |
| `menu.series` | Séries | 14 |
| `menu.radios` | Rádios | 14 |
| `menu.eventos` | Eventos | 14 |
| `menu.busca` | Buscar | 14 |
| `menu.favoritos` | Favoritos | 14 |
| `menu.kids` | Kids | 14 |
| `menu.colecoes` | Coleções | 14 |
| `menu.ajustes` | Ajustes | 14 |
| `menu.perfil` | Trocar perfil | 18 |

### 22.2 Perfis (`perfis.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `perfis.titulo` | Quem está assistindo? | 32 | |
| `perfis.adicionar` | Adicionar perfil | 22 | |
| `perfis.editar` | Editar perfis | 22 | |
| `perfis.ola` | Olá, {nome} | 30 | `{nome}` |
| `perfis.principal` | Principal | 20 | |

### 22.3 Início (`inicio.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `inicio.continuarAssistindo` | Continuar assistindo | 34 | |
| `inicio.destaques` | Destaques | 30 | |
| `inicio.novidades` | Novidades | 30 | |
| `inicio.canaisFavoritos` | Seus canais | 30 | |
| `inicio.recomendados` | Para você | 30 | |
| `inicio.emAlta` | Em alta | 30 | |
| `inicio.porqueAssistiu` | Porque você assistiu {titulo} | 50 | `{titulo}` |
| `inicio.vazio.titulo` | Nenhuma lista ainda | 34 | |
| `inicio.vazio.texto` | Adicione uma lista em Ajustes > Minhas listas para começar. | 120 (3 linhas) | |

### 22.4 Ao vivo e guia (`aovivo.*`, `guia.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `aovivo.titulo` | Ao vivo | 20 | |
| `aovivo.categorias` | Categorias | 20 | |
| `aovivo.todos` | Todos | 16 | |
| `aovivo.favoritos` | Favoritos | 16 | |
| `aovivo.agora` | Agora | 12 | |
| `aovivo.aSeguir` | A seguir | 12 | |
| `aovivo.semGuia` | Sem programação | 24 | |
| `aovivo.fontes` | Fontes | 16 | |
| `aovivo.trocarFonte` | Trocar fonte | 20 | |
| `aovivo.canais` | plural: 1 canal / {n} canais | 20 | `{n}` |
| `aovivo.painel` | TV AO VIVO | 20 | |
| `aovivo.todosOsCanais` | Todos os canais | 26 | |
| `aovivo.guiaDaTela` | GUIA DE PROGRAMAÇÃO · EPG | 40 | |
| `aovivo.dicaCategorias` | OK selecionar · VOLTAR fechar | 60 | |
| `aovivo.dicaCanais` | OK assistir · VOLTAR fechar | 80 | |
| `aovivo.dicaPrograma` | OK reproduzir · VOLTAR tela cheia | 80 | |
| `guia.titulo` | Guia de TV | 20 | |
| `guia.lembrar` | Lembrar | 14 | |
| `guia.lembrete` | {programa} começa em {tempo} | 60 | `{programa}`, `{tempo}` |
| `player.aoVivo` | AO VIVO | 10 | |

### 22.5 Filmes, séries e detalhes (`vod.*`, `detalhes.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `vod.filmes` | Filmes | 20 | |
| `vod.series` | Séries | 20 | |
| `vod.generos` | Gêneros | 20 | |
| `vod.ordenar` | Ordenar | 16 | |
| `vod.ordem.recentes` | Mais recentes | 20 | |
| `vod.ordem.az` | A–Z | 12 | |
| `vod.ordem.nota` | Mais bem avaliados | 24 | |
| `detalhes.temporada` | Temporada {n} | 20 | `{n}` |
| `detalhes.episodio` | Episódio {n} | 20 | `{n}` |
| `detalhes.elenco` | Elenco | 16 | |
| `detalhes.sinopse` | Sinopse | 16 | |
| `detalhes.parecidos` | Parecidos | 20 | |
| `detalhes.duracao` | {tempo} | 16 | `{tempo}` |
| `detalhes.restante` | Faltam {tempo} | 20 | `{tempo}` |

### 22.6 Busca (`busca.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `busca.dica` | Buscar canais, filmes e séries | 40 | |
| `busca.resultados` | plural: 1 resultado / {n} resultados | 24 | `{n}` |
| `busca.nada` | Nada encontrado para "{termo}" | 60 | `{termo}` |
| `busca.recentes` | Buscas recentes | 24 | |
| `busca.limpar` | Limpar buscas | 20 | |

### 22.7 Player (`player.*`)

| Chave | Padrão | máx. |
|---|---|---|
| `player.legendas` | Legendas | 16 |
| `player.audio` | Áudio | 16 |
| `player.velocidade` | Velocidade | 16 |
| `player.qualidade` | Qualidade | 16 |
| `player.proximo` | Próximo episódio | 22 |
| `player.pularAbertura` | Pular abertura | 20 |
| `player.janelinha` | Janelinha | 16 |
| `player.carregando` | Carregando… | 20 |
| `player.erro` | Não deu para abrir este vídeo | 40 |
| `player.tentarOutra` | Tentar outra fonte | 24 |

### 22.8 Rádios e eventos

| Chave | Padrão | máx. |
|---|---|---|
| `radios.titulo` | Rádios | 20 |
| `radios.tocando` | Tocando agora | 20 |
| `eventos.titulo` | Eventos | 20 |
| `eventos.hoje` | Hoje | 12 |
| `eventos.amanha` | Amanhã | 12 |
| `eventos.aoVivoAgora` | Ao vivo agora | 20 |

### 22.9 Favoritos e Kids

| Chave | Padrão | máx. |
|---|---|---|
| `favoritos.titulo` | Favoritos | 20 |
| `favoritos.adicionar` | Adicionar aos favoritos | 28 |
| `favoritos.remover` | Remover dos favoritos | 28 |
| `favoritos.vazio` | Nada nos favoritos ainda | 34 |
| `kids.titulo` | Kids | 16 |
| `kids.sair` 🔒 | Sair do Kids | 20 |
| `kids.pin.*` 🔒 | — | — |

### 22.10 Ajustes (`ajustes.*`)

| Chave | Padrão | máx. |
|---|---|---|
| `ajustes.titulo` | Ajustes | 20 |
| `ajustes.minhasListas` | Minhas listas | 26 |
| `ajustes.aparencia` | Aparência | 26 |
| `ajustes.temas` | Temas | 26 |
| `ajustes.reproducao` | Reprodução | 26 |
| `ajustes.acessibilidade` | Acessibilidade | 26 |
| `ajustes.verificarConexao` | Verificar conexão | 26 |
| `ajustes.sobre` | Sobre | 26 |
| `ajustes.estatisticas` | Estatísticas | 26 |
| `ajustes.contaSaimo` 🔒 | Conta Saimo | 26 |
| `ajustes.controleParental` 🔒 | Controle parental | 26 |

### 22.11 Mensagens comuns (`geral.*`)

| Chave | Padrão | máx. |
|---|---|---|
| `geral.ok` | OK | 12 |
| `geral.cancelar` | Cancelar | 14 |
| `geral.voltar` | Voltar | 14 |
| `geral.salvar` | Salvar | 14 |
| `geral.apagar` | Apagar | 14 |
| `geral.tentarDeNovo` | Tentar de novo | 20 |
| `geral.carregando` | Carregando… | 20 |
| `geral.semInternet` | Sem internet | 24 |
| `geral.sim` | Sim | 8 |
| `geral.nao` | Não | 8 |

### 22.12 Temas (`tema.*`)

| Chave | Padrão | máx. |
|---|---|---|
| `tema.instalados` | Instalados | 16 |
| `tema.galeria` | Galeria | 16 |
| `tema.importar` | Importar | 16 |
| `tema.aplicar` | Aplicar | 14 |
| `tema.avaliar` | Avaliar | 14 |
| `tema.previa.*` 🔒 | Manter tema? Volta sozinho em {n} s | — |
| `tema.emergencia.*` 🔒 | — | — |

### 22.13 Botões (chaves usadas em `efeitosBotao.botoes` e em `textos`)

| Chave | Padrão | máx. |
|---|---|---|
| `botao.assistir` | Assistir | 16 |
| `botao.continuar` | Continuar | 16 |
| `botao.play` | (ícone) | — |
| `botao.trailer` | Trailer | 16 |
| `botao.favoritar` | Favoritar | 16 |
| `botao.episodios` | Episódios | 16 |
| `botao.doInicio` | Assistir do início | 22 |
| `botao.lembrar` | Lembrar | 16 |
| `botao.compartilhar` | Compartilhar | 16 |
| `botao.enviarTv` | Enviar para a TV | 22 |
| `botao.buscar` | (ícone) | — |

---

### 22.14 Saimo Connect (`connect.*`, `controle.*`)

| Chave | Padrão | máx. | marcadores |
|---|---|---|---|
| `connect.titulo` | Saimo Connect | 24 | |
| `connect.procurando` | Procurando TVs na sua rede… | 40 | |
| `connect.nenhumaTv` | Nenhuma TV encontrada | 34 | |
| `connect.conectar` | Conectar | 16 | |
| `connect.conectado` | Conectado a {tv} | 40 | `{tv}` |
| `connect.desconectar` | Desconectar | 18 | |
| `connect.digitarIp` | Digitar IP da TV | 24 | |
| `connect.enviarTema` | Enviar tema para a TV | 28 | |
| `connect.aplicarNaTv` | Aplicar também na TV? | 30 | |
| `connect.pin.*` 🔒 | (PIN de conexão) | — | |
| `connect.aprovar.*` 🔒 | {celular} quer se conectar a esta TV… | — | |
| `connect.tema.pedido` 🔒 | O celular {celular} quer trocar o tema para {tema} | — | |
| `controle.titulo` | Controle | 16 | |
| `controle.ok` | OK | 6 | |
| `controle.voltar` | Voltar | 12 | |
| `controle.inicio` | Início | 12 | |
| `controle.menu` | Menu | 12 | |
| `controle.volumeMais` | Volume + | 12 | |
| `controle.volumeMenos` | Volume − | 12 | |
| `controle.mudo` | Mudo | 12 | |
| `controle.canalMais` | Canal + | 12 | |
| `controle.canalMenos` | Canal − | 12 | |
| `controle.buscar` | Buscar na TV | 18 | |
| `controle.teclado` | Teclado | 12 | |
| `controle.fontes` | Fontes | 12 | |
| `controle.faixas` | Áudio e legendas | 20 | |
| `controle.favorito` | Favorito | 12 | |

As chaves `controle.*` também servem em `efeitosBotao.botoes`, mais o grupo `controle`
(todos os botões do controle).

## 23. Referência: catálogo de ícones

Chave do ícone → ícone Material padrão (nome em fonts.google.com/icons).

### 23.1 Navegação e seções

| Chave | Padrão |
|---|---|
| `menu.inicio` | `home` |
| `menu.aoVivo` | `live_tv` |
| `menu.guia` | `event_note` |
| `menu.filmes` | `movie` |
| `menu.series` | `video_library` |
| `menu.radios` | `radio` |
| `menu.eventos` | `sports_soccer` |
| `menu.busca` | `search` |
| `menu.favoritos` | `favorite` |
| `menu.kids` | `child_care` |
| `menu.colecoes` | `collections_bookmark` |
| `menu.ajustes` | `settings` |
| `menu.perfil` | `account_circle` |

### 23.2 Player e ações

| Chave | Padrão |
|---|---|
| `player.play` | `play_arrow` |
| `player.pausa` | `pause` |
| `player.avancar` | `forward_10` |
| `player.voltar` | `replay_10` |
| `player.proximo` | `skip_next` |
| `player.pular` | `skip_next` |
| `player.anterior` | `skip_previous` |
| `player.legendas` | `closed_caption` |
| `player.audio` | `audiotrack` |
| `player.velocidade` | `speed` |
| `player.janelinha` | `picture_in_picture_alt` |
| `player.telaCheia` | `fullscreen` |
| `player.volume` | `volume_up` |
| `player.mudo` | `volume_off` |
| `player.fontes` | `swap_horiz` |
| `player.recomecar` | `replay` |
| `player.episodios` | `video_library` |
| `player.lista` | `list` |
| `player.qualidade` | `hd` |
| `player.proporcao` | `aspect_ratio` |
| `player.brilho` | `brightness_medium` |
| `player.travar` | `lock_open` |
| `player.canalAnterior` | `arrow_upward` |
| `player.canalProximo` | `arrow_downward` |
| `player.multiTela` | `splitscreen` |
| `acao.favoritar` | `favorite_border` |
| `acao.favoritado` | `favorite` |
| `acao.compartilhar` | `share` |
| `acao.enviarTv` | `cast` |
| `acao.lembrar` | `notifications` |
| `acao.apagar` | `delete` |
| `acao.editar` | `edit` |
| `acao.adicionar` | `add` |
| `acao.fechar` | `close` |
| `acao.voltar` | `arrow_back` |
| `acao.mais` | `more_vert` |
| `acao.filtro` | `filter_list` |
| `acao.ordenar` | `sort` |

### 23.3 Estados e telas grandes (`@2x` obrigatório quando próprio)

| Chave | Padrão |
|---|---|
| `estado.vazio` | `inbox` |
| `estado.erro` | `error_outline` |
| `estado.semInternet` | `wifi_off` |
| `estado.carregando` | (animação; só cor) |
| `estado.ok` | `check_circle` |
| `estado.aviso` | `warning` |
| `estado.bloqueado` | `lock` |
| `selo.aoVivo` | `fiber_manual_record` |
| `selo.novo` | `fiber_new` |
| `selo.estrela` | `star` |

### 23.4 Saimo Connect

| Chave | Padrão |
|---|---|
| `connect.tv` | `tv` |
| `connect.conectado` | `cast_connected` |
| `connect.procurar` | `wifi_find` |
| `controle.cima` | `keyboard_arrow_up` |
| `controle.baixo` | `keyboard_arrow_down` |
| `controle.esquerda` | `keyboard_arrow_left` |
| `controle.direita` | `keyboard_arrow_right` |
| `controle.ok` | `radio_button_checked` |
| `controle.voltar` | `arrow_back` |
| `controle.inicio` | `home` |
| `controle.menu` | `menu` |
| `controle.volumeMais` | `volume_up` |
| `controle.volumeMenos` | `volume_down` |
| `controle.mudo` | `volume_off` |
| `controle.canalMais` | `expand_less` |
| `controle.canalMenos` | `expand_more` |
| `controle.buscar` | `search` |
| `controle.teclado` | `keyboard` |
| `controle.fontes` | `swap_horiz` |
| `controle.faixas` | `subtitles` |
| `controle.favorito` | `favorite` |

**Roku (nota 2 da seção 2.2):** o Roku traz dentro do app só os ícones desta seção 23 nos
estilos `preenchido` e `contorno`. Outros nomes Material, ou os estilos `arredondado`,
`agudo` e `duotom`, usam o ícone padrão no Roku. Para garantir o mesmo ícone em todos,
use **imagem própria**.

---

## 24. Referência: esquema JSON (validação)

Esquema JSON (draft 2020-12) do `tema.json`. A IA deve validar o tema com ele. Os limites
de imagens, contraste e partículas por tela são conferidos pelo validador do Saimo
(seção 20.3) além do esquema.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://saimo-tv.com.br/temas/tema.schema.json",
  "title": "Tema do Saimo TV (.saimo), formato 1",
  "type": "object",
  "required": ["formato", "id", "nome", "autor", "versao"],
  "properties": {
    "formato": { "const": 1 },
    "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$" },
    "nome": { "type": "string", "minLength": 1, "maxLength": 30 },
    "autor": { "type": "string", "minLength": 1, "maxLength": 30 },
    "versao": { "type": "string", "pattern": "^\\d+\\.\\d+\\.\\d+$" },
    "descricao": { "type": "string", "maxLength": 140 },
    "idioma": { "enum": ["pt-BR", "en", "es"] },
    "etiquetas": { "type": "array", "maxItems": 6, "uniqueItems": true, "items": { "enum": [
      "natal","ano-novo","carnaval","pascoa","halloween","junino","inverno","neve","futebol","espaco","natureza",
      "oceano","neon","minimalista","retro","anime","games","kids","escuro","claro","colorido",
      "vidro","animado","acessivel"] } },
    "appMinimo": { "type": "string", "pattern": "^\\d+\\.\\d+\\.\\d+$" },
    "base": { "enum": ["escuro", "claro", "amoled", "alto-contraste"] },
    "licenca": { "type": "string", "maxLength": 40 },
    "cores": { "$ref": "#/$defs/cores" },
    "tipografia": { "$ref": "#/$defs/tipografia" },
    "textos": { "type": "object", "additionalProperties": {
      "anyOf": [ { "type": "string", "maxLength": 200 },
                 { "type": "object", "properties": { "um": { "type": "string" }, "outros": { "type": "string" } } },
                 { "type": "object", "additionalProperties": { "anyOf": [ { "type": "string" }, { "type": "object" } ] } } ] } },
    "icones": { "type": "object", "properties": {
        "estilo": { "enum": ["preenchido", "contorno", "arredondado", "agudo", "duotom"] } },
      "additionalProperties": { "$ref": "#/$defs/icone" } },
    "fundos": { "type": "object", "additionalProperties": { "$ref": "#/$defs/fundo" } },
    "marca": { "type": "object", "properties": {
      "abertura": { "type": "object", "properties": {
        "imagem": { "$ref": "#/$defs/arquivo" }, "fundo": { "$ref": "#/$defs/corOuGradiente" },
        "duracao": { "type": "number", "minimum": 0.5, "maximum": 2 } } } } },
    "layout": { "$ref": "#/$defs/layout" },
    "materiais": { "$ref": "#/$defs/materiais" },
    "efeitosFundo": { "type": "array", "maxItems": 3, "items": { "$ref": "#/$defs/efeitoFundo" } },
    "efeitosBotao": { "type": "array", "maxItems": 12, "items": { "$ref": "#/$defs/efeitoBotao" } },
    "acumulo": { "type": "object", "properties": {
      "efeito": { "enum": ["neve", "areia", "folhas", "petalas", "confete", "personalizado"] },
      "em": { "type": "array", "items": { "enum": ["cartoes", "botoes", "menu", "linhas"] } },
      "cor": { "$ref": "#/$defs/cor" },
      "alturaMax": { "type": "number", "minimum": 2, "maximum": 24 },
      "tempo": { "type": "number", "minimum": 5, "maximum": 600 },
      "pousar": { "type": "number", "minimum": 0, "maximum": 1 },
      "cairAo": { "type": "array", "items": { "enum": ["clique", "abrir", "foco"] } },
      "brilho": { "type": "number", "minimum": 0, "maximum": 1 },
      "imagem": { "$ref": "#/$defs/arquivo" },
      "telas": { "anyOf": [ { "const": "todas" }, { "type": "array", "items": { "type": "string" } } ] } } },
    "foco": { "$ref": "#/$defs/foco" },
    "animacoes": { "$ref": "#/$defs/animacoes" },
    "enfeites": { "type": "object", "properties": { "elenco": { "type": "object", "properties": {
      "imagem": { "$ref": "#/$defs/arquivo" }, "tamanho": { "type": "number", "minimum": 0.2, "maximum": 1.5 },
      "deslocamentoX": { "type": "number", "minimum": -1, "maximum": 1 }, "deslocamentoY": { "type": "number", "minimum": -1, "maximum": 1 },
      "girar": { "type": "number", "minimum": -180, "maximum": 180 },
      "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 6 }, "cor": { "$ref": "#/$defs/cor" } } }
    } } } },
    "barras": { "type": "object", "properties": {
      "padrao": { "$ref": "#/$defs/barra" }, "aoVivo": { "$ref": "#/$defs/barra" }, "filmes": { "$ref": "#/$defs/barra" } } },
    "sons": { "type": "object", "properties": {
        "volume": { "type": "number", "minimum": 0, "maximum": 1 } },
      "additionalProperties": { "$ref": "#/$defs/arquivo" } },
    "telas": { "type": "object", "additionalProperties": { "$ref": "#/$defs/parcial" } },
    "controleRemoto": { "type": "object", "properties": {
      "estilo": { "enum": ["redondo", "quadrado", "minimal"] },
      "tamanhoBotoes": { "enum": ["pequeno", "medio", "grande"] },
      "direcional": { "enum": ["anel", "cruz", "touchpad"] },
      "material": { "type": "string" },
      "vibrar": { "type": "boolean" },
      "mostrarTeclado": { "type": "boolean" } } },
    "aparelhos": { "type": "object", "additionalProperties": { "$ref": "#/$defs/parcial" } }
  },
  "$defs": {
    "arquivo": { "type": "string", "pattern": "^(imagens|icones|particulas|fontes|sons|videos|previa)/[a-z0-9_-]{1,40}(@2x)?\\.(jpg|png|webp|ttf|otf|ogg|m4a|mp4)$" },
    "cor": { "type": "string", "pattern": "^(#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?|@[a-zA-Z]+(/[0-9]{1,3})?)$" },
    "gradiente": { "type": "object", "required": ["gradiente"], "properties": {
      "gradiente": { "type": "array", "minItems": 2, "maxItems": 4, "items": { "$ref": "#/$defs/cor" } },
      "angulo": { "type": "number", "minimum": 0, "maximum": 360 },
      "tipo": { "enum": ["linear", "radial"] } } },
    "corOuGradiente": { "anyOf": [ { "$ref": "#/$defs/cor" }, { "$ref": "#/$defs/gradiente" } ] },
    "faixa": { "anyOf": [ { "type": "number" }, { "type": "array", "minItems": 2, "maxItems": 2, "items": { "type": "number" } } ] },
    "cores": { "type": "object", "additionalProperties": { "$ref": "#/$defs/corOuGradiente" } },
    "estiloTexto": { "type": "object", "properties": {
      "fonte": { "enum": ["titulo", "texto", "destaque"] },
      "tamanho": { "type": "number", "minimum": 10, "maximum": 64 },
      "peso": { "enum": [300, 400, 500, 600, 700, 800] },
      "espacamento": { "type": "number", "minimum": -1, "maximum": 4 },
      "maiusculas": { "type": "boolean" } } },
    "tipografia": { "type": "object", "properties": {
      "fontes": { "type": "object", "maxProperties": 3, "additionalProperties": {
        "anyOf": [ { "$ref": "#/$defs/arquivo" },
                   { "enum": ["embutida:inter","embutida:roboto","embutida:poppins","embutida:montserrat","embutida:bebas","embutida:nunito","embutida:mono"] } ] } },
      "escala": { "type": "number", "minimum": 0.85, "maximum": 1.3 },
      "estilos": { "type": "object", "additionalProperties": { "$ref": "#/$defs/estiloTexto" } } } },
    "icone": { "anyOf": [
      { "$ref": "#/$defs/arquivo" },
      { "type": "string", "pattern": "^material:[a-z0-9_]+$" },
      { "type": "object", "required": ["arquivo"], "properties": { "arquivo": { "$ref": "#/$defs/arquivo" }, "colorido": { "type": "boolean" } } },
      { "type": "object", "required": ["material"], "properties": { "material": { "type": "string" }, "cor": { "$ref": "#/$defs/cor" } } } ] },
    "fundo": { "type": "object", "properties": {
      "imagem": { "$ref": "#/$defs/arquivo" }, "imagemEmPe": { "$ref": "#/$defs/arquivo" },
      "video": { "$ref": "#/$defs/arquivo" }, "cor": { "$ref": "#/$defs/corOuGradiente" },
      "ajuste": { "enum": ["cobrir", "conter", "repetir"] },
      "posicao": { "enum": ["centro", "topo", "base", "esquerda", "direita"] },
      "desfoque": { "type": "number", "minimum": 0, "maximum": 30 },
      "escurecer": { "type": "number", "minimum": 0, "maximum": 0.9 },
      "movimento": { "enum": ["nenhum", "paralaxe", "zoomLento"] } } },
    "secao": { "type": "object", "properties": {
      "modo": { "enum": ["cartoes", "lista", "fileiras", "compacto"] },
      "formato": { "enum": ["poster", "paisagem", "quadrado", "circulo"] },
      "tamanho": { "enum": ["pequeno", "medio", "grande"] },
      "colunas": { "type": "integer", "minimum": 1, "maximum": 10 },
      "proporcao": { "type": "number", "minimum": 0.4, "maximum": 3 },
      "largura": { "type": "number", "minimum": 80, "maximum": 480 },
      "espacamento": { "type": "number", "minimum": 0, "maximum": 48 },
      "espacamentoLinhas": { "type": "number", "minimum": 0, "maximum": 64 },
      "alinharTitulo": { "enum": ["inicio", "centro", "fim"] },
      "cartao": { "type": "object", "properties": {
        "fundo": { "$ref": "#/$defs/corOuGradiente" },
        "borda": { "type": "object", "properties": {
          "largura": { "type": "number", "minimum": 0, "maximum": 6 }, "cor": { "$ref": "#/$defs/cor" } } },
        "preenchimento": { "type": "number", "minimum": 0, "maximum": 24 },
        "sombra": { "enum": ["nenhuma", "leve", "media", "forte"] } } },
      "mostrarTitulo": { "enum": ["embaixo", "sobre", "ao-focar", "nunca"] },
      "cantos": { "type": "number", "minimum": 0, "maximum": 32 },
      "altura": { "enum": ["baixa", "media", "alta"] },
      "separador": { "enum": ["linha", "espaco", "nenhum"] } } },
    "bordaLarga": { "type": "object", "properties": {
      "largura": { "type": "number", "minimum": 0, "maximum": 6 }, "cor": { "$ref": "#/$defs/cor" } } },
    "estado": { "type": "object", "properties": {
      "fundo": { "$ref": "#/$defs/corOuGradiente" }, "texto": { "$ref": "#/$defs/cor" }, "borda": { "$ref": "#/$defs/bordaLarga" } } },
    "painel": { "type": "object", "properties": {
      "fundo": { "$ref": "#/$defs/corOuGradiente" },
      "brilho": { "type": "number", "minimum": 0, "maximum": 100 },
      "borda": { "$ref": "#/$defs/bordaLarga" },
      "cantos": { "type": "number", "minimum": 0, "maximum": 40 } } },
    "layout": { "type": "object", "properties": {
      "formaPadrao": { "type": "object", "properties": {
        "cantos": { "type": "number", "minimum": 0, "maximum": 32 },
        "sombra": { "enum": ["nenhuma", "leve", "media", "forte"] },
        "espacamento": { "type": "number", "minimum": 4, "maximum": 32 } } },
      "secoes": { "type": "object", "additionalProperties": { "$ref": "#/$defs/secao" } },
      "menu": { "type": "object", "properties": {
        "posicao": { "enum": ["lateral", "topo", "inferior"] },
        "lugar": { "enum": ["topo", "baixo", "esquerda", "direita", "canto-cima-esquerda", "canto-cima-direita", "canto-baixo-esquerda", "canto-baixo-direita"] },
        "direcao": { "enum": ["horizontal", "vertical"] },
        "flutuante": { "type": "boolean" },
        "alinhamento": { "enum": ["inicio", "centro", "fim"] },
        "margem": { "type": "number", "minimum": 0, "maximum": 64 },
        "espacamento": { "type": "number", "minimum": 0, "maximum": 32 },
        "tamanho": { "enum": ["pequeno", "medio", "grande"] },
        "cantos": { "type": "number", "minimum": 0, "maximum": 40 },
        "fundo": { "$ref": "#/$defs/corOuGradiente" },
        "borda": { "type": "object", "properties": {
          "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } },
        "estilo": { "enum": ["icones", "texto", "icones-e-texto"] },
        "recolhido": { "type": "boolean" },
        "ordem": { "type": "array", "items": { "type": "string" } },
        "ocultar": { "type": "array", "items": { "not": { "enum": ["ajustes", "temas"] } } } } },
      "fileiras": { "type": "object", "properties": {
        "organizar": { "enum": ["tipo", "genero", "novidades"] },
        "ordem": { "type": "array", "maxItems": 40, "items": { "type": "string", "maxLength": 60 } },
        "ocultar": { "type": "array", "maxItems": 40, "items": { "type": "string", "maxLength": 60 } } } },
      "aoVivo": { "type": "object", "properties": {
        "formato": { "enum": ["padrao", "paineis"] },
        "ordem": { "type": "array", "maxItems": 4, "uniqueItems": true, "items": { "enum": ["menu", "categorias", "canais", "video"] } },
        "margem": { "type": "number", "minimum": 0, "maximum": 48 },
        "espaco": { "type": "number", "minimum": 0, "maximum": 32 },
        "larguras": { "type": "object", "properties": {
          "menu": { "type": "number", "minimum": 3, "maximum": 20 },
          "categorias": { "type": "number", "minimum": 10, "maximum": 32 },
          "canais": { "type": "number", "minimum": 20, "maximum": 55 } } },
        "alturaVideo": { "type": "number", "minimum": 25, "maximum": 100 },
        "programa": { "enum": ["embaixo", "em-cima", "oculto"] },
        "painel": { "$ref": "#/$defs/painel" },
        "paineis": { "type": "object", "additionalProperties": false, "properties": {
          "menu": { "$ref": "#/$defs/painel" }, "categorias": { "$ref": "#/$defs/painel" }, "canais": { "$ref": "#/$defs/painel" },
          "video": { "$ref": "#/$defs/painel" }, "programa": { "$ref": "#/$defs/painel" } } },
        "categoria": { "type": "object", "properties": {
          "altura": { "type": "number", "minimum": 20, "maximum": 60 },
          "espaco": { "type": "number", "minimum": 0, "maximum": 20 },
          "tamanho": { "type": "number", "minimum": 10, "maximum": 24 },
          "cantos": { "type": "number", "minimum": 0, "maximum": 40 },
          "alinhar": { "enum": ["inicio", "centro", "fim"] },
          "fundo": { "$ref": "#/$defs/corOuGradiente" }, "texto": { "$ref": "#/$defs/cor" }, "borda": { "$ref": "#/$defs/bordaLarga" },
          "atual": { "$ref": "#/$defs/estado" }, "foco": { "$ref": "#/$defs/estado" } } },
        "canal": { "type": "object", "properties": {
          "altura": { "type": "number", "minimum": 40, "maximum": 120 },
          "espaco": { "type": "number", "minimum": 0, "maximum": 20 },
          "tamanho": { "type": "number", "minimum": 12, "maximum": 28 },
          "cantos": { "type": "number", "minimum": 0, "maximum": 40 },
          "logo": { "type": "object", "properties": {
            "fundo": { "$ref": "#/$defs/corOuGradiente" }, "cantos": { "type": "number", "minimum": 0, "maximum": 40 } } },
          "ocultar": { "type": "array", "items": { "enum": ["numero", "logo", "programa", "progresso", "grupo"] } },
          "fundo": { "$ref": "#/$defs/corOuGradiente" }, "texto": { "$ref": "#/$defs/cor" }, "borda": { "$ref": "#/$defs/bordaLarga" },
          "atual": { "$ref": "#/$defs/estado" }, "foco": { "$ref": "#/$defs/estado" } } },
        "textos": { "type": "object", "properties": {
          "titulo": { "$ref": "#/$defs/cor" }, "secundario": { "$ref": "#/$defs/cor" }, "destaque": { "$ref": "#/$defs/cor" } } },
        "titulos": { "type": "boolean" }, "contador": { "type": "boolean" }, "dicas": { "type": "boolean" } } },
      "densidade": { "enum": ["compacta", "confortavel", "espacosa"] } } },
    "materiais": { "type": "object", "properties": {
      "aplicar": { "type": "object", "additionalProperties": { "type": "string" } } },
      "additionalProperties": { "type": "object", "properties": {
        "tipo": { "enum": ["liso", "vidroLiquido", "fosco", "metal", "transparente"] },
        "desfoque": { "type": "number", "minimum": 0, "maximum": 40 },
        "tom": { "$ref": "#/$defs/cor" },
        "saturacao": { "type": "number", "minimum": 1, "maximum": 2 },
        "refracao": { "type": "number", "minimum": 0, "maximum": 1 },
        "brilhoBorda": { "type": "number", "minimum": 0, "maximum": 1 },
        "reflexo": { "enum": ["nenhum", "suave", "forte"] },
        "granulado": { "type": "number", "minimum": 0, "maximum": 0.1 } } } },
    "efeitoFundo": { "type": "object", "required": ["efeito"], "properties": {
      "efeito": { "enum": ["neve","chuva","meteoros","estrelas","bolhas","folhas","petalas","confete","vagalumes",
                           "coracoes","fogosArtificio","brasas","poeira","aurora","nevoa","gradienteVivo","ondas","matrix","personalizado","passante"] },
      "telas": { "anyOf": [ { "const": "todas" }, { "type": "array", "items": { "type": "string" } } ] },
      "quantidade": { "type": "integer", "minimum": 1, "maximum": 120 },
      "velocidade": { "type": "number", "minimum": 0.1, "maximum": 3 },
      "tamanho": { "$ref": "#/$defs/faixa" }, "opacidade": { "$ref": "#/$defs/faixa" },
      "cor": { "$ref": "#/$defs/corOuGradiente" },
      "cores": { "type": "array", "maxItems": 6, "items": { "$ref": "#/$defs/cor" } },
      "camada": { "enum": ["atras", "frente"] },
      "brilho": { "type": "number", "minimum": 0, "maximum": 1 },
      "imagem": { "$ref": "#/$defs/arquivo" },
      "texto": { "type": "string", "maxLength": 20 },
      "inicio": { "type": "string", "pattern": "^\\d{2}-\\d{2}$" },
      "fim": { "type": "string", "pattern": "^\\d{2}-\\d{2}$" } } },
    "efeitoBotao": { "type": "object", "required": ["efeito"], "properties": {
      "botoes": { "type": "array", "items": { "type": "string" } },
      "gatilho": { "enum": ["clique", "foco", "segurar"] },
      "efeito": { "enum": ["fogo","neve","confete","faiscas","coracoes","estrelas","bolhas","onda","brilho",
                           "pulso","tremer","raio","fumaca","personalizado"] },
      "intensidade": { "type": "number", "minimum": 0.1, "maximum": 1 },
      "quantidade": { "type": "integer", "minimum": 5, "maximum": 60 },
      "duracao": { "type": "number", "minimum": 0.3, "maximum": 3 },
      "alcance": { "enum": ["botao", "tela"] },
      "crescer": { "type": "boolean" },
      "cor": { "$ref": "#/$defs/corOuGradiente" },
      "imagem": { "$ref": "#/$defs/arquivo" } } },
    "foco": { "type": "object", "properties": {
      "escala": { "type": "number", "minimum": 1, "maximum": 1.2 },
      "animacao": { "enum": ["nenhuma", "pulsar", "respirar", "brilhoCorrendo"] },
      "elevar": { "type": "boolean" } } },
    "animacoes": { "type": "object", "properties": {
      "velocidade": { "type": "number", "minimum": 0, "maximum": 2 },
      "transicaoTela": { "enum": ["nenhuma", "esmaecer", "deslizar", "zoom", "vidro"] },
      "entradaCartoes": { "enum": ["nenhuma", "esmaecer", "cascata", "subir"] },
      "curva": { "enum": ["linear", "suave", "mola"] } } },
    "barra": { "type": "object", "properties": {
      "altura": { "type": "number", "minimum": 2, "maximum": 40 },
      "alturaFoco": { "type": "number", "minimum": 2, "maximum": 48 },
      "cantos": { "anyOf": [ { "enum": ["redondo", "reto"] }, { "type": "number", "minimum": 0, "maximum": 24 } ] },
      "trilho": { "$ref": "#/$defs/corOuGradiente" },
      "trilhoImagem": { "$ref": "#/$defs/arquivo" },
      "carregado": { "$ref": "#/$defs/corOuGradiente" },
      "preenchimento": { "$ref": "#/$defs/corOuGradiente" },
      "preenchimentoImagem": { "$ref": "#/$defs/arquivo" },
      "imagemModo": { "enum": ["esticar", "repetir"] },
      "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } },
      "brilho": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/cor" }, "raio": { "type": "number", "minimum": 0, "maximum": 30 }, "intensidade": { "type": "number", "minimum": 0, "maximum": 1 } } },
      "animacao": { "enum": ["nenhuma", "listras", "brilhoCorrendo", "pulso"] },
      "marcador": { "type": "object", "properties": {
        "formato": { "enum": ["nenhum", "circulo", "quadrado", "losango", "estrela", "coracao", "imagem"] },
        "imagem": { "$ref": "#/$defs/arquivo" },
        "tamanho": { "type": "number", "minimum": 0, "maximum": 64 },
        "cor": { "$ref": "#/$defs/cor" },
        "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } },
        "brilho": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/cor" }, "raio": { "type": "number", "minimum": 0, "maximum": 30 }, "intensidade": { "type": "number", "minimum": 0, "maximum": 1 } } },
        "girar": { "type": "number", "minimum": 0, "maximum": 360 },
        "soAoFocar": { "type": "boolean" } } },
      "tempo": { "type": "object", "properties": {
        "posicao": { "enum": ["abaixo", "acima", "lados", "escondido"] },
        "cor": { "$ref": "#/$defs/cor" },
        "tamanho": { "type": "number", "minimum": 9, "maximum": 28 },
        "formato": { "enum": ["relogio", "restante", "porcentagem"] },
        "fonte": { "enum": ["titulo", "texto", "destaque"] } } },
      "espaco": { "type": "object", "properties": {
        "margemLateral": { "type": "number", "minimum": 0, "maximum": 120 },
        "margemInferior": { "type": "number", "minimum": 0, "maximum": 120 },
        "distanciaTempo": { "type": "number", "minimum": 0, "maximum": 24 } } },
      "painel": { "type": "object", "properties": {
        "cor": { "$ref": "#/$defs/corOuGradiente" },
        "imagem": { "$ref": "#/$defs/arquivo" },
        "material": { "type": "string", "maxLength": 30 },
        "cantos": { "type": "number", "minimum": 0, "maximum": 40 },
        "preenchimento": { "type": "number", "minimum": 0, "maximum": 40 } } },
      "ponta": { "type": "object", "properties": {
        "efeito": { "enum": ["nenhum", "faiscas", "neve", "estrelas", "coracoes", "imagem"] },
        "cor": { "$ref": "#/$defs/cor" },
        "cores": { "type": "array", "maxItems": 4, "items": { "$ref": "#/$defs/cor" } },
        "quantidade": { "type": "number", "minimum": 0, "maximum": 24 },
        "imagem": { "$ref": "#/$defs/arquivo" } } },
      "acompanhantes": { "type": "array", "maxItems": 4, "items": { "type": "object", "required": ["imagem"], "properties": {
        "imagem": { "$ref": "#/$defs/arquivo" },
        "tamanho": { "type": "number", "minimum": 8, "maximum": 96 },
        "ancora": { "enum": ["marcador", "inicio", "fim", "centro"] },
        "deslocamentoX": { "type": "number", "minimum": -60, "maximum": 60 },
        "deslocamentoY": { "type": "number", "minimum": -60, "maximum": 60 },
        "girar": { "type": "number", "minimum": -360, "maximum": 360 },
        "balancar": { "type": "boolean" } } } },
      "botoes": { "type": "object", "properties": {
        "cor": { "$ref": "#/$defs/corOuGradiente" }, "imagem": { "$ref": "#/$defs/arquivo" }, "icone": { "$ref": "#/$defs/cor" },
        "cantos": { "anyOf": [{ "enum": ["redondo", "reto"] }, { "type": "number", "minimum": 0, "maximum": 40 }] },
        "tamanho": { "type": "number", "minimum": 0.7, "maximum": 1.6 }, "espaco": { "type": "number", "minimum": 0, "maximum": 40 },
        "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } },
        "brilho": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/cor" }, "raio": { "type": "number", "minimum": 0, "maximum": 30 }, "intensidade": { "type": "number", "minimum": 0, "maximum": 1 } } },
        "rotulo": { "enum": ["padrao", "nunca"] }, "alinhar": { "enum": ["padrao", "inicio", "centro", "fim"] },
        "foco": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/corOuGradiente" }, "icone": { "$ref": "#/$defs/cor" },
          "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } } } },
        "principal": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/corOuGradiente" }, "imagem": { "$ref": "#/$defs/arquivo" }, "icone": { "$ref": "#/$defs/cor" },
          "tamanho": { "type": "number", "minimum": 0.7, "maximum": 2 },
          "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } } } }
      } },
      "pular": { "type": "object", "properties": {
        "cor": { "$ref": "#/$defs/corOuGradiente" }, "imagem": { "$ref": "#/$defs/arquivo" }, "icone": { "$ref": "#/$defs/cor" },
        "cantos": { "anyOf": [{ "enum": ["redondo", "reto"] }, { "type": "number", "minimum": 0, "maximum": 40 }] },
        "tamanho": { "type": "number", "minimum": 0.7, "maximum": 1.6 },
        "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } },
        "brilho": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/cor" }, "raio": { "type": "number", "minimum": 0, "maximum": 30 }, "intensidade": { "type": "number", "minimum": 0, "maximum": 1 } } },
        "foco": { "type": "object", "properties": { "cor": { "$ref": "#/$defs/corOuGradiente" }, "icone": { "$ref": "#/$defs/cor" },
          "borda": { "type": "object", "properties": { "largura": { "type": "number", "minimum": 0, "maximum": 4 }, "cor": { "$ref": "#/$defs/cor" } } } } },
        "mostrarIcone": { "type": "boolean" },
        "lugar": { "enum": ["padrao", "baixo-esquerda", "baixo-centro", "baixo-direita", "cima-esquerda", "cima-centro", "cima-direita"] },
        "margemLateral": { "type": "number", "minimum": 0, "maximum": 200 }, "margemVertical": { "type": "number", "minimum": 0, "maximum": 300 },
        "animacao": { "enum": ["nenhuma", "pulsar", "respirar"] }
      } },
      "selo": { "type": "object", "properties": {
        "forma": { "enum": ["pilula", "ponto", "nenhum"] },
        "cor": { "$ref": "#/$defs/cor" },
        "pulsar": { "type": "boolean" } } } } },
    "parcial": { "type": "object" }
  }
}
```

---

## 25. Erros comuns e mensagens do validador

| Mensagem | Causa | Como resolver |
|---|---|---|
| "Não achei o tema.json" | Zipou a pasta em vez do conteúdo | Zipar o conteúdo (20.2) |
| "tema.json com erro na linha X" | Vírgula sobrando/faltando, aspas | Validar o JSON; sem vírgula depois do último item |
| "Arquivo citado não existe: imagens/Fundo.jpg" | Nome diferente (maiúsculas) | Nomes só em minúsculas (3.1) |
| "Arquivo proibido: x.svg" | Extensão não aceita | Converter para PNG |
| "Imagem grande demais" | Passou de 3.3 | Reduzir/comprimir (ex.: squoosh.app) |
| "Texto pouco legível em Filmes" | Contraste < 4,5:1 | Clarear `texto` ou escurecer `superficie`/aumentar `escurecer` |
| "layout.menu.posicao não muda nada" | Campo antigo | Trocar por `lugar` (9.5) |
| "Nomes do menu pouco legíveis" | Contraste < 4,5:1 com `menu.fundo` | Escurecer ou clarear o `fundo` do menu |
| "Foco invisível" | 13.1 | Borda ≥ 2, escala ≥ 1,05 ou brilho ≥ 0,4 |
| "Marcador {n} faltando em busca.resultados" | 6.2 | Manter os marcadores |
| "Texto protegido ignorado: conta.senha" | 6.3 | Remover a linha |
| "Fonte sem acentos" | 5.4 | Usar outra fonte |
| "Partículas demais em inicio (150)" | 17.4 | Somar até 120 |
| "Pisca rápido demais" | 18 | Diminuir `piscar`/`velocidade` |
| "Tema pede o Saimo 3.10.0" | `appMinimo` maior que o app | Atualizar o app ou baixar o `appMinimo` |
| "id já existe na galeria (de outra conta)" | `id` repetido | Escolher outro `id` |

---

## 26. Perguntas frequentes

**Preciso saber programar?** Não. Com este documento, uma IA faz o `tema.json` e diz o
que você precisa mandar (fotos, ícones).

**O tema funciona offline?** Sim. Depois de instalado, tudo está no aparelho.

**O tema deixa o app mais lento?** Só se for pesado. Respeitando a seção 17 e usando
`aparelhos.fraco`, fica liso até em TV Box de 1 GB. O app também se protege sozinho
(17.3).

**Posso usar foto de um filme ou logo de um time?** Só se você tiver o direito de usar.
Na galeria, temas com marca ou arte de terceiros sem permissão são removidos.

**Por que meu fogo não aparece no Roku?** O Roku não aceita efeitos em botões (2.2,
nota 12). Lá o botão pisca na cor principal.

**Cada perfil pode ter um tema?** Sim (1).

**Escolhi outro lugar para o menu e nada mudou.** O aparelho precisa da versão do app que traz
isso, e o tema tem de usar `lugar` (`posicao` é o campo antigo, sem efeito).

**Como volto ao normal?** Ajustes → Temas → Padrão do Saimo, ou a saída de emergência
(1.1).

**Meu tema some se eu reinstalar o app?** Com Conta Saimo, o app lembra qual tema era e
baixa de novo da galeria. Tema importado por arquivo (fora da galeria) precisa ser
importado de novo.

---

*Documento do formato 1 dos temas do Saimo TV. Versões novas do formato continuam
abrindo temas antigos.*
