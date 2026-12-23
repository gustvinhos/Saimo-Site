// Barras de progresso do tema (seção 13.3 do guia): ao vivo (barra do programa) e filmes/séries.
// Só mexe na barra quando o tema escreveu `barras`; sem isso a barra de sempre fica como está.
// O mesmo desenho vale no site e nas TVs Samsung/LG (usam o mesmo motor de temas).

/* eslint-disable @typescript-eslint/no-explicit-any */
type Cor = string | { gradiente: string[]; angulo?: number; tipo?: 'linear' | 'radial' };

const css = (c: Cor): string => {
  if (typeof c === 'string') return c;
  const l = c.gradiente.join(',');
  return c.tipo === 'radial' ? `radial-gradient(circle,${l})` : `linear-gradient(${(c.angulo ?? 0) + 90}deg,${l})`;
};

const FORMAS: Record<string, string> = {
  quadrado: 'inset(0 round 3px)',
  losango: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
  estrela: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',
  coracao: 'polygon(50% 92%,12% 56%,2% 36%,6% 16%,22% 6%,38% 10%,50% 26%,62% 10%,78% 6%,94% 16%,98% 36%,88% 56%)',
};

interface Alvo { barra: any; recipiente: string; preenchido: string; carregado?: string; marcador: string; foco: string; vivo: boolean }

function regras(a: Alvo, urls: Record<string, string>): string {
  const b = a.barra, m = b.marcador;
  const img = (p?: string) => (p && urls[p] ? `url("${urls[p]}")` : '');
  const raio = (alt: number) => `${Math.min(b.cantos, alt / 2)}px`;
  const brilho = (g: any) => (g.intensidade > 0 && g.raio > 0 ? `0 0 ${g.raio}px ${Math.round(g.raio / 3)}px ${g.cor}${Math.round(g.intensidade * 255).toString(16).padStart(2, '0')}` : 'none');
  const o: string[] = [];
  const R = a.recipiente;
  const modo = b.imagemModo === 'repetir' ? 'repeat-x' : 'no-repeat';
  const fundoImg = img(b.trilhoImagem);
  o.push(`${R}{height:${b.altura}px !important;background:${fundoImg ? `${fundoImg} ${modo} center/100% 100%` : css(b.trilho)} !important;` +
    `border-radius:${raio(b.altura)} !important;${b.borda.largura ? `border:${b.borda.largura}px solid ${b.borda.cor} !important;box-sizing:content-box;` : ''}overflow:visible !important}`);
  o.push(`${a.foco}{height:${b.alturaFoco}px !important;border-radius:${raio(b.alturaFoco)} !important}`);
  if (a.carregado) o.push(`${a.carregado}{background:${css(b.carregado)} !important;border-radius:inherit !important}`);
  const pre = img(b.preenchimentoImagem);
  o.push(`${a.preenchido}{background:${pre ? `${pre} ${modo} left center/auto 100%` : css(b.preenchimento)} !important;border-radius:inherit !important;` +
    `box-shadow:${brilho(b.brilho)} !important;position:relative;overflow:visible}`);
  // Animações da parte assistida (por cima, sem tapar o que o tema pintou).
  if (b.animacao === 'listras') {
    o.push(`${a.preenchido}::before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;border-radius:inherit;background:repeating-linear-gradient(45deg,#ffffff33 0 8px,transparent 8px 16px);background-size:22px 22px;animation:saimo-bar-listras 1s linear infinite;pointer-events:none}`);
  } else if (b.animacao === 'brilhoCorrendo') {
    o.push(`${a.preenchido}::before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;border-radius:inherit;background:linear-gradient(100deg,transparent 30%,#ffffff88 50%,transparent 70%);background-size:200% 100%;animation:saimo-bar-brilho 1.8s linear infinite;pointer-events:none}`);
  } else if (b.animacao === 'pulso') {
    o.push(`${a.preenchido}{animation:saimo-bar-pulso 1.4s ease-in-out infinite}`);
  }
  // Marcador: a "bolinha" (no ao vivo é o pontinho da ponta, desenhado no ::after).
  const T = a.marcador;
  const forma = m.formato === 'circulo' ? '50%' : m.formato === 'quadrado' ? '3px' : '0';
  const base = [`width:${m.tamanho}px !important`, `height:${m.tamanho}px !important`,
    `background:${m.formato === 'imagem' && img(m.imagem) ? `${img(m.imagem)} center/contain no-repeat` : m.cor} !important`,
    `border-radius:${forma} !important`, `box-shadow:${brilho(m.brilho)} !important`,
    `${m.borda.largura ? `border:${m.borda.largura}px solid ${m.borda.cor} !important;box-sizing:border-box;` : ''}`,
    m.formato !== 'imagem' && FORMAS[m.formato] && m.formato !== 'quadrado' ? `clip-path:${FORMAS[m.formato]} !important` : '',
    m.formato === 'imagem' || !(m.brilho.intensidade > 0 && m.brilho.raio > 0) ? '' : `filter:drop-shadow(0 0 ${Math.round(m.brilho.raio / 2)}px ${m.brilho.cor})`,
    m.girar ? `animation:saimo-bar-girar ${(360 / m.girar).toFixed(2)}s linear infinite !important` : '',
    m.formato === 'nenhum' || m.tamanho === 0 ? 'display:none !important' : `opacity:${m.soAoFocar ? 0 : 1} !important`,
  ].filter(Boolean).join(';');
  o.push(`${T}{${base}}`);
  if (m.soAoFocar) o.push(`${a.foco} ${a.vivo ? '' : T}{opacity:1 !important}`);
  return o.join('\n');
}

function painel(b: any, urls: Record<string, string>, materiais: any, seletor: string): string {
  const p = b.painel, e = b.espaco;
  const mat = p.material ? materiais?.[p.material] : null;
  const fundo = fundoDoPainel(b, urls, materiais);
  return `${seletor}{${fundo ? `background:${fundo} !important;` : ''}border-radius:${p.cantos}px;padding:${p.preenchimento}px ${p.preenchimento + 20}px ${p.preenchimento + 4}px !important;` +
    `margin:0 ${e.margemLateral}px ${e.margemInferior}px;${mat && mat.desfoque ? `backdrop-filter:blur(${mat.desfoque}px) saturate(${mat.saturacao});-webkit-backdrop-filter:blur(${mat.desfoque}px) saturate(${mat.saturacao});` : ''}}`;
}

const fundoDoPainel = (b: any, urls: Record<string, string>, materiais: any): string => {
  const p = b.painel, mat = p.material ? materiais?.[p.material] : null;
  return p.imagem && urls[p.imagem] ? `url("${urls[p.imagem]}") center/cover` : p.cor ? css(p.cor) : mat ? mat.tom : '';
};

// Ícone do guia -> botão de cada player, no site e nas TVs.
const BOTOES_DO_SITE: Record<string, string> = {
  'player.play': '[title^="Reproduzir"]', 'player.pausa': '[title^="Pausar"]', 'player.voltar': '[title^="Voltar "]:not(.back-btn)',
  'player.avancar': '[title^="Avançar "]', 'player.anterior': '[title^="Episódio anterior"]', 'player.proximo': '[title^="Próximo episódio"]',
  'player.volume': '[title^="Mudo"]', 'player.mudo': '[title^="Ativar som"]', 'player.janelinha': '[title^="Picture"]', 'player.telaCheia': '[title^="Tela cheia"]',
  'player.episodios': '.episodes-menu-btn', 'player.lista': '.pill-channels-btn', 'player.canalAnterior': '[title^="Canal anterior"]',
  'player.canalProximo': '[title^="Próximo canal"]', 'player.legendas': '[title^="Qualidade, áudio"]', 'player.multiTela': '[title*="ulti tela"]',
  'menu.guia': '[title^="Programação completa"]', 'acao.enviarTv': '.cast-btn', 'acao.voltar': '.back-btn',
};
const BOTOES_DA_TV: Record<string, string> = {
  'player.play': 'play', 'player.pausa': 'pause', 'player.voltar': 'rew', 'player.avancar': 'ff', 'player.proximo': 'next',
  'player.episodios': 'episodes', 'player.legendas': 'subs', 'player.audio': 'audio', 'player.recomecar': 'inicio', 'menu.ajustes': 'settings',
};

/** "Pular abertura" (seção 13.5): corpo, letra, ícone, lugar e movimento. Só no site (Samsung/LG não têm o botão). */
function pular(p: any, icones: any, urls: Record<string, string>): string[] {
  const o: string[] = [];
  const S = '.skip-intro-btn', C = '.skip-intro-container';
  const v = icones?.['player.pular'];
  const url = urls[typeof v === 'string' ? v : v?.arquivo];
  if (url && p?.mostrarIcone !== false) {
    o.push(`${S} svg{display:none !important}`, `${S}::before{content:"";display:block;width:1.5em;height:1.5em;` +
      (typeof v === 'object' && v.colorido ? `background:url("${url}") center/contain no-repeat}`
        : `background:currentColor;-webkit-mask:url("${url}") center/contain no-repeat;mask:url("${url}") center/contain no-repeat}`));
  }
  if (!p) return o;
  const corpo = (x: any): string => (x.imagem && urls[x.imagem] ? `background:url("${urls[x.imagem]}") center/cover !important;` : x.cor ? `background:${css(x.cor)} !important;` : '');
  const borda = (x: any): string => (x.largura > 0 ? `border:${x.largura}px solid ${x.cor} !important;` : '');
  const halo = p.brilho.intensidade > 0 && p.brilho.raio > 0
    ? `box-shadow:0 0 ${p.brilho.raio}px ${Math.round(p.brilho.raio / 4)}px ${p.brilho.cor.slice(0, 7)}${Math.round(p.brilho.intensidade * 255).toString(16).padStart(2, '0')} !important;` : '';
  o.push(`${S}{${corpo(p)}${p.icone ? `color:${p.icone} !important;` : ''}${borda(p.borda)}${halo}` +
    `${p.cantos === null ? '' : `border-radius:${p.cantos >= 99 ? '999px' : `${p.cantos}px`} !important;`}` +
    `${p.tamanho !== 1 ? `font-size:${(0.92 * p.tamanho).toFixed(2)}rem !important;padding:${Math.round(10 * p.tamanho)}px ${Math.round(18 * p.tamanho)}px !important;` : ''}` +
    `${p.animacao === 'nenhuma' ? '' : `animation:saimo-pular-${p.animacao} .9s ease-in-out infinite alternate;`}}`);
  o.push(`${S}:hover,${S}:focus-visible,${S}.dpad-focused{background:${css(p.foco.cor)} !important;color:${p.foco.icone} !important;${borda(p.foco.borda)}}`);
  if (!p.mostrarIcone) o.push(`${S} svg{display:none !important}`);
  o.push('@keyframes saimo-pular-pulsar{to{transform:scale(1.06)}}', '@keyframes saimo-pular-respirar{to{opacity:.6}}');
  if (p.lugar !== 'padrao' || p.margemLateral !== null || p.margemVertical !== null) {
    const cima = p.lugar.indexOf('cima') === 0, lado = `${p.margemLateral ?? 24}px`, vao = p.margemVertical ?? 28;
    // Embaixo e em cima, sai da frente dos controles e do título.
    const x = /esquerda$/.test(p.lugar) ? `left:${lado};right:auto` : /centro$/.test(p.lugar) ? 'left:0;right:0;margin:0 auto;width:-moz-fit-content;width:fit-content' : `right:${lado};left:auto`;
    for (const [classe, y] of [['sem-controles', vao], ['com-controles', Math.max(vao, cima ? 90 : 110)]] as const) {
      o.push(`${C}.${classe}{${x};${cima ? `top:${y}px;bottom:auto` : `bottom:${y}px;top:auto`}}`);
    }
  }
  return o;
}

/** Botões do player (seção 13.4) e os ícones `player.*` do tema. */
function botoes(b: any, vivo: boolean, icones: any, urls: Record<string, string>, tv: boolean): string[] {
  const o: string[] = [];
  const raiz = tv ? '.tv-osd-btn' : vivo ? '.video-glass-controlbar' : '.player-controls';
  const todos = tv ? ['.tv-osd-btn .tv-osd-bola'] : [`${raiz} .control-btn`, `${raiz} .control-btn-icon`];
  const cada = (fim: string) => todos.map((x) => x + fim).join(',');
  for (const chave of Object.keys(tv ? BOTOES_DA_TV : BOTOES_DO_SITE)) {
    const v = icones?.[chave];
    const url = urls[typeof v === 'string' ? v : v?.arquivo];
    if (!url) continue;
    const quais = tv ? [`.tv-osd-bola[data-icone="${BOTOES_DA_TV[chave]}"]`] : [`${raiz} .control-btn${BOTOES_DO_SITE[chave]}`, `${raiz} .control-btn-icon${BOTOES_DO_SITE[chave]}`];
    const lado = tv ? '58%' : '62%';
    o.push(`${quais.map((q) => `${q} svg`).join(',')}{display:none !important}`);
    o.push(`${quais.map((q) => `${q}::before`).join(',')}{content:"" !important;position:static !important;display:block !important;opacity:1 !important;width:${lado} !important;height:${lado} !important;` +
      (typeof v === 'object' && v.colorido ? `background:url("${url}") center/contain no-repeat !important}`
        : `background:currentColor !important;-webkit-mask:url("${url}") center/contain no-repeat;mask:url("${url}") center/contain no-repeat}`));
  }
  const t = b.botoes;
  if (!t) return o;
  const px = tv ? 2 : 1;
  const halo = t.brilho.intensidade > 0 && t.brilho.raio > 0
    ? `0 0 ${t.brilho.raio * px}px ${Math.round((t.brilho.raio * px) / 4)}px ${t.brilho.cor.slice(0, 7)}${Math.round(t.brilho.intensidade * 255).toString(16).padStart(2, '0')}` : 'none';
  const corpo = (x: any): string => (x.imagem && urls[x.imagem] ? `background:url("${urls[x.imagem]}") center/cover !important;` : x.cor ? `background:${css(x.cor)} !important;` : '');
  const borda = (x: any): string => (x.largura > 0 ? `border:${x.largura * px}px solid ${x.cor} !important;` : '');
  const raio = t.cantos === null ? '' : `border-radius:${t.cantos >= 99 ? '999px' : `${t.cantos * px}px`} !important;`;
  const tamanho = (base: number, fator: number, icone: number) => [
    `min-width:${Math.round(base * fator)}px !important;height:${Math.round(base * fator)}px !important;box-sizing:border-box !important;`, `${Math.round(icone * fator)}px`];
  const lado = (sel: string, base: number, fator: number, icone: number, largura = true) => {
    if (fator === 1) return;
    const [caixa, ic] = tamanho(base, fator, icone);
    o.push(`${sel}{${caixa}${largura ? `width:${Math.round(base * fator)}px !important;` : ''}}`, `${sel} svg{width:${ic} !important;height:${ic} !important}`);
  };
  o.push(`${cada('')}{${corpo(t)}${t.icone ? `color:${t.icone} !important;` : ''}${raio}${borda(t.borda)}box-shadow:${halo} !important}`);
  if (tv) lado('.tv-osd-btn:not(.menor):not(.principal) .tv-osd-bola', 68, t.tamanho, 36);
  else { lado(`${raiz} .control-btn:not(.pill-channels-btn):not(.zero-delay-btn)`, vivo ? 38 : 40, t.tamanho, vivo ? 20 : 24); lado(`${raiz} .control-btn-icon`, 32, t.tamanho, 18); }
  if (t.espaco !== null) {
    o.push(tv ? `.tv-osd-btn{margin:0 ${t.espaco}px !important}` : vivo ? `${raiz}{gap:${t.espaco}px !important}` : `${raiz} .controls-left,${raiz} .controls-right{gap:${t.espaco}px !important}`);
  }
  if (t.alinhar !== 'padrao' && !vivo) {
    // Os grupos da esquerda e da direita se juntam no lado pedido.
    const onde = { inicio: 'flex-start', centro: 'center', fim: 'flex-end' }[t.alinhar as 'inicio' | 'centro' | 'fim'];
    o.push(tv ? `.tv-osd-buttons{justify-content:${onde}}.tv-osd-grupo.esq,.tv-osd-grupo.dir{flex:0 0 auto !important}`
      : `.player-controls .controls-row{justify-content:${onde} !important;gap:${(t.espaco ?? 12) * 2}px}`);
  }
  if (t.rotulo === 'nunca') o.push(tv ? '.tv-osd-btn .tv-osd-rotulo{display:none !important}' : `${raiz} .control-btn span:not(.pulse-indicator){display:none !important}`);
  // Tocar/pausar em destaque.
  const p = t.principal;
  const principais = tv ? ['.tv-osd-btn.principal .tv-osd-bola'] : ['[title^="Reproduzir"]', '[title^="Pausar"]'].map((x) => `${raiz} .control-btn${x}`);
  if (tv || !vivo) {
    o.push(`${principais.join(',')}{${corpo(p)}${p.icone ? `color:${p.icone} !important;` : ''}${borda(p.borda)}}`);
    for (const x of principais) lado(x, tv ? 92 : 40, p.tamanho, tv ? 52 : 24);
  }
  const f = t.foco;
  const emFoco = tv ? ['.tv-osd-btn.nav-focused .tv-osd-bola'] : [...todos.map((x) => `${x}:hover`), ...todos.map((x) => `${x}:focus-visible`), ...todos.map((x) => `${x}.dpad-focused`)];
  o.push(`${emFoco.map((x) => (tv ? `.tv-osd-buttons ${x}` : x)).join(',')}{background:${css(f.cor)} !important;color:${f.icone} !important;${borda(f.borda)}}`);
  if (!tv) o.push(...principais.map((x) => `${x}:hover,${x}:focus-visible{background:${css(f.cor)} !important;color:${f.icone} !important;${borda(f.borda)}}`));
  return o;
}

/** Ao vivo: o cartão do canal inteiro com o painel do tema, a cor dos horários e o selo "AO VIVO". */
function cartaoAoVivo(b: any, urls: Record<string, string>, materiais: any, tv: boolean): string[] {
  const fundo = fundoDoPainel(b, urls, materiais), o: string[] = [], raio = `${b.painel.cantos}px`;
  if (tv) {
    if (fundo) o.push('.tv-zap-hud{background:none !important}', '.tv-zap-hud>*{position:relative}',
      `.tv-zap-hud::before{content:"";position:absolute;top:140px;left:44px;right:44px;bottom:24px;border-radius:${raio};background:${fundo}}`);
    o.push(`#zap-timing{color:${b.tempo.cor}}`, '#zap-num{color:var(--primaria,inherit)}');
    if (b.selo.forma !== 'nenhum') {
      o.push(`.tv-zap-channel-line::after{content:"${b.selo.forma === 'ponto' ? '' : 'AO VIVO'}";background:${b.selo.cor};color:#fff;font-size:22px;font-weight:700;border-radius:99px;` +
        `${b.selo.forma === 'ponto' ? 'width:20px;height:20px' : 'padding:5px 18px'};${b.selo.pulsar ? 'animation:saimo-bar-pulsa-selo 1.2s ease-in-out infinite' : ''}}`);
    }
  } else {
    if (fundo) o.push(`.video-glass-controlbar{background:${fundo} !important;border-radius:${raio} !important}`,
      `.program-info,.program-info.expanded{background:${fundo} !important;border-radius:0 0 ${raio} ${raio};contain:none}`);
    // Folga de cima para as figuras da barra, que fica no alto do cartão.
    const sobe = Math.max(18, ...b.acompanhantes.map((f: any) => f.tamanho / 2 - f.deslocamentoY - b.altura / 2 + 4));
    o.push('.live-badge-mac{color:#fff !important}', `.painel-canal-progresso-barra{background:${css(b.preenchimento)} !important}`);
    o.push(`.program-info{padding-top:${Math.round(sobe)}px}`, '.program-progress-bar{margin:0 24px}', `.program-time,.program-duration{color:${b.tempo.cor}}`);
  }
  return o;
}

/** Enfeite e aro nas fotos do elenco (seção 12.7). Nas TVs a foto, que é um cartão em pé, vira um círculo dentro dele. */
function elenco(e: any, urls: Record<string, string>, tv: boolean): string {
  if (!e) return '';
  const o: string[] = [];
  const caixa = tv ? '#screen-ficha .tv-rail-items.tv-rail-items [id^="card-cast_"].tv-card .tv-card-poster-wrap.tv-card-poster-wrap' : '.vod-ficha-foto';
  if (e.borda.largura > 0) o.push(`${tv ? caixa : `${caixa}>:first-child`}{box-shadow:0 0 0 ${e.borda.largura * (tv ? 2 : 1)}px ${e.borda.cor} !important}`);
  const url = e.imagem && urls[e.imagem];
  const folga = url ? Math.max(0, e.tamanho / 2 - e.deslocamentoY) : 0;
  // Altura pelo padding (em % da largura): TVs antigas não têm aspect-ratio.
  if (tv) o.push(`${caixa}{position:relative;width:80% !important;height:0 !important;padding:80% 0 0 !important;margin:${Math.round(folga * 80 + 4)}% 10% 14px !important;border:0 !important;border-radius:50% !important;background-image:none !important}`,
    `${caixa}>*{position:absolute !important;left:0;top:0;width:100% !important;height:100% !important;border-radius:50% !important}${caixa}>.tv-card-img{object-fit:cover;object-position:50% 20%}`,
    `${caixa}::before{display:none !important}[id^="card-cast_"] .tv-card-title,[id^="card-cast_"] .tv-card-subtitle{text-align:center}`);
  if (url) {
    const t = e.tamanho * 100;
    // Quadrado de lado `tamanho` da largura da foto, com o centro no meio da borda de cima. Em % da largura (padding), porque a foto da TV não é quadrada.
    o.push(`${caixa}{position:relative;overflow:visible !important}`,
      `${caixa}::after{content:"";position:absolute;z-index:3;pointer-events:none;left:${50 + e.deslocamentoX * 100 - t / 2}%;top:0;width:${t}%;padding-top:${t}%;margin-top:${e.deslocamentoY * 100 - t / 2}%;` +
      `background:url("${url}") center/contain no-repeat;-webkit-transform:rotate(${e.girar}deg);transform:rotate(${e.girar}deg)}`,
      tv ? '' : `.vod-ficha-elenco ul{padding-top:${Math.round(folga * 76)}px}`);
  }
  return o.join('');
}

const mmss = (s: number): string => {
  if (!isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
};

/** Texto do tempo no formato do tema, a partir do "12:34 / 1:30:00" que o player já escreve. */
function formatarTempo(original: string, formato: string): [string, string] {
  const [a = '', z = ''] = original.split('/').map((x) => x.trim());
  const seg = (t: string) => t.split(':').map(Number).reduce((s, n) => s * 60 + (n || 0), 0);
  if (formato === 'restante') return [`-${mmss(seg(z) - seg(a))}`, z];
  if (formato === 'porcentagem') return [`${Math.round(seg(z) ? (seg(a) / seg(z)) * 100 : 0)}%`, ''];
  return [a, z];
}

/** "12:34 / 1:30:00" a partir dos dois relógios da TV (o da direita pode ser o que falta, com sinal). */
function textoDaTv(barra: HTMLElement): string {
  const [a, z] = Array.prototype.map.call(barra.parentElement?.querySelectorAll('.tv-osd-time') ?? [], (e: Element) => (e.textContent || '').trim()) as string[];
  if (!z || !/^[-−]/.test(z)) return `${a || ''} / ${z || ''}`;
  const seg = (t: string) => t.replace(/[-−]/, '').split(':').map(Number).reduce((s, n) => s * 60 + (n || 0), 0);
  return `${a} / ${mmss(seg(a) + seg(z))}`;
}

/** As medidas do guia são para uma tela de 960 pontos; o quadro das TVs tem 1920. */
function dobrar(b: any): any {
  const x2 = (o: any, ...campos: string[]) => { const n = { ...o }; for (const c of campos) if (typeof n[c] === 'number') n[c] *= 2; return n; };
  return {
    ...x2(b, 'altura', 'alturaFoco'), cantos: b.cantos >= 99 ? 99 : b.cantos * 2, borda: x2(b.borda, 'largura'), brilho: x2(b.brilho, 'raio'),
    marcador: { ...x2(b.marcador, 'tamanho'), borda: x2(b.marcador.borda, 'largura'), brilho: x2(b.marcador.brilho, 'raio') },
    // O texto da TV é lido do sofá: cresce um pouco mais.
    tempo: { ...b.tempo, tamanho: Math.round(b.tempo.tamanho * 2.2) }, espaco: x2(b.espaco, 'margemLateral', 'margemInferior', 'distanciaTempo'),
    painel: x2(b.painel, 'cantos', 'preenchimento'), acompanhantes: b.acompanhantes.map((a: any) => x2(a, 'tamanho', 'deslocamentoX', 'deslocamentoY')),
  };
}

/** Aplica as barras do tema; devolve quem desfaz. [tv] = app das TVs Samsung/LG. */
export function montarBarras(tema: any, urls: Record<string, string>, tv = false): () => void {
  const bs = tema?.barras ?? {};
  const icones = tema?.icones?.mapa;
  const temIcone = icones && Object.keys(icones).some((k) => k.indexOf('player.') === 0 || k.indexOf('acao.') === 0);
  const enfeite = elenco(tema?.enfeites?.elenco, urls, tv);
  if (!enfeite && !bs.filmes?.personalizada && !bs.aoVivo?.personalizada && !temIcone) return () => {};
  const estilo = document.createElement('style');
  estilo.setAttribute('data-tema-barras', '');
  const out: string[] = [
    '@keyframes saimo-bar-listras{to{background-position:22px 0}}',
    '@keyframes saimo-bar-brilho{from{background-position:200% 0}to{background-position:-200% 0}}',
    '@keyframes saimo-bar-pulso{50%{opacity:.55}}',
    '@keyframes saimo-bar-girar{to{transform:translate(-50%,-50%) rotate(360deg)}}',
    '@keyframes saimo-bar-girar-d{to{transform:translate(50%,-50%) rotate(360deg)}}',
    '@keyframes saimo-bar-sobe{from{transform:translate(0,0);opacity:1}to{transform:translate(var(--dx),var(--dy));opacity:0}}',
    '@keyframes saimo-bar-pulsa-selo{50%{opacity:.45}}',
  ];
  const decoradas: { alvo: Alvo; barra: any }[] = [];
  const filmes = tv && bs.filmes ? dobrar(bs.filmes) : bs.filmes;
  if (filmes?.personalizada) {
    const a: Alvo = tv ? { barra: filmes, recipiente: '.tv-osd-seekbar', preenchido: '.tv-osd-seekbar-fill', marcador: '.tv-osd-seekbar-fill::after', foco: '.tv-osd-seekbar.nav-focused', vivo: false }
      : { barra: filmes, recipiente: '.progress-container', preenchido: '.progress-played', carregado: '.progress-buffered',
      marcador: '.progress-thumb', foco: '.progress-container:hover,.progress-container.dpad-focused,.progress-container:focus-visible', vivo: false };
    out.push(regras(a, urls));
    out.push(painel(filmes, urls, tema.materiais, tv ? '.tv-osd-progress-line' : '.controls-bottom'));
    if (tv) {
      // A linha guarda a barra e o tempo do tema; os dois relógios de sempre só emprestam o texto.
      out.push('.tv-osd-progress-line{height:auto !important;display:block !important;position:relative}', '.tv-osd-progress-line>.tv-osd-time{display:none !important}',
        `.tv-osd-seekbar-fill::after{margin:0 !important${filmes.marcador.girar ? ';animation-name:saimo-bar-girar-d !important' : ''}}`,
        `.tv-osd-seekbar{margin:${Math.round(filmes.marcador.tamanho / 2)}px 0}`,
        '.tv-osd-seekbar-fill::after{content:"" !important;position:absolute;right:0;top:50%;-webkit-transform:translate(50%,-50%);transform:translate(50%,-50%)}');
      if (filmes.marcador.formato !== 'nenhum' && !filmes.marcador.soAoFocar) out.push('.tv-osd-seekbar-fill::after{display:block !important}');
    } else out.push('.controls-bottom .time-display{display:none !important}');
    if (filmes.tempo.posicao === 'lados') out.push(`${a.recipiente}{margin-left:${Math.round(filmes.tempo.tamanho * 5)}px !important;margin-right:${Math.round(filmes.tempo.tamanho * 5)}px !important}`);
    out.push(`.saimo-tempo{color:${filmes.tempo.cor};font-size:${filmes.tempo.tamanho}px;font-variant-numeric:tabular-nums;display:flex;justify-content:space-between;margin:${filmes.espaco.distanciaTempo}px 0}`);
    decoradas.push({ alvo: a, barra: filmes });
  }
  const vivo = tv && bs.aoVivo ? dobrar(bs.aoVivo) : bs.aoVivo;
  if (vivo?.personalizada) {
    const a: Alvo = tv ? { barra: vivo, recipiente: '.tv-zap-progress-container', preenchido: '.tv-zap-progress-bar', marcador: '.tv-zap-progress-bar::after', foco: '.nenhum', vivo: true }
      : { barra: vivo, recipiente: '.program-progress-bar', preenchido: '.program-progress-fill', marcador: '.program-progress-fill::after',
      foco: '.program-info.expanded .program-progress-bar', vivo: true };
    out.push(regras(a, urls));
    if (tv) out.push('.tv-zap-progress-container{position:relative}', `.tv-zap-progress-bar::after{content:"";position:absolute;right:0;top:50%;-webkit-transform:translate(50%,-50%);transform:translate(50%,-50%);${vivo.marcador.formato === 'nenhum' ? '' : 'display:block'}}`, vivo.marcador.girar ? '.tv-zap-progress-bar::after{animation-name:saimo-bar-girar-d !important}' : '');
    const s = vivo.selo;
    if (s.forma === 'nenhum') out.push('.live-badge-mac{display:none !important}');
    else {
      out.push(`.live-badge-mac.on-air,.live-badge-mac{background:${s.cor} !important;${s.forma === 'ponto' ? 'font-size:0 !important;width:12px;height:12px;padding:0 !important;border-radius:50% !important;' : 'border-radius:999px !important;'}${s.pulsar ? 'animation:saimo-bar-pulsa-selo 1.2s ease-in-out infinite;' : ''}}`);
    }
    decoradas.push({ alvo: a, barra: vivo });
  }
  if (vivo?.personalizada) out.push(...cartaoAoVivo(vivo, urls, tema.materiais, tv));
  if (bs.filmes) out.push(...botoes(bs.filmes, false, icones, urls, tv));
  if (bs.filmes && !tv) out.push(...pular(bs.filmes.pular, icones, urls));
  if (bs.aoVivo && !tv) out.push(...botoes(bs.aoVivo, true, icones, urls, false));
  if (enfeite) out.push(enfeite);
  estilo.textContent = out.join('\n');
  document.head.appendChild(estilo);

  // Parte viva: tempo, figuras que acompanham e efeito na ponta.
  let quadro = 0;
  const criados = new Set<Element>();
  const proximo: Record<string, number> = {};
  let ultimo = performance.now();
  const laco = (agora: number) => {
    const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora;
    for (const { alvo, barra } of decoradas) {
      const rec = document.querySelector<HTMLElement>(alvo.recipiente);
      const cheia = rec?.querySelector<HTMLElement>(alvo.preenchido);
      if (!rec || !cheia) continue;
      const larg = rec.clientWidth || 1;
      const pct = Math.min(1, cheia.clientWidth / larg);
      // Tempo
      if (!alvo.vivo) {
        const orig = tv ? textoDaTv(rec) : document.querySelector('.controls-bottom .time-display')?.textContent ?? '';
        const t = barra.tempo;
        let el = rec.parentElement?.querySelector<HTMLElement>(':scope > .saimo-tempo');
        if (t.posicao === 'escondido') { el?.remove(); }
        else if (rec.parentElement) {
          if (!el) {
            el = document.createElement('div'); el.className = 'saimo-tempo'; el.setAttribute('data-tema-ext', ''); criados.add(el);
            el.innerHTML = '<span></span><span></span>';
          }
          const [x, y] = formatarTempo(orig, t.formato);
          (el.children[0] as HTMLElement).textContent = t.posicao === 'lados' ? x : y ? `${x} / ${y}` : x;
          (el.children[1] as HTMLElement).textContent = t.posicao === 'lados' ? y : '';
          el.style.fontFamily = t.fonte === 'titulo' ? 'var(--fonte-titulo, inherit)' : 'inherit';
          if (t.posicao === 'acima') { if (el.nextSibling !== rec) rec.parentElement.insertBefore(el, rec); }
          else if (el.previousSibling !== rec) rec.parentElement.insertBefore(el, rec.nextSibling);
          el.style.justifyContent = t.posicao === 'lados' ? 'space-between' : 'flex-start';
          if (t.posicao === 'lados') {
            // Um de cada lado da barra, na altura dela.
            const pai = rec.parentElement;
            if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative';
            el.style.cssText += `;position:absolute;left:${rec.offsetLeft - Math.round(t.tamanho * 5)}px;width:${rec.offsetWidth + Math.round(t.tamanho * 10)}px;top:${rec.offsetTop + rec.offsetHeight / 2}px;margin:0;transform:translateY(-50%);pointer-events:none`;
          }
        }
      }
      // Figuras que andam com a barra
      barra.acompanhantes.forEach((f: any, i: number) => {
        const id = `a${alvo.vivo ? 'v' : 'f'}${i}`;
        let im = rec.querySelector<HTMLImageElement>(`:scope > img[data-saimo-acomp="${id}"]`);
        const url = urls[f.imagem];
        if (!url) return;
        if (!im) {
          im = document.createElement('img'); im.src = url; im.setAttribute('data-saimo-acomp', id); im.setAttribute('data-tema-ext', ''); criados.add(im);
          im.style.cssText = `position:absolute;top:50%;width:${f.tamanho}px;height:${f.tamanho}px;object-fit:contain;pointer-events:none;z-index:3`;
          rec.appendChild(im);
        }
        const ponto = f.ancora === 'inicio' ? 0 : f.ancora === 'fim' ? larg : f.ancora === 'centro' ? larg / 2 : pct * larg;
        const balanco = f.balancar ? Math.sin(agora / 400) * 6 : 0;
        im.style.left = `${ponto + f.deslocamentoX}px`;
        im.style.transform = `translate(-50%,-50%) translateY(${f.deslocamentoY}px) rotate(${f.girar + balanco}deg)`;
      });
      // Efeito na ponta
      const p = barra.ponta;
      if (p.efeito !== 'nenhum' && p.quantidade > 0 && pct > 0 && cheia.clientWidth > 0) {
        const chave = alvo.vivo ? 'v' : 'f';
        proximo[chave] = (proximo[chave] ?? 0) - dt;
        if (proximo[chave] <= 0) {
          proximo[chave] = 1 / Math.max(1, p.quantidade);
          if (rec.querySelectorAll(':scope > [data-ponta]').length < 40) {
            const s = document.createElement('span');
            s.setAttribute('data-ponta', ''); s.setAttribute('data-tema-ext', ''); criados.add(s);
            const cores: string[] = p.cores.length ? p.cores : [p.cor];
            const cor = cores[Math.floor(Math.random() * cores.length)];
            const dx = (Math.random() - 0.5) * 36, dy = p.efeito === 'neve' ? 26 + Math.random() * 14 : -(14 + Math.random() * 26);
            const tam = 4 + Math.random() * 5;
            const glifo = p.efeito === 'estrelas' ? '★' : p.efeito === 'coracoes' ? '♥' : '';
            s.textContent = glifo;
            s.style.cssText = `position:absolute;left:${pct * larg}px;top:50%;pointer-events:none;z-index:2;--dx:${dx}px;--dy:${dy}px;` +
              (p.efeito === 'imagem' && p.imagem && urls[p.imagem]
                ? `width:${tam * 2.5}px;height:${tam * 2.5}px;background:url("${urls[p.imagem]}") center/contain no-repeat;`
                : glifo ? `color:${cor};font-size:${tam * 2}px;line-height:1;` : `width:${tam}px;height:${tam}px;border-radius:50%;background:${cor};box-shadow:0 0 6px ${cor};`) +
              'animation:saimo-bar-sobe .9s ease-out forwards';
            rec.appendChild(s);
            window.setTimeout(() => { s.remove(); criados.delete(s); }, 950);
          }
        }
      }
    }
    quadro = requestAnimationFrame(laco);
  };
  if (decoradas.length) quadro = requestAnimationFrame(laco);

  return () => {
    cancelAnimationFrame(quadro);
    estilo.remove();
    criados.forEach((e) => e.remove());
    criados.clear();
  };
}
