// Lugar do menu e medidas das grades (seções 9.5 a 9.9 do guia), no site e nas
// TVs LG/Samsung. O servidor já entrega tudo calculado em `layout.menu.disposicao`
// e `layout.secoes.X.medida`; aqui só vira CSS.
//
// O menu nunca cobre o conteúdo: a beirada dele fica reservada.
// Nas TVs a tela é um quadro fixo de 1920×1080, então o conteúdo é deslocado (e,
// com o menu de lado, reduzido por igual) para caber no que sobra.

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Disposicao {
  lugar: string; beirada: 'topo' | 'baixo' | 'esquerda' | 'direita'; eixo: 'horizontal' | 'vertical'; flutuante: boolean;
  alinhamento: 'inicio' | 'centro' | 'fim'; margem: number; espacamento: number; cantos: number; escala: number;
  estilo: 'icones' | 'texto' | 'icones-e-texto'; fundo: any; borda: { largura: number; cor: string };
}

/** Quadro da TV depois de reservar o menu: x' = x·s + dx, y' = y·s + dy. */
let quadro = { s: 1, dx: 0, dy: 0 };

/** Onde a janela do vídeo fica com o menu de lugar trocado (TVs). */
export function areaNoQuadro(x: number, y: number, w: number, h: number): [number, number, number, number] {
  const { s, dx, dy } = quadro;
  return [Math.round(x * s + dx), Math.round(y * s + dy), Math.round(w * s), Math.round(h * s)];
}

export const beiradaDoMenu = (): string => document.documentElement.getAttribute('data-menu') || 'topo';

// Mesma conta das barras e dos apps: 0 = esquerda para a direita, 90 = de cima para baixo.
const cssCor = (c: any): string => (typeof c === 'string' ? c
  : c?.gradiente ? (c.tipo === 'radial' ? `radial-gradient(${c.gradiente.join(',')})` : `linear-gradient(${(c.angulo ?? 0) + 90}deg,${c.gradiente.join(',')})`) : '');

export function limparDisposicao(): void {
  quadro = { s: 1, dx: 0, dy: 0 };
  const r = document.documentElement;
  r.removeAttribute('data-menu'); r.removeAttribute('data-menu-eixo');
}

export function cssDoMenu(d: Disposicao | null | undefined, tv: boolean): string[] {
  limparDisposicao();
  if (!d) return [];
  const r = document.documentElement;
  r.setAttribute('data-menu', d.beirada); r.setAttribute('data-menu-eixo', d.eixo);
  return tv ? menuDaTv(d) : menuDoSite(d);
}

/** Fundo, borda e cantos da caixa do menu. */
function caixa(d: Disposicao, k: number): string {
  const p = [`border-radius:${d.cantos * k}px!important`];
  if (d.fundo) p.push(`background:${cssCor(d.fundo)}!important`);
  if (d.borda.largura > 0) p.push(`border:${d.borda.largura * k}px solid ${d.borda.cor}!important`);
  return p.join(';');
}

function menuDoSite(d: Disposicao): string[] {
  const m = d.margem, e = d.escala, em = d.eixo === 'vertical';
  const s: string[] = [];
  const alt = Math.round(34 * e), letra = (0.86 * e).toFixed(2);
  const soIcone = d.estilo === 'icones';

  // ---- computador: .barra-topo ----
  const b: string[] = [];
  b.push(`.barra-topo{${caixa(d, 1)};transition:opacity .28s,transform .28s;box-sizing:border-box}`);
  b.push(`.barra-abas{gap:${d.espacamento}px!important;background:none!important}`);
  b.push(`.barra-abas button{height:${alt}px!important;font-size:${letra}rem!important}`, `.barra-abas button svg{width:${Math.round(16 * e)}px!important;height:${Math.round(16 * e)}px!important}`, `.barra-capsula{height:${alt}px!important}`);
  if (em) {
    const larg = Math.round((soIcone ? 56 : 172) * (soIcone ? Math.max(1, e) : e));
    const lado = d.beirada === 'esquerda' ? 'left' : 'right', outro = lado === 'left' ? 'right' : 'left';
    const reserva = larg + m * 2 + (d.flutuante ? 0 : 8);
    const alturaTotal = `calc(100vh - ${m * 2}px)`;
    const vert = !d.flutuante ? `top:${m}px!important;height:${alturaTotal}!important`
      : d.alinhamento === 'centro' ? 'top:50%!important;height:auto!important' : d.alinhamento === 'fim' ? `top:auto!important;bottom:${m}px!important;height:auto!important` : `top:${m}px!important;height:auto!important`;
    const eixoY = d.flutuante && d.alinhamento === 'centro' ? 'translateY(-50%)' : 'none';
    b.push(`.barra-topo{${lado}:${m}px!important;${outro}:auto!important;${vert};max-height:${alturaTotal}!important;width:${larg}px!important;transform:${eixoY}!important;flex-direction:column!important;padding:12px 8px!important;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;zoom:1!important}`);
    if (!d.flutuante) b.push(`.barra-abas{margin:${d.alinhamento === 'inicio' ? '0 0 auto' : d.alinhamento === 'fim' ? 'auto 0 0' : 'auto 0'}!important}`);
    else b.push('.barra-abas{margin:0!important}');
    b.push(`.barra-topo.oculta{transform:${eixoY}!important;opacity:1!important;pointer-events:auto!important}`);
    b.push(...palcoDoAoVivo(lado, reserva));
    b.push(`.barra-abas{flex-direction:column!important;align-items:stretch!important;width:100%;flex-shrink:0}`, `.barra-abas button{width:100%;justify-content:${soIcone ? 'center' : 'flex-start'}!important;overflow:hidden;flex-shrink:0}`);
    b.push('.barra-capsula{display:none!important}', '.barra-abas button.on{background:linear-gradient(135deg,rgba(79,243,224,.28),rgba(163,92,240,.34))!important}');
    b.push('.barra-topo>*{flex-shrink:0}', `.barra-direita{${soIcone ? 'flex-direction:column' : 'flex-wrap:wrap;justify-content:center'}!important}`, `.barra-radio{max-width:${larg - 16}px!important}`);
    if (soIcone) b.push('.barra-logo span,.barra-abas button span{display:none!important}');
    if (lado === 'right') b.push(`.saimo-doacao-trigger{right:${reserva + 24}px}`);
    b.push(`#root{box-sizing:border-box;padding-${lado}:${reserva}px!important}`);
    b.push(...semMenuEmCima());
    // Partes de largura fixa da janela acompanham o espaço que sobrou.
    b.push(`.vod-fundo-destaque{width:100vw}`);
    // O destaque do Início passa por trás do menu; o texto dele fica onde estava.
    b.push(`.heroi{margin-${lado}:-${reserva}px!important;padding-${lado}:${reserva}px!important}`);
  } else {
    const h = Math.round(52 * Math.max(1, e));
    const larg = d.flutuante ? 'auto' : `calc(100vw - ${m * 2}px)`;
    const x = !d.flutuante ? `left:${m}px!important;right:auto!important` : d.alinhamento === 'inicio' ? `left:${Math.max(m, 8)}px!important;right:auto!important` : d.alinhamento === 'fim' ? `left:auto!important;right:${Math.max(m, 8)}px!important` : 'left:50%!important;right:auto!important';
    const tx = d.flutuante && d.alinhamento === 'centro' ? 'translateX(-50%)' : 'translateX(0)';
    const y = d.beirada === 'topo' ? `top:${m}px!important;bottom:auto!important` : `top:auto!important;bottom:${m}px!important`;
    b.push(`.barra-topo{${x};${y};width:${larg}!important;max-width:calc(100vw - ${Math.max(m, 8) * 2}px)!important;height:${h}px!important;transform:${tx}!important}`);
    b.push(d.beirada === 'topo' ? `.barra-topo.oculta{transform:${tx} translateY(${-(h + m + 24)}px)!important}` : `.barra-topo.oculta{transform:${tx}!important;opacity:1!important;pointer-events:auto!important}`);
    if (!d.flutuante) b.push(`.barra-abas{margin:${d.alinhamento === 'inicio' ? '0 auto 0 0' : d.alinhamento === 'fim' ? '0 0 0 auto' : '0 auto'}!important}`);
    if (soIcone) b.push('.barra-abas button span:not(.barra-aba-dot){display:none!important}');
    if (d.beirada === 'baixo') { b.push(...semMenuEmCima()); b.push(`.saimo-doacao-trigger{bottom:${h + m + 24}px}`, `#root{padding-bottom:${h + m + 12}px!important}`, ...palcoDoAoVivo('bottom', h + m + 12)); }
    else if (h + m > 64) b.push(...topoEm(h + m + 12));
  }
  if (d.estilo === 'texto') b.push('.barra-abas button svg{display:none!important}');
  s.push(`@media (min-width:769px){${b.join('\n')}}`);

  // A animação de entrada das telas deixa um `transform`, que prenderia o menu fixo a elas.
  s.push('.tela,.tv-page,.movies-page,.vod-catalog{-webkit-animation:none!important;animation:none!important;transform:none!important}');

  // ---- celular: .navegacao-mobile ----
  const c: string[] = [`.navegacao-mobile{${caixa(d, 1)}}`];
  const mm = Math.min(m, 20);
  const vazio = 'calc(6px + env(safe-area-inset-bottom))';
  if (em) {
    const lado = d.beirada === 'esquerda' ? 'left' : 'right', outro = lado === 'left' ? 'right' : 'left';
    const larg = Math.round(60 * e);
    const y = d.alinhamento === 'centro' ? 'top:50%!important;bottom:auto!important;transform:translateY(-50%)' : d.alinhamento === 'fim' ? `top:auto!important;bottom:calc(${mm}px + env(safe-area-inset-bottom))!important` : `top:calc(${mm}px + env(safe-area-inset-top))!important;bottom:auto!important`;
    c.push(`.navegacao-mobile{${lado}:${mm}px!important;${outro}:auto!important;width:${larg}px!important;${d.flutuante ? y : 'top:0!important;bottom:0!important;align-content:center'};grid-template-columns:1fr!important;gap:${d.espacamento}px;padding:6px 4px!important}`);
    c.push(`body{padding-bottom:0!important;padding-${lado}:${larg + mm * 2}px!important}`, `body:has(.movie-player-overlay),body:has(.tv-page.theater-mode){padding-${lado}:0!important}`, '.tv-layout{height:calc(100dvh - 52px)!important}',
      // O Ao vivo é uma página fixa: não herda o vão do `body`.
      `.tv-page:not(.theater-mode):not(.tocando){${lado}:${larg + mm * 2}px!important;width:auto!important}`);
  } else {
    const h = Math.round(58 * e);
    const cima = d.beirada === 'topo';
    c.push(`.navegacao-mobile{${cima ? `top:${mm}px!important;bottom:auto!important;padding:calc(6px + env(safe-area-inset-top)) 6px 6px!important` : `bottom:${mm}px!important;padding:6px 6px ${vazio}!important`};left:${mm}px!important;right:${mm}px!important;gap:${d.espacamento}px}`);
    c.push(cima ? `body{padding-top:calc(${h + mm + 8}px + env(safe-area-inset-top))!important;padding-bottom:0!important}` : `body{padding-bottom:calc(${h + mm * 2 + 8}px + env(safe-area-inset-bottom))!important}`,
      `body:has(.movie-player-overlay),body:has(.tv-page.theater-mode){padding-top:0!important;padding-bottom:0!important}`,
      `body:has(.tv-page){padding-bottom:0!important}`, `.tv-layout{height:calc(100dvh - 52px - ${h + mm * 2 + 8}px - env(safe-area-inset-bottom))!important}`);
  }
  if (d.beirada === 'direita' || d.beirada === 'baixo') c.push(`.saimo-doacao-trigger{${d.beirada === 'baixo' ? `bottom:${Math.round(58 * e) + mm * 2 + 16}px` : `right:${Math.round(60 * e) + mm * 2 + 8}px`}}`);
  c.push(`.navegacao-mobile-item{min-height:${Math.round(52 * e)}px!important;min-width:0}`, `.navegacao-mobile-item svg{width:${Math.round(22 * e)}px!important;height:${Math.round(22 * e)}px!important}`);
  if (soIcone) c.push('.navegacao-mobile-item{font-size:0!important}');
  if (d.estilo === 'texto') c.push('.navegacao-mobile-item svg{display:none!important}');
  s.push(`@media (max-width:768px){${c.join('\n')}}`);
  return s;
}

/** Ao vivo: vídeo e painel de canais ficam fora da faixa do menu, que aqui não se esconde (nada fica por cima de nada). */
function palcoDoAoVivo(lado: 'left' | 'right' | 'bottom', faixa: number): string[] {
  return [`.tv-page:not(.theater-mode) .stage-aovivo-mac{${lado}:${faixa}px!important;${lado === 'bottom' ? 'height' : 'width'}:auto!important}`,
    lado === 'right' ? '' : `.painel-de-canais-container:not(.mobile-inline){${lado}:${faixa + 16}px!important}`,
    'body:has(.movie-player-overlay) .barra-topo{display:none!important}', `body:has(.movie-player-overlay) #root{padding-${lado}:0!important}`];
}

/** O menu saiu de cima: o vão que as telas guardavam para ele some. */
const semMenuEmCima = () => topoEm(16);
function topoEm(t: number): string[] {
  return [`.tela-com-barra,.vod-catalog{padding-top:${t}px!important}`, `.heroi{margin-top:-${t}px!important}`, `.tv-page:not(.theater-mode),.movies-page.playing{padding-top:${Math.max(0, t - 12)}px!important}`,
    `.vod-sub-barra{top:${t - 4}px!important}`, `.vod-letras-barra{top:${t + 62}px!important}`, `.multitela-moldura-mac{top:${t}px!important}`];
}

function menuDaTv(d: Disposicao): string[] {
  // O guia mede em pontos de uma TV de 960; o quadro tem 1920.
  const m = d.margem * 2, e = d.escala, esp = d.espacamento * 2;
  const MENU = '#app .tv-menu-global';
  const s: string[] = [`${MENU}{${caixa(d, 2)};box-sizing:border-box}`];
  const soIcone = d.estilo === 'icones';
  const visivel = '.tv-menu-global:not([style*="none"])~#tv-screens-container';
  let altura: number;
  if (d.eixo === 'vertical') {
    const larg = Math.round((soIcone ? 100 : 272) * e);
    const faixa = larg + m * 2;
    const item = Math.min(Math.round(64 * e), Math.floor((1080 - m * 2 - 170) / 11) - esp);
    const lado = d.beirada === 'esquerda' ? 'left' : 'right', outro = lado === 'left' ? 'right' : 'left';
    const y = !d.flutuante ? `top:${m}px!important;height:${1080 - m * 2}px!important` : d.alinhamento === 'centro' ? 'top:50%!important;height:auto!important;-webkit-transform:translateY(-50%);transform:translateY(-50%)'
      : d.alinhamento === 'fim' ? `top:auto!important;bottom:${m}px!important;height:auto!important` : `top:${m}px!important;height:auto!important`;
    s.push(`${MENU}{${lado}:${m}px!important;${outro}:auto!important;${y};width:${larg}px!important;padding:20px 14px!important;flex-direction:column!important}`,
      `${MENU} .tv-menu-logo{margin:0 0 12px!important}`, `${MENU} .tv-menu-tabs{flex-direction:column!important;align-items:stretch!important;width:100%;gap:0!important${d.flutuante ? ';flex:none!important' : `;justify-content:${d.alinhamento === 'inicio' ? 'flex-start' : d.alinhamento === 'fim' ? 'flex-end' : 'center'}`}}`,
      `${MENU} .tv-menu-tab{height:${item}px!important;margin:0 0 ${esp}px!important;padding:0 16px!important;font-size:${Math.min(Math.round(28 * e), item - 14)}px!important;justify-content:${soIcone ? 'center' : 'flex-start'};box-sizing:border-box}`,
      `${MENU} .tv-menu-tab span{overflow:hidden;text-overflow:ellipsis}`, `${MENU} .tv-menu-clock{margin-top:12px;font-size:30px!important}`);
    const k = (1920 - faixa) / 1920;
    quadro = { s: k, dx: lado === 'left' ? faixa : 0, dy: Math.round(-80 * k) };
    altura = Math.ceil(1080 / k + 80);
  } else {
    const h = Math.round(64 * e) + 16;
    const faixa = d.flutuante ? h + m * 2 : Math.max(116, h + m * 2);
    const x = !d.flutuante ? `left:${m}px!important;right:auto!important;width:${1920 - m * 2}px!important` : `width:auto!important;max-width:${1920 - Math.max(m, 24) * 2}px;` + (d.alinhamento === 'inicio' ? `left:${Math.max(m, 24)}px!important;right:auto!important`
      : d.alinhamento === 'fim' ? `left:auto!important;right:${Math.max(m, 24)}px!important` : 'left:50%!important;right:auto!important;-webkit-transform:translateX(-50%);transform:translateX(-50%)');
    const cima = d.beirada === 'topo';
    const alto = d.flutuante ? h : faixa - m * 2;
    s.push(`${MENU}{${x};${cima ? `top:${m}px!important;bottom:auto!important` : `top:auto!important;bottom:${m}px!important`};height:${alto}px!important;padding:0 ${d.flutuante ? 20 : 60}px!important}`);
    if (d.flutuante) s.push(`${MENU} .tv-menu-tabs{flex:none!important}`, `${MENU} .tv-menu-clock{margin-left:16px;font-size:32px}`);
    else s.push(`${MENU} .tv-menu-tabs{justify-content:${d.alinhamento === 'inicio' ? 'flex-start' : d.alinhamento === 'fim' ? 'flex-end' : 'center'}}`);
    s.push(`${MENU} .tv-menu-tabs{gap:0!important}`, `${MENU} .tv-menu-tab{height:${Math.round(64 * e)}px!important;margin:0 ${Math.max(1, Math.min(soIcone ? 32 : 3, Math.round(esp / 2)))}px!important;padding:0 ${e > 1 || d.flutuante ? 13 : 18}px!important;font-size:${Math.round((d.flutuante ? 28 : 30) * Math.min(e, 1.05))}px!important}`);
    quadro = { s: 1, dx: 0, dy: cima ? faixa - 116 : -80 };
    altura = cima ? 1080 - (faixa - 116) : 1080 - faixa + 80;
  }
  // A imagem do título em foco (e a da ficha) cobre a tela inteira, por trás do menu: desfaz o encolhimento da tela.
  const inteiro = (alvo: string, sobe: number) => {
    const { s: k, dx, dy } = quadro;
    const r = (extra: string, div: string) => `left:calc(${-dx / k}px${div})!important;top:calc(${-dy / k}px${div} - ${sobe}px)!important;width:calc(${1920 / k}px${div})!important;height:calc(${1080 / k}px${div})!important${extra}`;
    s.push(`${visivel} ${alvo}{${r('', '')}}`, `html[data-tamanho] ${visivel} ${alvo}{${r('', ' / var(--k)')}}`);
  };
  inteiro('.tv-hero-bg', 116); inteiro('.tv-ficha-backdrop', 0); inteiro('.tv-ficha-screen::before', 0);
  s.push(`${visivel} .tv-screen.tv-ficha-screen{background:none!important;overflow:visible!important}`, `${visivel} .tv-ficha-screen::before{content:"";position:absolute;background:#070709;z-index:0}`);
  if (soIcone) s.push(`${MENU} .tv-menu-tab:not(.tv-menu-perfil)>span{display:none!important}`);
  if (d.estilo === 'texto') s.push(`${MENU} .tv-menu-tab:not(#menu-tab-ajustes)>.tv-icone{display:none!important}`);
  // Só com o menu na tela: vídeo em tela cheia ocupa os 1920×1080 de sempre.
  const { s: k, dx, dy } = quadro;
  const mover = (extra: string) => { const t = `translate(${dx}px,${dy}px) scale(${extra})`; return `-webkit-transform:${t}!important;transform:${t}!important;-webkit-transform-origin:0 0;transform-origin:0 0`; };
  const TELA = `${visivel} .tv-screen:not(#screen-player):not(#screen-perfis):not(#screen-novelinha)`;
  s.push(`${TELA}{${mover(String(k))};height:${altura}px!important}`, `html[data-tamanho] ${TELA}:not(#screen-live){${mover(`calc(${k} * var(--k))`)};height:calc(${altura}px / var(--k))!important}`);
  return s;
}

// ------------------------------------------------------------------ grades

interface Medida {
  personalizada: boolean; razao: number; fator: number; colunas: number; espacoH: number | null; espacoV: number | null; cantos: number | null; circulo: boolean;
  titulo: 'embaixo' | 'sobre' | 'ao-focar' | 'nunca'; alinharTitulo: 'inicio' | 'centro' | 'fim';
  cartao: { fundo: any; borda: { largura: number; cor: string }; preenchimento: number; sombra: string | null };
}

/** Um tipo de cartão da página: caixa, imagem, nome e o que vem depois do nome. */
interface Alvo { onde: string; caixa: string; cartao: string; imagem: string; nome: string; resto?: string; fila: string; grade?: string; base: number; foco: string }

const SITE: Record<string, Alvo[]> = {
  filmes: [{ onde: '.vod-catalog', caixa: '.vod-card-poster-wrap', cartao: '.vod-card-poster', imagem: '.vod-card-poster-thumb', nome: '.vod-card-poster-nome', resto: '.vod-card-poster-ano', fila: '.vod-fileira-trilho', grade: '.vod-grade-cards', base: 154, foco: ':hover' }],
  inicio: [{ onde: '[data-tema-rota="home"]', caixa: '.cartao-capa-wrap', cartao: '.cartao-capa', imagem: '.cartao-capa-img', nome: 'strong', resto: 'small', fila: '.fileira-trilho', base: 154, foco: ':hover' }],
  busca: [{ onde: '[data-tema-rota="busca"]', caixa: '.cartao-capa-wrap', cartao: '.cartao-capa', imagem: '.cartao-capa-img', nome: 'strong', resto: 'small', fila: '.fileira-trilho', grade: '.grade', base: 154, foco: ':hover' }],
  favoritos: [{ onde: '[data-tema-rota="favoritos"]', caixa: '.cartao-capa-wrap', cartao: '.cartao-capa', imagem: '.cartao-capa-img', nome: 'strong', resto: 'small', fila: '.fileira-trilho', grade: '.grade', base: 154, foco: ':hover' }],
  aoVivo: [{ onde: 'body', caixa: '.cartao-largo', cartao: '.cartao-largo', imagem: '.cartao-largo-logo', nome: 'strong', resto: 'small', fila: '.nenhuma', base: 154, foco: ':hover' }],
  radios: [{ onde: 'body', caixa: '.cartao-radio', cartao: '.cartao-radio', imagem: '.cartao-radio-logo', nome: 'strong', fila: '[data-tema-rota="radios"] .fileira-trilho', base: 132, foco: ':hover' }],
};
const TV: Record<string, Alvo[]> = {
  filmes: ['#screen-ondemand', '#screen-ficha', '#screen-ator'].map((onde) => capaTv(onde)),
  inicio: [capaTv('#screen-home')], busca: [capaTv('#screen-search')], favoritos: [capaTv('#screen-favorites')],
  aoVivo: [{ onde: '#app', caixa: '.tv-card.wide', cartao: '.tv-card.wide', imagem: '.tv-card-wide-inner', nome: '.tv-card-title', resto: '.tv-card-subtitle', fila: '.nenhuma', base: 311, foco: '.nav-focused' }],
};
function capaTv(onde: string): Alvo {
  return { onde, caixa: '.tv-rail:not(.tv-rail-eps) .tv-card:not(.wide)', cartao: '.tv-rail:not(.tv-rail-eps) .tv-card:not(.wide)', imagem: '.tv-card-poster-wrap', nome: '.tv-card-title', resto: '.tv-card-subtitle', fila: '.tv-rail-items', base: 248, foco: '.nav-focused' };
}

const SOMBRA: Record<string, string> = { nenhuma: 'none', leve: '0 2px 6px rgba(0,0,0,.25)', media: '0 6px 14px rgba(0,0,0,.35)', forte: '0 12px 28px rgba(0,0,0,.55)' };

export function cssDasGrades(secoes: Record<string, any> | undefined, tv: boolean): string[] {
  const saida: string[] = [];
  const alvos = tv ? TV : SITE;
  for (const nome in alvos) {
    const s = secoes?.[nome] ?? (nome === 'inicio' ? secoes?.filmes : undefined);
    const med: Medida | undefined = s?.medida;
    if (!s) continue;
    const lista = s.modo === 'lista' || s.modo === 'compacto';
    for (const a of alvos[nome]) {
      if (lista && a.grade && !tv) saida.push(...emLista(a, s.modo === 'compacto'));
      else if (med?.personalizada) saida.push(...umaGrade(a, med, tv));
    }
  }
  // Painel de canais do Ao vivo: em cartões, vira grade.
  const vivo = secoes?.aoVivo;
  if (!tv && vivo?.modo === 'cartoes') {
    const m: Medida = vivo.medida;
    saida.push(`.painel-grupo-linhas{display:grid!important;grid-template-columns:repeat(${Math.max(2, Math.min(3, m?.colunas || 2))},minmax(0,1fr))!important;gap:${m?.espacoH ?? 8}px}`,
      '.painel-linha-canal{flex-direction:column!important;text-align:center;gap:6px!important;min-width:0;position:relative;background:rgba(255,255,255,.05)}', '.painel-canal-info{width:100%;min-width:0}', '.painel-canal-numero{position:absolute;left:8px;top:6px;width:auto!important}');
  }
  return saida;
}

function emLista(a: Alvo, compacto: boolean): string[] {
  const o = `${a.onde} ${a.grade}`;
  return [`${o}{display:flex!important;flex-direction:column!important;gap:6px!important}`, `${o}>*,${o} ${a.caixa},${o} ${a.cartao}{width:100%!important;max-width:none!important;flex:none!important}`,
    `${o} ${a.cartao}{flex-direction:row!important;align-items:center;gap:14px!important;padding:6px 12px 6px 6px;border-radius:12px;background:rgba(255,255,255,.05)!important}`,
    `${o} ${a.imagem}{${compacto ? 'display:none!important' : 'width:52px!important;height:78px!important;flex:none!important;aspect-ratio:auto!important'}}`, `${o} ${a.nome}{height:auto!important;min-height:0!important;flex:1}`];
}

function umaGrade(a: Alvo, m: Medida, tv: boolean): string[] {
  const f = tv ? 2 : 1;
  const onde = a.onde === 'body' ? '' : `${a.onde} `;
  const s: string[] = [];
  const larg = Math.round(a.base * m.fator);
  const c = m.cartao, folga = c.preenchimento * f, borda = c.borda.largura * f;
  const total = tv ? larg + 24 + folga * 2 : larg + (folga + borda) * 2;
  const C = onde + a.cartao, I = `${C} ${a.imagem}`, N = `${C} ${a.nome}`;
  s.push(`${onde}${a.caixa}{width:${total}px!important;flex:0 0 ${total}px!important;box-sizing:border-box}`);
  if (a.caixa !== a.cartao) s.push(`${onde}${a.caixa}>${a.cartao}{width:100%!important;flex:1 1 auto!important}`);
  s.push(`${C}{position:relative;box-sizing:border-box;${folga ? `padding:${folga + (tv ? 8 : 0)}px!important;` : ''}${c.fundo ? `background:${cssCor(c.fundo)}!important;border-radius:${((m.cantos ?? 14) + c.preenchimento) * f}px!important;` : ''}${borda && !tv ? `border:${borda}px solid ${c.borda.cor}!important;border-radius:${((m.cantos ?? 14) + c.preenchimento) * f}px!important;` : ''}${c.sombra ? `box-shadow:${SOMBRA[c.sombra]}!important;` : ''}}`);
  // TVs antigas não têm aspect-ratio: altura calculada.
  const tam = tv ? `width:${larg}px!important;height:${Math.round(larg / m.razao)}px!important;box-sizing:border-box` : `width:100%!important;height:auto!important;aspect-ratio:${m.razao}!important`;
  s.push(`${I}{${tam};${m.circulo ? 'border-radius:50%!important;' : m.cantos !== null ? `border-radius:${m.cantos * f}px!important;` : ''}${tv && borda ? `border:${borda}px solid ${c.borda.cor}!important;` : ''}overflow:hidden}`);
  const ali = { inicio: 'left', centro: 'center', fim: 'right' }[m.alinharTitulo];
  if (m.alinharTitulo !== 'inicio') s.push(`${N}${a.resto ? `,${C} ${a.resto}` : ''}{text-align:${ali}!important}`);
  if (m.titulo === 'nunca') s.push(`${N}${a.resto ? `,${C} ${a.resto}` : ''}{display:none!important}`);
  if (m.titulo === 'ao-focar') s.push(`${N}${a.resto ? `,${C} ${a.resto}` : ''}{opacity:0;transition:opacity .15s}`, `${C}${a.foco} ${a.nome},${C}:focus-visible ${a.nome}${a.resto ? `,${C}${a.foco} ${a.resto}` : ''}{opacity:1}`);
  if (m.titulo === 'sobre') {
    const b = folga + (tv ? 12 : 2);
    s.push(`${N}{position:absolute!important;width:auto!important;left:${b}px!important;right:${b}px!important;bottom:${b}px!important;margin:0!important;padding:${28 * f}px ${10 * f}px ${8 * f}px!important;height:auto!important;min-height:0!important;max-height:none!important;box-sizing:border-box;z-index:3;color:#fff!important;background:linear-gradient(transparent,rgba(0,0,0,.82))!important;border-radius:0 0 ${(m.cantos ?? 12) * f}px ${(m.cantos ?? 12) * f}px;pointer-events:none}`);
    if (a.resto) s.push(`${C} ${a.resto}{display:none!important}`);
  }
  const h = m.espacoH === null ? null : m.espacoH * f, v = m.espacoV === null ? null : m.espacoV * f;
  if (h !== null) s.push(tv ? `${onde}${a.fila}{gap:0!important}` : `${onde}${a.fila}{gap:${h}px!important}`);
  if (h !== null && tv) s.push(`${onde}${a.fila}>.tv-card{margin:0 ${h}px 0 0!important}`);
  if (v !== null && tv) s.push(`${onde}.tv-rail{margin-bottom:${v + 8}px!important}`);
  if (a.grade) {
    s.push(`${onde}${a.grade}{display:grid!important;grid-template-columns:${m.colunas ? `repeat(${m.colunas},minmax(0,1fr))` : `repeat(auto-fill,minmax(min(100%,${total}px),1fr))`}!important;${h !== null ? `gap:${v ?? h}px ${h}px!important` : ''}}`,
      `${onde}${a.grade}>*,${onde}${a.grade} ${a.caixa},${onde}${a.grade} ${a.cartao}{width:100%!important;flex:none!important;min-width:0}`);
    // No computador as colunas são as do tema; numa janela estreita cabem no máximo 4.
    if (m.colunas > 4) s.push(`@media (max-width:768px){${onde}${a.grade}{grid-template-columns:repeat(4,minmax(0,1fr))!important}}`);
  }
  return s;
}
