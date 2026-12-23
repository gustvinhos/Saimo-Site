// Ao vivo em painéis (seção 9.11 do guia), no site e nas TVs LG/Samsung: menu, categorias,
// canais, vídeo e programação em caixas separadas. O servidor entrega os retângulos prontos
// numa tela de 1920×1080. Na TV eles valem como estão; na janela do site, viram proporção.
import type { AoVivoEmPaineis, Estado, Painel } from './pacote/aovivo';

let atual: AoVivoEmPaineis | null = null;
let fundo = '#000';
const avisar = new Set<() => void>();

export const paineisAoVivo = (): AoVivoEmPaineis | null => atual;
export const aoMudarPaineis = (f: () => void) => { avisar.add(f); return () => { avisar.delete(f); }; };
/** [fundoCss]: o fundo do tema (cor e imagem) já em CSS, para repetir em volta do vídeo. */
export function definirPaineis(a: AoVivoEmPaineis | null | undefined, fundoCss = '#000'): void {
  const novo = a && a.paineis ? a : null;
  if (novo === atual) return;
  atual = novo; fundo = fundoCss;
  avisar.forEach((f) => f());
}

// TVs antigas não entendem "#RRGGBBAA".
const rgba = (c: string): string => {
  const n = (i: number) => parseInt(c.substr(i, 2), 16);
  return `rgba(${n(1)},${n(3)},${n(5)},${c.length >= 9 ? +(n(7) / 255).toFixed(3) : 1})`;
};
const pintura = (c: Painel['fundo']): string => {
  if (typeof c === 'string') return `linear-gradient(${rgba(c)},${rgba(c)})`;
  const cores = c.gradiente.map(rgba).join(',');
  return c.tipo === 'radial' ? `radial-gradient(${cores})` : `linear-gradient(${(c.angulo ?? 0) + 90}deg,${cores})`;
};
/** Fundo e brilho de um painel. O brilho vem do canto de cima e termina a 43% do caminho. */
function fundoDe(p: Painel): string {
  const a = p.brilho / 200;
  const luz = p.brilho > 0 ? `linear-gradient(150deg,rgba(255,255,255,${a}),rgba(255,255,255,${a / 4}) 42%,rgba(255,255,255,0) 43%),` : '';
  return `background:${luz}${pintura(p.fundo)}`;
}

export function cssDosPaineis(a: AoVivoEmPaineis | null | undefined, tv: boolean): string[] {
  if (!a || !a.paineis) return [];
  const u = (n: number) => (tv ? `${n}px` : `calc(${n} * var(--pav))`);
  // Na janela do site a posição acompanha a largura e a altura, que raramente são 16:9.
  const X = (n: number) => (tv ? `${n}px` : `${(n / 19.2).toFixed(3)}vw`);
  const Y = (n: number) => (tv ? `${n}px` : `${(n / 10.8).toFixed(3)}vh`);
  const lugar = (p: { x: number; y: number; w: number; h: number }) => `left:${X(p.x)};top:${Y(p.y)};width:${X(p.w)};height:${Y(p.h)}`;
  const I = '!important';
  const forte = (css: string) => css.split(';').filter(Boolean).map((p) => p + I).join(';');
  const estado = (e: Estado) => `background:${pintura(e.fundo)};color:${rgba(e.texto)};border:${u(e.borda.largura)} solid ${rgba(e.borda.cor)}`;
  const s: string[] = [];
  const c = a.categoria, k = a.canal;
  const [destaque, titulo, fraco] = [rgba(a.textos.destaque), rgba(a.textos.titulo), rgba(a.textos.secundario)];

  for (const nome of ['menu', 'categorias', 'canais', 'video', 'programa'] as const) {
    const p = a.paineis[nome];
    if (p) s.push(`.pav-${nome}{position:absolute;box-sizing:border-box;${lugar(p)};${fundoDe(p)};border:${u(p.borda.largura)} solid ${rgba(p.borda.cor)};border-radius:${u(p.cantos)};background-origin:border-box}`);
  }
  s.push(`.pav-corpo{position:absolute;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column}`);
  s.push(`.pav-tit{font-size:${u(36)};line-height:1.2;font-weight:600;color:${titulo};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
    `.pav-sub{font-size:${u(26)};line-height:1.2;color:${destaque}}`, `.pav-dica{font-size:${u(20)};line-height:1.3;color:${fraco}}`,
    `.pav-conta b{color:${destaque};font-weight:600;font-size:${u(30)};margin-right:${u(24)}}`, `.pav-conta{color:${fraco};font-size:${u(28)}}`);

  // Menu dentro do painel dele: em pé; só ícones quando o painel é estreito.
  const pm = a.paineis.menu;
  const icones = !!pm && pm.w < 220;
  if (tv) {
    s.push(...menuDaTv(icones, pm));
    const L = 'html[data-paineis] #screen-live#screen-live#screen-live#screen-live#screen-live#screen-live';
    s.push(`${L}{-webkit-transform:none${I};transform:none${I};height:1080px${I}}`);
    // O vídeo fica por baixo da página: fundo e painéis vão em quatro faixas, com o buraco dele no meio.
    s.push('.em-paineis>*{display:none}', '.em-paineis>.pav{display:block}', '.pav{position:absolute;top:0;left:0;width:1920px;height:1080px}',
      '.pav-faixa{position:absolute;overflow:hidden}', `.pav-cena{position:absolute;width:1920px;height:1080px;background:${fundo}}`);
    s.push(`.pav-cat{box-sizing:border-box;height:${c.altura}px;margin-bottom:${c.espaco}px;padding:0 24px;line-height:${c.altura - c.borda.largura * 2}px;font-size:${c.tamanho}px;font-weight:500;border-radius:${c.cantos}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:${{ inicio: 'left', centro: 'center', fim: 'right' }[c.alinhar]};${estado(c)}}`,
      `.pav-cat.atual{line-height:${c.altura - c.atual.borda.largura * 2}px;${estado(c.atual)}}`, `.pav-cat.foco{line-height:${c.altura - c.foco.borda.largura * 2}px;${estado(c.foco)}}`);
    s.push(linhaDeCanal(a, u, '.pav-can', { n: '.n', l: '.l', t: '.t', i: 'i', b: 'b', em: 'em', u: 'u', s: 's' }));
    s.push(`.pav-can.atual{${estado(k.atual)}}`, `.pav-can.foco{${estado(k.foco)}}`, '.pav-can i{display:none}', k.ocultar.indexOf('grupo') < 0 ? '.pav-can.foco i{display:block}' : '');
    s.push(...programa(a, u, ''));
    return s;
  }

  // ---- site ----
  const P = 'body.com-paineis';
  s.unshift(':root{--pav:calc(100vw / 1920)}');
  const S: string[] = [];
  S.push(`${P} .painel-de-canais-container.em-paineis{${forte('position:fixed;top:0;left:0;right:0;bottom:0;width:auto;max-width:none;padding:0;border:0;border-radius:0;box-shadow:none;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none;animation:none;display:block;z-index:950')}}`,
    `${P} .em-paineis>*{pointer-events:auto}`, `${P} .tv-page.tv-page{background:${fundo}${I};padding:0${I}}`,
    // O menu do tema reservava uma beirada da janela: aqui ele tem o painel.
    `${P} #root#root{padding:0${I}}`);
  // Vídeo: a moldura é o painel; a imagem fica dentro dela.
  const v = a.paineis.video!;
  const dentro = Math.max(0, Math.round(v.cantos * 0.3) - v.borda.largura);
  S.push(`${P} .tv-page.tv-page:not(.theater-mode) .stage-aovivo-mac{${forte(`position:absolute;right:auto;bottom:auto;${lugar(v)};${fundoDe(v)};border:${u(v.borda.largura)} solid ${rgba(v.borda.cor)};border-radius:${u(v.cantos)};background-origin:border-box;padding:${u(dentro)};box-sizing:border-box;overflow:hidden;transform:none`)}}`);
  if (pm) {
    const M = `${P} .barra-topo.barra-topo.barra-topo`;
    S.push(`${M}{${forte(`position:fixed;right:auto;bottom:auto;${lugar(pm)};${fundoDe(pm)};border:${u(pm.borda.largura)} solid ${rgba(pm.borda.cor)};border-radius:${u(pm.cantos)};background-origin:border-box;box-shadow:none;transform:none;opacity:1;pointer-events:auto;max-width:none;max-height:none;min-width:0;flex-direction:column;justify-content:flex-start;gap:${u(10)};padding:${u(22)} ${u(icones ? 8 : 16)};overflow-x:hidden;overflow-y:auto;scrollbar-width:none;z-index:960`)}}`,
      `${M} .barra-abas{${forte('display:flex;flex-direction:column;align-items:stretch;width:100%;margin:0 0 auto;gap:4px;background:none;border:0;padding:0;flex:none')}}`,
      `${M} .barra-abas button{${forte(`width:100%;justify-content:${icones ? 'center' : 'flex-start'};overflow:hidden;flex:none;height:${u(56)};min-height:30px;padding:0 ${icones ? '0' : '10px'}`)}}`,
      `${M} .barra-abas button svg{${forte(`width:max(16px,${u(32)});height:max(16px,${u(32)});flex:none`)}}`,
      `${M} .barra-capsula{display:none${I}}`, `${M} .barra-abas button.on{background:${pintura(c.atual.fundo)}${I};color:${rgba(c.atual.texto)}${I}}`,
      `${M} .barra-direita{${forte(`flex-direction:${icones ? 'column' : 'row'};flex-wrap:wrap;justify-content:center;gap:6px`)}}`,
      icones ? `${M} .barra-logo>span,${M} .barra-abas button>span,${M} .barra-radio-nome>span:last-child{display:none${I}}` : '');
  } else S.push(`${P} .barra-topo.barra-topo.barra-topo{display:none${I}}`);
  const E = `${P} .em-paineis`;
  const f = u(26);
  S.push(`${E} .pav-categorias,${E} .pav-canais,${E} .pav-programa{display:flex;flex-direction:column;overflow:hidden}`, `${E} .pav-categorias{padding:${u(26)} ${f} ${u(18)};gap:${u(6)}}`,
    `${E} .pav-canais{padding:${u(22)} ${u(18)} ${u(16)};gap:${u(12)}}`,
    `${E} .painel-pilulas-scroll{${forte(`flex:1;min-height:0;display:flex;flex-direction:column;flex-wrap:nowrap;overflow-x:hidden;overflow-y:auto;gap:${u(c.espaco)};margin:${u(14)} 0 0;padding:0;scrollbar-width:none`)}}`,
    `${E} .painel-pilula{${forte(`flex:none;width:100%;height:${u(c.altura)};min-height:22px;padding:0 ${u(24)};font-size:max(11px,${u(c.tamanho)});font-weight:500;border-radius:${u(c.cantos)};text-align:${{ inicio: 'left', centro: 'center', fim: 'right' }[c.alinhar]};box-sizing:border-box;${estado(c)}`)}}`,
    `${E} .painel-pilula.ativa{${forte(estado(c.atual))}}`, `${E} .painel-pilula:hover,${E} .painel-pilula:focus-visible,${E} .painel-pilula.dpad-focused{${forte(`outline:none;${estado(c.foco)}`)}}`);
  S.push(`${E} .painel-topo{padding:0 ${u(12)};align-items:baseline}`, `${E} .painel-titulo{${forte(`font-size:max(15px,${u(36)});color:${titulo};letter-spacing:0;font-weight:600`)}}`,
    `${E} .painel-numero-ativo{${forte(`font-size:max(13px,${u(30)});color:${destaque}`)}}`, `${E} .painel-contagem-total{${forte(`font-size:max(12px,${u(28)});color:${fraco}`)}}`,
    `${E} .painel-lista-rolagem{${forte('flex:1;min-height:0;padding:0;margin:0')}}`, `${E} .painel-grupo-titulo{display:none${I}}`, `${E} .painel-grupo-secao{${forte('gap:0;margin:0')}}`, `${E} .painel-grupo-linhas{${forte('gap:0')}}`,
    `${E} .painel-rodape{${forte(`font-size:max(10px,${u(20)});color:${fraco};border:0;padding:0 ${u(12)};margin:0`)}}`, `${E} .pav-tit{font-size:max(14px,${u(34)})}`, `${E} .pav-sub{font-size:max(11px,${u(26)})}`, `${E} .pav-dica{font-size:max(10px,${u(20)})}`);
  if (!a.titulos) S.push(`${E} .painel-titulo,${E} .pav-categorias .pav-tit,${E} .pav-categorias .pav-sub{display:none${I}}`);
  if (!a.contador) S.push(`${E} .painel-numero-ativo,${E} .painel-contagem-total{display:none${I}}`);
  if (!a.dicas) S.push(`${E} .painel-rodape,${E} .pav-dica{display:none${I}}`);
  const L = `${E} .painel-linha-canal`;
  S.push(linhaDeCanal(a, u, L, { n: '.painel-canal-numero', l: '.canal-icone-do-painel', t: '.painel-canal-info', i: '.painel-canal-grupo', b: '.painel-canal-nome', em: '.painel-canal-programa', u: '.painel-canal-progresso-trilho', s: '.painel-canal-progresso-barra' }).replace(/([;{][a-z-]+:[^;{}]+)(?=[;}])/g, `$1${I}`));
  // O ícone do canal traz caixa própria: aqui a caixa é a do tema.
  S.push(`${L} .canal-icone-do-painel>*{${forte('width:84%;height:84%;min-width:0;border:0;background:none;box-shadow:none;border-radius:0')}}`, `${L} .canal-icone-do-painel img{${forte('width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;padding:0;border-radius:0')}}`);
  S.push(`${L}.no-ar{${forte(estado(k.atual))}}`, `${L}:hover,${L}:focus-visible,${L}.dpad-focused{${forte(`outline:none;${estado(k.foco)}`)}}`);
  if (k.ocultar.indexOf('grupo') < 0) S.push(`${L}:hover .painel-canal-grupo,${L}:focus-visible .painel-canal-grupo,${L}.dpad-focused .painel-canal-grupo{display:block${I}}`);
  S.push(...programa(a, u, `${E} `));
  // A programação já tem o painel dela: não se repete por cima da imagem pequena.
  if (a.paineis.programa) S.push(`${P} .tv-page:not(.theater-mode) .program-info{display:none${I}}`);
  s.push(`@media (min-width:769px){${S.join('\n')}}`);
  s.push(`@media (max-width:768px){${noCelular(a).join('\n')}}`);
  return s;
}

/**
 * Celular: não cabem cinco painéis lado a lado. A tela continua empilhada (vídeo, categorias,
 * lista) e cada parte usa a pintura do painel dela; as medidas são as do celular.
 */
function noCelular(a: AoVivoEmPaineis): string[] {
  const I = '!important', c = a.categoria, k = a.canal, p = a.paineis.canais!;
  const E = '.painel-de-canais-container.mobile-inline';
  const meio = (n: number) => `${+(n / 2).toFixed(1)}px`;
  const forte = (css: string) => css.split(';').filter(Boolean).map((x) => x + I).join(';');
  const estado = (e: Estado) => forte(`background:${pintura(e.fundo)};color:${rgba(e.texto)};border:${meio(e.borda.largura)} solid ${rgba(e.borda.cor)}`);
  const some = (nome: string, seletor: string) => (k.ocultar.indexOf(nome as never) >= 0 ? `${E} ${seletor}{display:none${I}}` : '');
  return [`${E}{${forte(`${fundoDe(p)};border:${meio(p.borda.largura)} solid ${rgba(p.borda.cor)};border-radius:${meio(p.cantos)};background-origin:border-box`)}}`,
    `${E} .painel-titulo{color:${rgba(a.textos.titulo)}${I}}`, `${E} .painel-numero-ativo{color:${rgba(a.textos.destaque)}${I}}`,
    `${E} .painel-contagem-total,${E} .painel-canal-programa,${E} .painel-canal-numero,${E} .painel-rodape{color:${rgba(a.textos.secundario)}${I}}`,
    `${E} .painel-pilula{${estado(c)};border-radius:${meio(c.cantos)}${I}}`, `${E} .painel-pilula.ativa{${estado(c.atual)}}`,
    `${E} .painel-linha-canal{${estado(k)};border-radius:${meio(k.cantos)}${I}}`, `${E} .painel-linha-canal.no-ar{${estado(k.atual)}}`, `${E} .painel-linha-canal:active,${E} .painel-linha-canal:focus-visible{${estado(k.foco)}}`,
    `${E} .painel-canal-nome{color:inherit${I}}`, `${E} .painel-canal-progresso-barra{background:${rgba(a.textos.destaque)}${I}}`,
    some('numero', '.painel-canal-numero'), some('logo', '.canal-icone-do-painel'), some('programa', '.painel-canal-programa'), some('progresso', '.painel-canal-progresso-trilho'), some('grupo', '.painel-grupo-titulo'),
    a.titulos ? '' : `${E} .painel-titulo{display:none${I}}`, a.contador ? '' : `${E} .painel-numero-ativo,${E} .painel-contagem-total{display:none${I}}`, a.dicas ? '' : `${E} .painel-rodape{display:none${I}}`];
}

interface Partes { n: string; l: string; t: string; i: string; b: string; em: string; u: string; s: string }
function linhaDeCanal(a: AoVivoEmPaineis, u: (n: number) => string, L: string, q: Partes): string {
  const k = a.canal;
  const lado = k.altura - 28;
  const fora = (nome: string, seletor: string) => (k.ocultar.indexOf(nome) >= 0 ? `${L} ${seletor}{display:none}` : '');
  const linha = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  return [
    `${L}{box-sizing:border-box;display:flex;align-items:center;gap:0;height:${u(k.altura)};min-height:0;margin:0 0 ${u(k.espaco)};padding:0 ${u(16)} 0 ${u(10)};border-radius:${u(k.cantos)};background:${pintura(k.fundo)};color:${rgba(k.texto)};border:${u(k.borda.largura)} solid ${rgba(k.borda.cor)}}`,
    `${L} ${q.n}{flex:none;width:${u(k.tamanho * 2)};margin:0 ${u(14)} 0 0;text-align:right;font-size:${u(Math.round(k.tamanho * 0.75))};color:${rgba(a.textos.secundario)}}`,
    `${L} ${q.l}{flex:none;display:flex;align-items:center;justify-content:center;width:${u(Math.round(lado * 1.25))};height:${u(lado)};margin:0 ${u(20)} 0 0;border-radius:${u(Math.min(k.logo.cantos, lado / 2))};background:${pintura(k.logo.fundo)};overflow:hidden}`,
    `${L} ${q.l} img{width:auto;height:auto;max-width:84%;max-height:80%}`,
    `${L} ${q.t}{display:block;flex:1;min-width:0;padding:0}`,
    `${L} ${q.i}{display:none;font-style:normal;text-transform:uppercase;font-size:${u(Math.round(k.tamanho * 0.5))};line-height:1.1;font-weight:600;color:${rgba(a.textos.destaque)}}`,
    `${L} ${q.b}{display:block;font-size:${u(k.tamanho)};line-height:1.2;font-weight:600;color:inherit;${linha}}`,
    `${L} ${q.em}{display:block;font-style:normal;font-size:${u(Math.round(k.tamanho * 0.7))};line-height:1.2;margin:${u(2)} 0 0;color:${rgba(a.textos.secundario)};${linha}}`,
    `${L} ${q.u}{display:block;height:${u(6)};margin:${u(6)} 0 0;border-radius:${u(3)};background:rgba(255,255,255,.2);text-decoration:none;overflow:hidden}`,
    `${L} ${q.s}{display:block;height:100%;background:${rgba(a.textos.destaque)}}`,
    fora('numero', q.n), fora('logo', q.l), fora('programa', q.em), fora('progresso', q.u),
  ].join('\n');
}

function programa(a: AoVivoEmPaineis, u: (n: number) => string, E: string): string[] {
  const p = a.paineis.programa;
  if (!p) return [];
  const linha = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  return [`${E}.pav-programa{padding:${u(28)} ${u(36)} ${u(20)};overflow:hidden}`,
    `${E}.pav-programa .c{font-size:${u(28)};font-weight:600;color:${rgba(a.textos.destaque)};${linha}}`,
    `${E}.pav-programa .p{font-size:${u(38)};line-height:1.2;font-weight:600;color:${rgba(a.textos.titulo)};margin:${u(6)} 0 ${u(14)};${linha}}`,
    `${E}.pav-programa .u{height:${u(8)};border-radius:${u(4)};background:rgba(255,255,255,.2);overflow:hidden;margin-bottom:${u(16)}}`, `${E}.pav-programa .u div{height:100%;background:${rgba(a.textos.destaque)}}`,
    `${E}.pav-programa .h{font-size:${u(26)};line-height:1.45;color:${rgba(a.textos.secundario)};${linha}}`,
    `${E}.pav-pe{position:absolute;left:${u(36)};right:${u(36)};bottom:${u(20)}}`, `${E}.pav-pe b{display:${p.h > 330 ? 'block' : 'none'};font-size:${u(22)};font-weight:600;color:${rgba(a.textos.titulo)};margin-bottom:${u(6)}}`,
    a.dicas ? '' : `${E}.pav-pe{display:none}`];
}

function menuDaTv(icones: boolean, pm: Painel | null): string[] {
  const M = 'html[data-paineis] #app#app#app .tv-menu-global';
  const I = '!important';
  if (!pm) return [`${M}{display:none${I}}`];
  const folga = pm.borda.largura + (icones ? 8 : 16);
  const item = Math.min(64, Math.floor((pm.h - 190) / 11) - 4);
  return [`${M}{left:${pm.x}px${I};top:${pm.y}px${I};right:auto${I};bottom:auto${I};width:${pm.w}px${I};height:${pm.h}px${I};padding:24px ${folga}px 20px${I};box-sizing:border-box;-webkit-flex-direction:column${I};flex-direction:column${I};background:none${I};border:0${I};border-radius:0${I};-webkit-transform:none${I};transform:none${I};z-index:40}`,
    `${M} .tv-menu-logo{margin:0 0 14px${I}}`, `${M} .tv-menu-clock{display:none${I}}`,
    `${M} .tv-menu-tabs{-webkit-flex-direction:column${I};flex-direction:column${I};-webkit-align-items:stretch${I};align-items:stretch${I};-webkit-justify-content:flex-start${I};justify-content:flex-start${I};width:100%${I};flex:1${I};gap:0${I}}`,
    `${M} .tv-menu-tab{height:${item}px${I};margin:0 0 4px${I};padding:0 ${icones ? 0 : 16}px${I};font-size:${Math.min(28, item - 14)}px${I};justify-content:${icones ? 'center' : 'flex-start'}${I};box-sizing:border-box}`,
    `${M} .tv-menu-perfil{order:-1${I}}`,
    // Ajustes no pé do painel.
    `${M} #menu-tab-ajustes{margin-top:auto${I};order:999${I}}`,
    icones ? `${M} .tv-menu-tab:not(.tv-menu-perfil)>span{display:none${I}}` : `${M} .tv-menu-tab>span{display:inline${I};overflow:hidden;text-overflow:ellipsis}`];
}
