// Tema (.saimo) no navegador e nas TVs LG/Samsung. Sem React: o mesmo arquivo
// serve ao site e ao app de TV (tv-native). O servidor entrega o tema já
// resolvido para o aparelho; aqui só se desenha. Sem tema, nada muda.
// Contrato: SaimoPlayer/docs/temas.md.

/* eslint-disable @typescript-eslint/no-explicit-any */
import { montarBarras } from './barras';
import { desligarFundos, ligarFundos } from './fundos';
import { arrumarFileiras, CSS_DAS_FILEIRAS, desfazerFileiras } from './fileiras';
import { cssDosPaineis, definirPaineis } from './aovivo';
import { cssDasGrades, cssDoMenu, limparDisposicao } from './disposicao';
export type AppDoTema = 'site' | 'samsung' | 'lg';
export interface TemaPronto { id: string; marca?: string; versao?: string; tema: any; padroes: Record<string, string>; urls: Record<string, string> }

const CHAVE = 'saimo_tema';
const API = 'https://conta.saimo-tv.com.br';
const CARTOES = '.channel-card,.tv-card,.tv-canal,.movies-card,.cartao-capa,.cartao-largo,.cartao-radio,.vod-card-poster,.event-card,.ev-cartao,.nov-cartao,.tv-card-wide-inner,.card-info';
const BOTOES = '.ajustes-botao,.tv-btn,.tv-settings-item';
const MENU = '.tv-menu-tab,.navegacao-mobile-item,.barra-abas button';
/** Nome da aba: o texto, ou o rótulo do botão só com ícone ("Início (Alt+2)"). */
const nomeDaAba = (e: Element) => ((e.textContent || '').trim() || (e.getAttribute('aria-label') || '').replace(/ \(.*$/, '')).trim();

let app: AppDoTema = 'site';
let atual: TemaPronto | null = null;
let estilo: HTMLStyleElement | null = null;
let tela: HTMLCanvasElement | null = null;
let fundoEl: HTMLDivElement | null = null;
let observador: MutationObserver | null = null;
let desfazerBarras: () => void = () => {};
let quadro = 0;
const imagens: Record<string, HTMLImageElement> = {};

const base = () => { try { return localStorage.getItem('saimo_conta_api') || API; } catch { return API; } };

async function json(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('A galeria de temas não respondeu');
  return r.json();
}

export async function galeria(): Promise<{ id: string; nome: string; autor: string; versao?: string; sha256?: string; marca?: string }[]> {
  return (await json(`${base()}/v1/temas`)).temas;
}

export function temaEmUso(): string { return atual?.id ?? ''; }

/** Baixa o tema publicado [id] já resolvido para este aparelho e o aplica. */
export async function usarTema(id: string, aindaVale: () => boolean = () => true): Promise<void> {
  if (!id) { tirar(); return; }
  const memoria = ((navigator as any).deviceMemory || 4) * 1024;
  const j = await json(`${base()}/v1/temas/${id}/aparelho?app=${app}&memoria=${memoria}`);
  const urls: Record<string, string> = {};
  for (const p of j.arquivos as string[]) urls[p] = `${base()}/v1/temas/${id}/f?v=${String(j.sha).slice(0, 10)}&p=${encodeURIComponent(p)}`;
  if (!aindaVale()) return;
  aplicar({ id, marca: j.marca || j.sha, tema: j.tema, padroes: j.padroes || {}, urls });
}

/** Aplica um tema pronto (o site também usa com um `.saimo` aberto do aparelho). */
export function aplicar(t: TemaPronto, guardar = true): void {
  tirar(false);
  atual = t;
  if (guardar) try { localStorage.setItem(CHAVE, JSON.stringify(t)); } catch { /* sem espaço: vale até fechar */ }
  definirPaineis(t.tema.layout?.aoVivo, fundoEmCss());
  pintar();
  montarFundo();
  montarEfeitos();
  desfazerBarras = montarBarras(t.tema, t.urls, app !== 'site');
  marcarRota();
  ligarFundos(t.tema.layout?.secoes);
  trocarTextos(document.body);
  arrumarMenu();
  arrumarFileiras(t.tema.layout?.fileiras);
  observador = new MutationObserver((ms) => {
    for (const m of ms) for (let i = 0; i < m.addedNodes.length; i++) trocarTextos(m.addedNodes[i]);
    marcarRota();
    arrumarMenu();
    arrumarFileiras(t.tema.layout?.fileiras);
  });
  observador.observe(document.body, { childList: true, subtree: true });
  remedir();
}

/** O menu mudou de tamanho: quem mede a tela (a cápsula da aba aberta) mede de novo. */
const remedir = () => { setTimeout(() => window.dispatchEvent(new Event('resize')), 60); };

/** A tela aberta, para o tema mudar só a grade dela. */
function marcarRota(): void {
  const rota = location.pathname.split('/')[1] || 'home';
  if (document.documentElement.getAttribute('data-tema-rota') !== rota) document.documentElement.setAttribute('data-tema-rota', rota);
}

/** Textos, ícones e ordem do menu que o tema anterior mexeu na página: volta tudo ao original. */
const textosOriginais = new Map<Node, string>();
function desfazerNaTela(): void {
  textosOriginais.forEach((v, n) => { if (n.isConnected) n.nodeValue = v; });
  textosOriginais.clear();
  document.querySelectorAll('img[data-tema]').forEach((img) => {
    const svg = img.parentElement?.querySelector('svg');
    if (svg) (svg as unknown as HTMLElement).style.display = '';
    img.remove();
  });
  document.querySelectorAll<HTMLElement>(MENU).forEach((aba) => { aba.style.order = ''; aba.style.display = ''; });
}

function tirar(esquecer = true): void {
  atual = null;
  if (esquecer) definirPaineis(null);
  if (esquecer) try { localStorage.removeItem(CHAVE); } catch { /* ignora */ }
  observador?.disconnect(); observador = null;
  desfazerNaTela();
  desligarFundos();
  desfazerFileiras();
  desfazerBarras(); desfazerBarras = () => {};
  limparDisposicao();
  if (esquecer) remedir();
  cancelAnimationFrame(quadro);
  desligarToques();
  for (const e of [estilo, tela, fundoEl]) e?.parentNode?.removeChild(e);
  estilo = null; tela = null; fundoEl = null;
}

// ------------------------------------------------------------------ cores

/** Cores fixas do site e do app de TV (como o navegador as escreve) e o nome no tema. */
const MAPA: [string, string][] = [
  ['79, 227, 208', 'primaria'], ['79, 243, 224', 'primaria'], ['127, 240, 227', 'primaria'],
  ['168, 180, 192', 'textoSecundario'], ['148, 163, 184', 'textoSecundario'], ['159, 176, 198', 'textoSecundario'],
  ['10, 10, 10', 'fundo'], ['10, 11, 20', 'fundo'], ['6, 8, 20', 'fundo'], ['11, 14, 20', 'fundo'], ['6, 8, 12', 'fundo'], ['10, 15, 42', 'fundo'],
  ['17, 22, 30', 'superficie'], ['26, 31, 44', 'superficie'], ['22, 27, 36', 'superficie'], ['30, 41, 59', 'superficie'],
];
const PROPS = ['color', 'background-color', 'background-image', 'border-color', 'border-top-color', 'border-bottom-color', 'box-shadow', 'outline-color', 'fill', 'stroke'];

function rgbDoTema(nome: string): [string, number] | null {
  const c: string = atual?.tema.cores?.[nome];
  if (!c || c.length < 7) return null;
  const n = (i: number) => parseInt(c.substr(i, 2), 16);
  return [`${n(1)}, ${n(3)}, ${n(5)}`, c.length >= 9 ? n(7) / 255 : 1];
}

/** Telas sobre o vídeo: as letras continuam brancas mesmo em tema claro. */
const SOBRE_VIDEO = /player|osd|video|legenda|banner|controls/i;

function trocarCores(valor: string, prop: string, seletor: string): string {
  return valor.replace(/rgba?\(\s*(\d+)[, ]+(\d+)[, ]+(\d+)(\s*[,/]\s*(?:var\([^)]*\)|[\d.%]+))?\s*\)/g, (tudo, r, g, b, alfa) => {
    const rgb = `${r}, ${g}, ${b}`;
    const resto = alfa ? alfa.replace(/^\s*[,/]\s*/, ', ') : ', 1';
    const par = MAPA.find((m) => m[0] === rgb);
    let novo = par && rgbDoTema(par[1]);
    // Branco é letra, ícone ou véu: vira a cor de texto do tema (tema claro fica legível).
    if (!par && rgb === '255, 255, 255' && !SOBRE_VIDEO.test(seletor)) {
      const texto = rgbDoTema('texto');
      const veu = prop.startsWith('background') && alfa && !(parseFloat(resto.slice(2)) >= 0.6);
      if (texto && texto[0] !== rgb && (!prop.startsWith('background') || veu) && prop !== 'box-shadow') novo = texto;
    }
    // Tema claro: os escuros do site (barras, degradês) viram o fundo do tema.
    const escuro = +r <= 40 && +g <= 46 && +b <= 70 && +b >= +r && +b > 0;
    if (!novo && escuro && prop.startsWith('background') && atual?.tema.base === 'claro' && !SOBRE_VIDEO.test(seletor)) novo = rgbDoTema('fundo');
    return novo ? `rgba(${novo[0]}${resto})` : tudo;
  });
}

/** Reescreve, numa folha por cima, as regras que usam as cores fixas. */
function pintar(): void {
  const saida: string[] = [];
  const ler = (regras: any, abre: string, fecha: string) => {
    for (let i = 0; i < regras.length; i++) {
      const r = regras[i];
      if (r.cssRules && r.media) { ler(r.cssRules, `${abre}@media ${r.media.mediaText}{`, `}${fecha}`); continue; }
      if (!r.style || !r.selectorText) continue;
      const trocas: string[] = [];
      for (const p of PROPS) {
        const v: string = r.style.getPropertyValue(p);
        if (!v) continue;
        const n = trocarCores(v, p, r.selectorText);
        if (n !== v) trocas.push(`${p}:${n}${r.style.getPropertyPriority(p) ? '!important' : ''}`);
      }
      if (trocas.length) saida.push(`${abre}${r.selectorText}{${trocas.join(';')}}${fecha}`);
    }
  };
  for (let i = 0; i < document.styleSheets.length; i++) {
    try { ler((document.styleSheets[i] as CSSStyleSheet).cssRules, '', ''); } catch { /* folha de outro site */ }
  }
  // Telas de fundo liso ficam transparentes para o fundo do tema aparecer.
  const letra = rgbDoTema('texto');
  if (letra) saida.push(`body{color:rgb(${letra[0]})!important}`);
  // A cor de destaque dos Ajustes é uma variável: com tema, vale a do tema.
  const destaque = rgbDoTema('primaria');
  if (destaque) saida.push(`:root{--saimo-acento:rgb(${destaque[0]})!important;--saimo-acento-rgb:${destaque[0]}!important}`);
  saida.push('html,body{background:transparent!important}#root,#app,.tv-screen,.app{background-color:transparent!important;position:relative}.tela,.movies-page:not(.playing){background:transparent!important}');
  aparencia(saida);
  estilo = document.createElement('style');
  estilo.textContent = saida.join('\n');
  document.head.appendChild(estilo);
}

/** O fundo do tema numa linha de CSS (cor, imagem e escurecido), para quem o repete em outro lugar. */
function fundoEmCss(): string {
  const f = atual!.tema.fundo || {}, url = f.imagem && atual!.urls[f.imagem], e = f.escurecer || 0;
  const c = String(atual!.tema.cores?.fundo || '#000000');
  const lisa = `rgb(${[1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16) || 0).join(',')})`;
  return url ? `linear-gradient(rgba(0,0,0,${e}),rgba(0,0,0,${e})),url("${url}") center bottom/cover no-repeat,${lisa}` : lisa;
}

function montarFundo(): void {
  const f = atual!.tema.fundo || {};
  const caminho = window.innerHeight > window.innerWidth ? f.imagemEmPe || f.imagem : f.imagem;
  const url = caminho && atual!.urls[caminho];
  fundoEl = document.createElement('div');
  fundoEl.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:-1;pointer-events:none;background-position:center bottom;background-size:cover';
  const escuro = `rgba(0,0,0,${f.escurecer || 0})`;
  fundoEl.style.backgroundColor = atual!.tema.cores?.fundo || '#000';
  fundoEl.style.overflow = 'hidden';
  const camada = document.createElement(f.video && atual!.urls[f.video] ? 'video' : 'div') as HTMLElement;
  camada.setAttribute('data-tema-fundo', '1');
  camada.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;background-position:center bottom;background-size:cover';
  if (camada.tagName === 'VIDEO') {
    const v = camada as HTMLVideoElement;
    v.muted = true; v.loop = true; v.autoplay = true; v.setAttribute('playsinline', ''); v.src = atual!.urls[f.video];
  } else if (url) camada.style.backgroundImage = `url("${url}")`;
  if (f.desfoque) camada.style.filter = `blur(${f.desfoque}px)`;
  if (f.movimento === 'zoomLento' || f.movimento === 'paralaxe') camada.style.animation = 'tema-zoom 40s ease-in-out infinite alternate';
  const sombra = document.createElement('div');
  sombra.style.cssText = `position:absolute;top:0;left:0;width:100%;height:100%;background:${escuro}`;
  const quadros = document.createElement('style');
  quadros.textContent = '@keyframes tema-zoom{to{transform:scale(1.12)}}';
  fundoEl.appendChild(quadros); fundoEl.appendChild(camada); fundoEl.appendChild(sombra);
  document.body.appendChild(fundoEl);
}

/** Fontes, forma, vidro, foco, menu, cartões ou lista e transições: tudo por CSS. */
function aparencia(saida: string[]): void {
  const t = atual!.tema;
  const cor = (v: string | undefined, padrao: string) => (v && v[0] === '#' ? v : padrao);
  const familia = (papel: string, seletor: string) => {
    const f: string | undefined = t.tipografia?.fontes?.[papel];
    if (!f) return;
    if (f.indexOf('embutida:') === 0) {
      const nome = f.slice(9);
      saida.push(`${seletor}{font-family:"${nome === 'bebas' ? 'Bebas Neue' : nome}",${nome === 'mono' ? 'monospace' : 'sans-serif'}!important}`);
    } else if (atual!.urls[f]) {
      saida.push(`@font-face{font-family:tema-${papel};src:url("${atual!.urls[f]}")}`, `${seletor}{font-family:tema-${papel},sans-serif!important}`);
    }
  };
  familia('texto', 'body,button,input,select,textarea,div,span,p,a,li');
  familia('titulo', 'h1,h2,h3,h1 *,h2 *,h3 *');
  const escala = t.tipografia?.escala;
  if (escala && escala !== 1) saida.push(`html{font-size:${Math.round(escala * 100)}%!important}`);

  const secoes = t.layout?.secoes || {};
  const forma = t.layout?.formaPadrao || {};
  if (typeof forma.cantos === 'number') saida.push(`${CARTOES},${BOTOES},${MENU}{border-radius:${forma.cantos}px!important}`);
  const sombras: Record<string, string> = { nenhuma: 'none', leve: '0 2px 6px rgba(0,0,0,.25)', media: '0 6px 14px rgba(0,0,0,.35)', forte: '0 12px 28px rgba(0,0,0,.55)' };
  if (sombras[forma.sombra]) saida.push(`${CARTOES}{box-shadow:${sombras[forma.sombra]}!important}`);

  const vidro = (alvo: string, seletor: string) => {
    const m = t.materiais?.[alvo];
    if (!m || m.tipo === 'liso') return;
    if (m.tipo === 'transparente') { saida.push(`${seletor}{background:transparent!important}`); return; }
    if (m.tipo === 'metal') {
      saida.push(`${seletor}{background:linear-gradient(135deg,rgba(255,255,255,.32),rgba(120,130,150,.25) 45%,rgba(255,255,255,.18))!important;border:1px solid rgba(255,255,255,.35)!important}`);
      return;
    }
    const d = `blur(${m.desfoque || 16}px) saturate(${m.saturacao || 1.3})`;
    saida.push(`${seletor}{background:${cor(m.tom, 'rgba(255,255,255,.1)')}!important;-webkit-backdrop-filter:${d};backdrop-filter:${d};border:1px solid rgba(255,255,255,${m.brilhoBorda ?? 0.3})!important}`);
  };
  vidro('cartoes', CARTOES);
  vidro('botoes', BOTOES);
  vidro('menu', '.tv-menu-global,.navegacao-mobile,.barra-topo');
  // Janela é para ler (sinopse, listas): o vidro fica sobre uma base opaca, senão a tela de trás se mistura ao texto.
  if (t.materiais?.janelas && t.materiais.janelas.tipo !== 'liso') {
    const m = t.materiais.janelas;
    const base = `rgb(${(rgbDoTema('superficie') || rgbDoTema('fundo') || ['13, 16, 26'])[0]})`;
    const tom = m.tipo === 'metal' ? 'rgba(255,255,255,.12)' : m.tipo === 'transparente' ? 'rgba(0,0,0,0)' : cor(m.tom, 'rgba(255,255,255,.1)');
    saida.push(`[role="dialog"],.modal,.modal-content{background:linear-gradient(${tom},${tom}),${base}!important;border:1px solid rgba(255,255,255,${m.brilhoBorda ?? 0.3})!important}`);
  }
  // Só as peças: a camada dos controles cobre o vídeo inteiro.
  vidro('controlesPlayer', '.tv-osd-progress-line,.controls-bottom,.video-glass-controlbar');

  const foco = t.foco || {};
  const SELETOR = '.nav-focusable.focused,.nav-focusable:focus,[data-nav].focused,button:focus-visible';
  const partes: string[] = [];
  if (foco.escala) partes.push(`transform:scale(${foco.escala})!important`);
  if (foco.borda) partes.push(`outline:${foco.borda.largura}px solid ${cor(foco.borda.cor, '#fff')}!important`);
  const b = foco.brilho;
  if (b && b.intensidade > 0) partes.push(`box-shadow:0 0 ${Math.round(8 + 24 * b.intensidade)}px ${cor(b.cor, cor(foco.borda?.cor, '#fff'))}!important`);
  if (foco.fundo && foco.fundo[0] === '#') partes.push(`background-color:${foco.fundo}!important`);
  if (foco.animacao === 'pulsar' || foco.animacao === 'respirar') partes.push(`animation:tema-pulso ${foco.animacao === 'pulsar' ? 1 : 2.4}s ease-in-out infinite`);
  if (partes.length) saida.push(`${SELETOR}{${partes.join(';')}}`, '@keyframes tema-pulso{50%{filter:brightness(1.35)}}');

  const menu = t.layout?.menu || {};
  if (menu.estilo === 'texto') saida.push(`${MENU.split(',').map((s) => `${s}:not(#menu-tab-ajustes) svg,${s}:not(#menu-tab-ajustes) img[data-tema]`).join(',')}{display:none!important}`);
  if (menu.estilo === 'icones') saida.push('.tv-menu-tab:not(.tv-menu-perfil) span,.navegacao-mobile-item span{display:none!important}');

  // Lugar do menu e medidas das grades.
  saida.push(...cssDoMenu(menu.disposicao, app !== 'site'), ...cssDasGrades(secoes, app !== 'site'));
  saida.push(...cssDosPaineis(atual?.tema.layout?.aoVivo, app !== 'site'));
  if (atual?.tema.layout?.fileiras) saida.push(CSS_DAS_FILEIRAS);

  const an = t.animacoes || {};
  const vel = an.velocidade === 0 ? 0 : 1 / (an.velocidade || 1);
  const telas: Record<string, string> = { esmaecer: 'from{opacity:0}', deslizar: 'from{opacity:0;transform:translateX(40px)}', zoom: 'from{opacity:0;transform:scale(.94)}', vidro: 'from{opacity:0;filter:blur(14px)}' };
  if (vel && telas[an.transicaoTela]) saida.push(`@keyframes tema-tela{${telas[an.transicaoTela]}}`, `.tv-screen,main{animation:tema-tela ${0.3 * vel}s ease-out}`);
  if (vel && an.entradaCartoes && an.entradaCartoes !== 'nenhuma') {
    saida.push(`@keyframes tema-cartao{from{opacity:0${an.entradaCartoes === 'esmaecer' ? '' : ';transform:translateY(18px)'}}}`, `${CARTOES}{animation:tema-cartao ${0.35 * vel}s ease-out backwards}`);
    if (an.entradaCartoes === 'cascata') for (let i = 2; i <= 12; i++) saida.push(`${CARTOES.split(',').map((s) => `${s}:nth-child(${i})`).join(',')}{animation-delay:${(i - 1) * 0.04}s}`);
  }
}

/** Ordem e itens escondidos do menu. */
function arrumarMenu(): void {
  const menu = atual?.tema.layout?.menu || {};
  const secao: Record<string, string> = { Buscar: 'busca', 'Início': 'inicio', 'Ao vivo': 'aoVivo', Eventos: 'eventos', 'On Demand': 'filmes', 'Filmes e séries': 'filmes', Favoritos: 'favoritos', 'Rádios': 'radios' };
  const ordem: string[] = menu.ordem || [];
  const ocultar: string[] = menu.ocultar || [];
  if (!ordem.length && !ocultar.length) return;
  const abas = Array.from(document.querySelectorAll<HTMLElement>(MENU));
  abas.forEach((aba, i) => {
    const s = secao[nomeDaAba(aba)];
    if (s && ocultar.indexOf(s) >= 0) aba.style.display = 'none';
    const p = ordem.indexOf(s);
    // Ordem por CSS: não mexe nos elementos que o app controla.
    if (ordem.length) aba.style.order = String(p >= 0 ? p : 100 + i);
  });
}

// ------------------------------------------------------------------ textos e ícones

const ICONES_MENU: Record<string, string> = {
  'menu.busca': 'Buscar', 'menu.inicio': 'Início', 'menu.aoVivo': 'Ao vivo', 'menu.eventos': 'Eventos',
  'menu.filmes': 'On Demand', 'menu.favoritos': 'Favoritos', 'menu.radios': 'Rádios', 'menu.ajustes': 'Ajustes',
};

function trocarTextos(raiz: Node): void {
  if (!atual) return;
  const textos = atual.tema.textos || {};
  const mapa: Record<string, string> = {};
  for (const k in textos) if (typeof textos[k] === 'string' && atual.padroes[k]) mapa[atual.padroes[k]] = textos[k];
  if (Object.keys(mapa).length) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    let n: Node | null = raiz.nodeType === 3 ? raiz : w.nextNode();
    while (n) {
      const v = (n.nodeValue || '').trim();
      if (v && mapa[v]) { if (!textosOriginais.has(n)) textosOriginais.set(n, n.nodeValue || ''); n.nodeValue = mapa[v]; }
      n = w.nextNode();
    }
  }
  const icones = atual.tema.icones?.mapa || {};
  const onde = raiz.nodeType === 1 ? (raiz as Element) : raiz.parentElement;
  if (!onde) return;
  const abas = Array.from(document.querySelectorAll(MENU));
  for (const chave in ICONES_MENU) {
    const url = atual.urls[icones[chave]?.arquivo];
    if (!url) continue;
    for (const aba of abas) {
      if (nomeDaAba(aba) !== ICONES_MENU[chave] || aba.querySelector('img[data-tema]')) continue;
      const img = document.createElement('img');
      img.setAttribute('data-tema', '1');
      img.src = url;
      img.style.cssText = 'width:1.3em;height:1.3em;vertical-align:middle;margin-right:.3em';
      const svg = aba.querySelector('svg');
      if (svg) (svg as unknown as HTMLElement).style.display = 'none';
      aba.insertBefore(img, aba.firstChild);
    }
  }
}

// ------------------------------------------------------------------ efeitos

function imagem(url: string | undefined): HTMLImageElement | null {
  if (!url) return null;
  if (!imagens[url]) { imagens[url] = new Image(); imagens[url].src = url; }
  return imagens[url].complete && imagens[url].naturalWidth ? imagens[url] : null;
}

/** Há vídeo à vista? Então nada é desenhado: nunca por cima de vídeo. */
function temVideo(): boolean {
  const vs = document.getElementsByTagName('video');
  for (let i = 0; i < vs.length; i++) {
    if (vs[i].getAttribute('data-tema-fundo')) continue;
    const r = vs[i].getBoundingClientRect();
    if (r.width > 40 && r.height > 40 && vs[i].readyState > 0) return true;
  }
  // Samsung: o AVPlay desenha num <object>.
  return !!document.querySelector('object[type="application/avplayer"]:not([style*="display: none"])') && document.body.classList.contains('tocando');
}

interface Ponto { x: number; y: number; vx: number; vy: number; g: number; r: number; o: number; vida: number; cor: string; forma: string; img?: string; fase: number }

const PALETA = ['#F87171', '#FDE047', '#4ADE80', '#38BDF8', '#F472B6'];
const sortear = (a: number, b: number) => a + Math.random() * (b - a);
const uma = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

/** Desenha um ponto na forma pedida. */
function forma(c: CanvasRenderingContext2D, p: Ponto): void {
  const img = imagem(p.img ? atual!.urls[p.img] : undefined);
  c.globalAlpha = Math.max(0, Math.min(1, p.o));
  if (img) { c.drawImage(img, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); return; }
  c.fillStyle = c.strokeStyle = p.cor;
  c.beginPath();
  switch (p.forma) {
    case 'risco': c.lineWidth = Math.max(1, p.r / 4); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); c.stroke(); return;
    case 'bolha': c.lineWidth = 1.5; c.arc(p.x, p.y, p.r, 0, 6.29); c.stroke(); return;
    case 'folha': c.ellipse(p.x, p.y, p.r, p.r / 2, p.fase, 0, 6.29); break;
    case 'papel': c.save(); c.translate(p.x, p.y); c.rotate(p.fase); c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); c.restore(); return;
    case 'coracao': {
      const s = p.r;
      c.moveTo(p.x, p.y + s * 0.8);
      c.bezierCurveTo(p.x - s * 1.4, p.y - s * 0.2, p.x - s * 0.5, p.y - s * 1.1, p.x, p.y - s * 0.3);
      c.bezierCurveTo(p.x + s * 0.5, p.y - s * 1.1, p.x + s * 1.4, p.y - s * 0.2, p.x, p.y + s * 0.8);
      break;
    }
    case 'estrela':
      for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? p.r / 2.4 : p.r; c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
      break;
    case 'letra': c.font = `${Math.round(p.r * 2)}px monospace`; c.fillText(String.fromCharCode(0x30a0 + Math.floor(p.fase * 15)), p.x, p.y); return;
    case 'luz': { const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5); g.addColorStop(0, p.cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.arc(p.x, p.y, p.r * 2.5, 0, 6.29); break; }
    default: c.arc(p.x, p.y, p.r / 2, 0, 6.29);
  }
  c.fill();
}

/** Uma partícula nova de um efeito de fundo ([nascer]: fora da tela, pela borda de entrada). */
function particula(e: any, l: number, a: number, nascer: boolean): Ponto {
  const nome: string = e.efeito;
  const tam = e.tamanho || [3, 8], op = e.opacidade || [0.5, 1];
  const vel = e.velocidade || 1;
  const p: Ponto = { x: Math.random() * l, y: nascer ? -20 : Math.random() * a, vx: sortear(-12, 12), vy: sortear(30, 80) * vel, g: 0, r: sortear(tam[0], tam[1]), o: sortear(op[0], op[1]), vida: 1e9, cor: e.cor || (e.cores?.length ? uma(e.cores) : '#FFFFFF'), forma: 'ponto', img: e.imagem, fase: Math.random() * 6 };
  if (nome === 'chuva') { p.forma = 'risco'; p.vy = sortear(500, 800) * vel; p.vx = -60; p.r = Math.max(6, p.r); p.cor = e.cor || '#A5C8FF'; }
  else if (nome === 'meteoros') { p.forma = 'risco'; p.vx = -sortear(350, 600) * vel; p.vy = sortear(200, 350) * vel; p.x = Math.random() * l * 1.5; p.r = Math.max(8, p.r); }
  else if (nome === 'estrelas') { p.vx = p.vy = 0; p.y = Math.random() * a; p.forma = 'estrela'; }
  else if (nome === 'bolhas' || nome === 'brasas') { p.vy = -sortear(25, 70) * vel; p.y = nascer ? a + 20 : p.y; p.forma = nome === 'bolhas' ? 'bolha' : 'luz'; if (nome === 'brasas') { p.cor = uma(['#FDBA74', '#F97316', '#EF4444']); p.r = Math.min(p.r, 4); } }
  else if (nome === 'folhas' || nome === 'petalas') { p.forma = 'folha'; p.vx = sortear(-30, 40); p.cor = e.cor || uma(nome === 'folhas' ? ['#D97706', '#B45309', '#65A30D'] : ['#F9A8D4', '#FBCFE8', '#F472B6']); }
  else if (nome === 'confete') { p.forma = 'papel'; p.cor = e.cores?.length ? uma(e.cores) : uma(PALETA); }
  else if (nome === 'coracoes') { p.forma = 'coracao'; p.vy = -sortear(20, 50) * vel; p.y = nascer ? a + 20 : p.y; p.cor = e.cor || '#F472B6'; }
  else if (nome === 'vagalumes' || nome === 'poeira') { p.forma = nome === 'vagalumes' ? 'luz' : 'ponto'; p.vx = sortear(-15, 15); p.vy = sortear(-10, 10) * vel; p.y = Math.random() * a; p.cor = e.cor || (nome === 'vagalumes' ? '#FDE047' : '#E2E8F0'); p.r = Math.min(p.r, 5); }
  else if (nome === 'nevoa') { p.forma = 'luz'; p.vy = 0; p.vx = sortear(8, 25) * vel; p.r = sortear(60, 120); p.y = Math.random() * a; p.o = 0.08; }
  else if (nome === 'matrix') { p.forma = 'letra'; p.vx = 0; p.vy = sortear(120, 260) * vel; p.cor = e.cor || '#22C55E'; p.r = Math.max(7, p.r); }
  else if (nome === 'fogosArtificio') { p.vx = p.vy = 0; p.o = 0; p.vida = 0; }
  else if (nome === 'neve') { p.forma = 'ponto'; p.r = Math.max(2, p.r); }
  return p;
}

/** Aurora, ondas e gradiente vivo são faixas, não partículas. */
function faixas(c: CanvasRenderingContext2D, e: any, l: number, a: number, t: number): void {
  const cores: string[] = e.cores?.length ? e.cores : ['#4FE3D0', '#7C5CFF', '#22C55E'];
  const vel = e.velocidade || 1;
  if (e.efeito === 'gradienteVivo') {
    const g = c.createLinearGradient(l * (0.5 + 0.5 * Math.sin(t * 0.2 * vel)), 0, l * (0.5 - 0.5 * Math.sin(t * 0.2 * vel)), a);
    cores.forEach((cor, i) => g.addColorStop(i / Math.max(1, cores.length - 1), cor.slice(0, 7)));
    c.globalAlpha = 0.18; c.fillStyle = g; c.fillRect(0, 0, l, a);
    return;
  }
  const base = e.efeito === 'ondas' ? a * 0.85 : a * 0.2;
  cores.forEach((cor, i) => {
    c.globalAlpha = 0.14; c.fillStyle = cor.slice(0, 7);
    c.beginPath(); c.moveTo(0, base);
    for (let x = 0; x <= l; x += 24) c.lineTo(x, base + i * 24 + Math.sin(x / 140 + t * vel + i * 2) * 32);
    if (e.efeito === 'ondas') { c.lineTo(l, a); c.lineTo(0, a); } else { c.lineTo(l, base + 160 + i * 24); c.lineTo(0, base + 160 + i * 24); }
    c.closePath(); c.fill();
  });
}

/** Efeito do toque: fogo, neve, confete, onda… */
function estouro(e: any, x: number, y: number): Ponto[] {
  const nome: string = e.efeito, n = Math.min(e.quantidade || 20, 60), dura = e.duracao || 1;
  if (['onda', 'brilho', 'pulso', 'tremer', 'raio'].indexOf(nome) >= 0) {
    return [{ x, y, vx: 0, vy: 0, g: 0, r: 12, o: 1, vida: dura, cor: e.cor || '#FFFFFF', forma: 'anel', fase: 0 }];
  }
  const l: Ponto[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.29, v = sortear(50, 200);
    const p: Ponto = { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, r: sortear(3, 8), o: 1, vida: dura, cor: e.cor || (e.cores?.length ? uma(e.cores) : uma(PALETA)), forma: 'ponto', img: e.imagem, fase: a };
    if (nome === 'fogo' || nome === 'fumaca') { p.vx = sortear(-30, 30); p.vy = -sortear(40, 170); p.g = -60; p.r = sortear(8, 20); p.forma = 'luz'; p.cor = nome === 'fogo' ? uma(['#FDE047', '#FB923C', '#EF4444']) : '#94A3B8'; }
    else if (nome === 'neve') { p.cor = '#FFFFFF'; p.vy = -sortear(0, 60); p.vx = sortear(-70, 70); }
    else if (nome === 'confete') p.forma = 'papel';
    else if (nome === 'coracoes') { p.forma = 'coracao'; p.cor = e.cor || '#F472B6'; }
    else if (nome === 'estrelas') { p.forma = 'estrela'; p.cor = e.cor || '#FDE047'; }
    else if (nome === 'bolhas') { p.forma = 'bolha'; p.g = -120; p.cor = e.cor || '#BAE6FD'; }
    else if (nome === 'faiscas') { p.forma = 'risco'; p.cor = e.cor || '#FDBA74'; p.vx *= 2; p.vy *= 2; }
    l.push(p);
  }
  return l;
}

let desligarToques = () => {};

/** Sons do tema (foco, clique…). */
function tocar(nome: string): void {
  const s = atual?.tema.sons;
  const url = s && atual!.urls[s[nome]];
  if (!url || temVideo()) return;
  const a = new Audio(url);
  a.volume = s.volume ?? 0.5;
  a.play()?.catch(() => {});
}

function montarEfeitos(): void {
  const t = atual!.tema;
  const fundos: any[] = (t.efeitosFundo || []).filter((e: any) => e.efeito !== 'passante');
  const passante = (t.efeitosFundo || []).find((e: any) => e.efeito === 'passante');
  const acumulo = t.acumulo;
  const toques: any[] = t.efeitosBotao || [];
  tela = document.createElement('canvas');
  tela.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  document.body.appendChild(tela);
  const c = tela.getContext('2d')!;
  let l = window.innerWidth, a = window.innerHeight;
  const grupos = fundos.map((e) => ({ e, pontos: [] as Ponto[], proximo: 0 }));
  let soltos: Ponto[] = [];
  const caiu = new WeakMap<Element, number>();
  let antes = performance.now(), proximo = antes + 3000, voo = 0;

  const no = (el: Element | null) => el?.closest?.(`${CARTOES},${BOTOES},${MENU},button,[data-nav]`) || null;
  const disparar = (alvo: Element, gatilho: string) => {
    if (!atual || temVideo()) return;
    const r = alvo.getBoundingClientRect();
    for (const e of toques) if ((e.gatilho || 'clique') === gatilho) soltos = soltos.concat(estouro(e, r.left + r.width / 2, r.top + r.height / 2)).slice(-200);
    if (acumulo && (acumulo.cairAo || []).indexOf(gatilho === 'foco' ? 'foco' : 'clique') >= 0) {
      caiu.set(alvo, performance.now());
      for (let i = 0; i < 14; i++) soltos.push({ x: r.left + Math.random() * r.width, y: r.top, vx: sortear(-30, 30), vy: sortear(30, 120), g: 500, r: sortear(4, 9), o: 1, vida: 1.2, cor: acumulo.cor || '#FFFFFF', forma: 'ponto', fase: 0 });
    }
  };
  const clique = (ev: Event) => { const alvo = no(ev.target as Element); if (alvo) { disparar(alvo, 'clique'); tocar('clique'); } };
  let focado: Element | null = null;
  const moveu = () => setTimeout(() => {
    const alvo = document.querySelector('.nav-focusable.focused,[data-nav].focused') || document.activeElement;
    if (alvo && alvo !== focado && alvo !== document.body) { focado = alvo; disparar(alvo, 'foco'); tocar('foco'); }
  }, 30);
  const tecla = (ev: KeyboardEvent) => {
    if (ev.keyCode === 13) { const alvo = document.querySelector('.nav-focusable.focused,[data-nav].focused') || document.activeElement; if (alvo) { disparar(alvo, 'clique'); tocar('clique'); } }
    else if (ev.keyCode >= 37 && ev.keyCode <= 40) moveu();
  };
  document.addEventListener('click', clique, true);
  document.addEventListener('keydown', tecla, true);
  document.addEventListener('focusin', moveu, true);
  desligarToques = () => {
    document.removeEventListener('click', clique, true);
    document.removeEventListener('keydown', tecla, true);
    document.removeEventListener('focusin', moveu, true);
  };

  const desenhar = (agora: number) => {
    quadro = requestAnimationFrame(desenhar);
    // TV fraca: 30 quadros por segundo bastam.
    if (agora - antes < 32) return;
    const dt = Math.min(0.1, (agora - antes) / 1000);
    antes = agora;
    l = window.innerWidth; a = window.innerHeight;
    if (tela!.width !== l || tela!.height !== a) { tela!.width = l; tela!.height = a; }
    c.clearRect(0, 0, l, a);
    if (temVideo()) return;

    for (const g of grupos) {
      const nome = g.e.efeito;
      if (nome === 'aurora' || nome === 'ondas' || nome === 'gradienteVivo') { faixas(c, g.e, l, a, agora / 1000); continue; }
      if (nome === 'fogosArtificio') {
        if (agora > g.proximo) {
          g.proximo = agora + sortear(1200, 3000);
          soltos = soltos.concat(estouro({ efeito: 'estrelas', quantidade: 30, duracao: 1.4, cor: uma(PALETA) }, sortear(l * 0.1, l * 0.9), sortear(a * 0.1, a * 0.5))).slice(-200);
        }
        continue;
      }
      const n = Math.min(g.e.quantidade || 30, 90);
      while (g.pontos.length < n) g.pontos.push(particula(g.e, l, a, false));
      for (let i = 0; i < g.pontos.length; i++) {
        const p = g.pontos[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.fase += dt * (p.forma === 'letra' ? 0.6 : 1.5);
        if (p.forma === 'letra' && p.fase > 6) p.fase = 0;
        if (p.y > a + 40 || p.y < -40 || p.x < -140 || p.x > l * 1.5 + 40) g.pontos[i] = particula(g.e, l, a, true);
        const o = p.o;
        if (nome === 'estrelas' || nome === 'vagalumes') p.o = o * (0.55 + 0.45 * Math.sin(p.fase * 1.5));
        forma(c, p);
        p.o = o;
      }
    }

    if (passante) {
      const iv = passante.extra?.intervalo || [18, 28];
      if (agora > proximo) { voo = agora; proximo = agora + 8000 + sortear(iv[0], iv[1]) * 1000; }
      const p = (agora - voo) / 8000;
      const img = imagem(atual!.urls[passante.imagem]);
      if (voo && p < 1 && img) {
        const esq = passante.extra?.direcao === 'esquerda';
        const w = Math.min(420, l * 0.4), h = w * (img.naturalHeight / img.naturalWidth);
        const x = esq ? l + w - (l + w * 2) * p : -w + (l + w * 2) * p, y = a * (passante.extra?.altura?.[0] ?? 0.1);
        const texto = passante.extra?.texto;
        if (texto) {
          c.save();
          c.beginPath(); c.rect(esq ? x + w : 0, 0, Math.max(0, esq ? l - x - w : x), a); c.clip();
          c.globalAlpha = p < 0.8 ? 0.95 : Math.max(0, (1 - p) * 5);
          c.fillStyle = '#FDE68A'; c.shadowColor = '#FBBF24'; c.shadowBlur = 14;
          c.font = `bold ${Math.round(l / 16)}px sans-serif`; c.textAlign = 'center';
          c.fillText(texto, l / 2, y + h * 1.4);
          c.restore();
        }
        c.globalAlpha = 1;
        c.drawImage(img, x, y, w, h);
      }
    }

    if (acumulo) {
      const em: string[] = acumulo.em || [];
      const sel = [em.indexOf('cartoes') >= 0 ? CARTOES : '', em.indexOf('botoes') >= 0 ? BOTOES : '', em.indexOf('menu') >= 0 ? MENU : '', em.indexOf('linhas') >= 0 ? '.tv-settings-item' : ''].filter(Boolean).join(',');
      const itens = sel ? document.querySelectorAll(sel) : ([] as unknown as NodeListOf<Element>);
      const img = imagem(acumulo.imagem ? atual!.urls[acumulo.imagem] : undefined);
      c.fillStyle = acumulo.cor || '#F4F9FF';
      let vistos = 0;
      for (let i = 0; i < itens.length && vistos < 60; i++) {
        const r = itens[i].getBoundingClientRect();
        if (r.bottom < 0 || r.top > a || r.width < 30 || r.right < 0 || r.left > l) continue;
        // Coberto por outra coisa (janela aberta, cabeçalho)? Não desenha.
        const topo = document.elementFromPoint(Math.min(l - 1, Math.max(0, r.left + r.width / 2)), Math.min(a - 1, Math.max(0, r.top + 6)));
        if (topo && !itens[i].contains(topo)) continue;
        vistos++;
        const q = caiu.get(itens[i]);
        const cheio = q ? Math.min(1, (agora - q) / 1000 / (acumulo.tempo || 45)) : 1;
        const alt = Math.min(14, (acumulo.alturaMax || 10) * 0.8) * cheio;
        if (alt < 1) continue;
        c.globalAlpha = 0.95;
        if (img) { c.drawImage(img, r.left, r.top - alt, r.width, alt * 1.6); continue; }
        c.beginPath();
        c.moveTo(r.left + 6, r.top + 3);
        for (let x = 0; x <= r.width - 12; x += 12) c.quadraticCurveTo(r.left + 6 + x + 6, r.top - alt * (0.7 + 0.5 * Math.abs(Math.sin((r.left + x) / 31))), Math.min(r.right - 6, r.left + 6 + x + 12), r.top + 1);
        c.lineTo(r.right - 6, r.top + 3);
        c.closePath(); c.fill();
      }
    }

    soltos = soltos.filter((p) => (p.vida -= dt) > 0);
    for (const p of soltos) {
      if (p.forma === 'anel') {
        p.r += 140 * dt; c.globalAlpha = Math.min(1, p.vida); c.strokeStyle = p.cor; c.lineWidth = 3;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.stroke();
        continue;
      }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.fase += dt * 4;
      p.o = Math.min(1, p.vida);
      forma(c, p);
    }
    c.globalAlpha = 1;
  };
  quadro = requestAnimationFrame(desenhar);
}

let conferidoEm = 0;

/** "1.10.0" é mais nova que "1.9.3". */
function maisNova(a: string, b: string): boolean {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

/** Mudou na galeria: baixa e pinta por cima, sem recarregar a página nem parar o vídeo. */
function conferirTema(): void {
  const meu = atual;
  if (!meu || document.hidden || Date.now() - conferidoEm < 5 * 60 * 1000) return;
  conferidoEm = Date.now();
  const id = meu.id.replace('arquivo:', '');
  galeria().then((lista) => {
    const t = lista.filter((x) => x.id === id)[0];
    if (!t || atual !== meu) return;
    // Aberto de um arquivo: só a versão maior da galeria entra no lugar.
    const novo = meu.id === id ? (t.marca || t.sha256) !== meu.marca : !!meu.versao && !!t.versao && maisNova(t.versao, meu.versao);
    if (novo) return usarTema(id, () => atual === meu);
  }).catch(() => { conferidoEm = 0; });
}

/** Na abertura: aplica o tema guardado; a versão nova vem em segundo plano. */
export function iniciarTemaSaimo(qual: AppDoTema): void {
  app = qual;
  // O tema em uso se atualiza sozinho: ao abrir, ao voltar para a página e a cada 15 minutos.
  setTimeout(conferirTema, 1500);
  setInterval(conferirTema, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirTema(); });
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE) || 'null') as TemaPronto | null;
    if (!t) return;
    // Espera as folhas de estilo da primeira tela para pintar tudo.
    setTimeout(() => aplicar(t, false), 400);
  } catch { /* guardado estragado: segue sem tema */ }
}

// ------------------------------------------------------------------ escolha

/** Janela de temas, com mouse, toque e controle remoto. [abrirArquivo] só no site. */
export async function abrirTemas(abrirArquivo?: (f: File) => Promise<void>): Promise<void> {
  const caixa = document.createElement('div');
  caixa.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483600;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px';
  const painel = document.createElement('div');
  painel.style.cssText = 'background:#161b24;color:#fff;border-radius:16px;padding:24px;width:640px;max-width:100%;max-height:100%;overflow:auto;font-size:1.1em';
  painel.innerHTML = '<h2 style="margin:0 0 8px">Temas</h2><p style="margin:0 0 16px;opacity:.75">Crie e envie o seu em saimo-tv.com.br/temas</p><p data-aviso>Carregando…</p>';
  caixa.appendChild(painel);
  document.body.appendChild(caixa);
  const aviso = painel.querySelector('[data-aviso]') as HTMLElement;
  const botoes: HTMLElement[] = [];
  let foco = 0;
  const focar = (i: number) => {
    foco = (i + botoes.length) % botoes.length;
    botoes.forEach((b, n) => { b.style.outline = n === foco ? '3px solid #fff' : 'none'; });
    botoes[foco].scrollIntoView({ block: 'nearest' });
  };
  const fechar = () => { window.removeEventListener('keydown', tecla, true); caixa.remove(); };
  function tecla(e: KeyboardEvent) {
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.keyCode === 38 || e.keyCode === 37) focar(foco - 1);
    else if (e.keyCode === 40 || e.keyCode === 39) focar(foco + 1);
    else if (e.keyCode === 13) botoes[foco]?.click();
    else if ([8, 27, 461, 10009].indexOf(e.keyCode) >= 0) fechar();
  }
  const botao = (texto: string, acao: () => void) => {
    const b = document.createElement('button');
    b.textContent = texto;
    b.style.cssText = 'display:block;width:100%;text-align:left;padding:14px 16px;margin:8px 0;border:0;border-radius:10px;background:#252c3a;color:#fff;font:inherit;cursor:pointer';
    b.onclick = acao;
    painel.appendChild(b);
    botoes.push(b);
  };
  const escolher = (id: string) => {
    aviso.textContent = 'Aplicando…';
    usarTema(id).then(fechar).catch((e) => { aviso.textContent = e.message; });
  };
  botao('Padrão do Saimo' + (atual ? '' : ' (em uso)'), () => escolher(''));
  window.addEventListener('keydown', tecla, true);
  focar(0);
  try {
    const temas = await galeria();
    for (const t of temas) botao(`${t.nome} · ${t.autor}${atual?.id === t.id ? ' (em uso)' : ''}`, () => escolher(t.id));
    aviso.textContent = temas.length ? '' : 'Ainda não há temas publicados.';
  } catch (e) { aviso.textContent = (e as Error).message; }
  if (abrirArquivo) {
    const campo = document.createElement('input');
    campo.type = 'file'; campo.accept = '.saimo'; campo.style.display = 'none';
    painel.appendChild(campo);
    campo.onchange = () => { const f = campo.files?.[0]; if (f) abrirArquivo(f).then(fechar).catch((e) => { aviso.textContent = e.message; }); };
    botao('Abrir um arquivo .saimo', () => campo.click());
  }
  botao('Fechar', fechar);
}
