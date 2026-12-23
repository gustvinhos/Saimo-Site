/**
 * Painel "Canais" da TV Box: seções em pílulas, lista à esquerda e prévia do
 * vídeo à direita. A lista desenha só as linhas visíveis: com centenas de canais,
 * um elemento por canal travava a TV.
 */

import { beiradaDoMenu } from '../../../src/temas/disposicao';
import { paineisAoVivo } from '../../../src/temas/aovivo';
import { Channel, Api } from '../core/Api';
import { SpatialNav } from '../core/SpatialNav';
import { Storage } from '../core/Storage';
import { State } from '../core/State';
import { MinhasListas } from '../core/MinhasListas';
import { Addons } from '../core/Addons';
import { escolherLista, separarPorLista } from '../../../src/utils/filtroDeLista';

const LINHAS = 3;
/** Pílula "Lista: X": OK passa para a próxima lista. */
const PILULA_LISTA = '__lista';

/** Os canais da lista escolhida (ou todos), com as opções de lista. */
export function separarCanais(canais: Channel[]) {
  return separarPorLista(
    canais,
    MinhasListas.listas().map((l) => ({ id: l.id, nome: l.nome })),
    Addons.enabledList().map((a) => ({ id: a.id, nome: a.manifest.name })),
  );
}
const ORDEM = ['TV Aberta', 'Filmes e Séries', 'Esportes', 'Notícias', 'Infantil', 'Documentários', 'Pluto TV', '24 Horas', 'Variedades'];

function hora(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export class ChannelDrawer {
  private element: HTMLElement;
  private chipsEl: HTMLElement;
  private listaEl: HTMLElement;
  private contaEl: HTMLElement;
  private totalEl: HTMLElement;
  private infoEl: HTMLElement;
  private todos: Channel[] = [];
  private canais: Channel[] = [];
  private listas: { id: string; nome: string }[] = [];
  private escolha = '';
  private filtrados: Channel[] = [];
  private secoes: string[] = [];
  private secao = 0;
  private foco = 0;
  private topo = 0;
  private area: 'lista' | 'chips' = 'lista';
  private escolhendo = false;

  constructor(
    private onSelectChannel: (channel: Channel) => void,
    private onOpenChannelSources?: (channel: Channel) => void,
    private onSubir?: () => void,
    private onMulti?: () => void,
    private onFechar?: () => void
  ) {
    this.element = document.createElement('div');
    this.element.className = 'tv-painel-canais hidden';
    this.element.id = 'tv-channel-drawer';
    this.element.innerHTML = `
      <div class="tv-painel-fundo a"></div><div class="tv-painel-fundo b"></div><div class="tv-painel-fundo c"></div>
      <div class="tv-painel-titulo">Canais</div>
      <div class="tv-painel-conta"><b id="pc-conta"></b><span id="pc-total"></span></div>
      <div class="tv-painel-chips"><div id="pc-chips"></div></div>
      <div class="tv-painel-lista" id="pc-lista"></div>
      <div class="tv-painel-dica">OK assiste  ·  esquerda: seções  ·  direita ou VOLTAR: tela cheia  ·  vermelha: favorita  ·  verde: guia</div>
      <div class="tv-painel-info" id="pc-info"></div>
    `;
    this.chipsEl = this.element.querySelector('#pc-chips')!;
    this.listaEl = this.element.querySelector('#pc-lista')!;
    this.contaEl = this.element.querySelector('#pc-conta')!;
    this.totalEl = this.element.querySelector('#pc-total')!;
    this.infoEl = this.element.querySelector('#pc-info')!;
    window.addEventListener('keydown', (e) => this.teclas(e), true);
  }

  getElement(): HTMLElement {
    return this.element;
  }

  open(channels: Channel[], atual: Channel | null) {
    this.canais = channels;
    const separado = separarCanais(channels);
    this.listas = separado.opcoes;
    this.escolha = separado.escolha;
    channels = this.todos = separado.visiveis;
    const vistas = new Set(channels.map((c) => c.category || 'Outros'));
    this.secoes = ORDEM.filter((s) => vistas.has(s));
    vistas.forEach((s) => { if (!this.secoes.includes(s)) this.secoes.push(s); });
    if (Storage.getFavoriteChannels().size > 0) this.secoes.unshift('Favoritos');
    if (!this.escolhendo) this.secoes.push('Multi tela');

    if (this.listas.length) this.secoes.unshift(PILULA_LISTA);
    const i = atual ? this.secoes.indexOf(atual.category) : -1;
    this.secao = i >= 0 ? i : Math.min(this.listas.length ? 1 : 0, this.secoes.length - 1);
    this.area = 'lista';
    this.filtrar();
    if (atual) {
      const p = this.filtrados.findIndex((c) => c.id === atual.id);
      if (p >= 0) this.foco = p;
    }
    this.element.classList.remove('hidden');
    this.atualId = atual ? atual.id : '';
    this.montarPaineis();
    SpatialNav.pausado = true;
    this.desenhar();
  }

  /** Ao vivo em painéis (tema): uma caixa para cada parte, nos lugares que o tema pediu. */
  private pav: HTMLElement | null = null;
  private linhasPav = 0;
  private atualId = '';

  private montarPaineis() {
    if (this.pav) { this.element.removeChild(this.pav); this.pav = null; }
    const a = paineisAoVivo();
    this.element.classList[a ? 'add' : 'remove']('em-paineis');
    const r = document.documentElement;
    if (!a) return;
    // O menu entra no painel dele enquanto a lista está aberta.
    const menu = a.paineis.menu;
    if (!r.hasAttribute('data-paineis')) this.menuDeFora = [r.getAttribute('data-menu'), r.getAttribute('data-menu-eixo')];
    r.setAttribute('data-paineis', '');
    if (menu) { r.setAttribute('data-menu', menu.x > 960 ? 'direita' : 'esquerda'); r.setAttribute('data-menu-eixo', 'vertical'); }
    // Fundo e caixas em quatro faixas em volta da imagem: na Samsung ela passa por baixo da página.
    // As do lado sobram 1 ponto: em tela de 720p a emenda aparecia como um risco.
    const j = a.janela;
    const caixas = ['menu', 'categorias', 'canais', 'video', 'programa'].map((n) => (a.paineis[n as 'menu'] ? `<div class="pav-${n}"></div>` : '')).join('');
    const faixa = (x: number, y: number, w: number, h: number) => `<div class="pav-faixa" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="pav-cena" style="left:${-x}px;top:${-y}px">${caixas}</div></div>`;
    const corpo = (n: 'categorias' | 'canais', dentro: string, borda: string) => { const p = a.paineis[n]!; return `<div class="pav-corpo" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;padding:${borda}">${dentro}</div>`; };
    const d = document.createElement('div');
    d.className = 'pav';
    d.innerHTML = faixa(0, 0, 1920, j.y) + faixa(0, j.y - 1, j.x, j.h + 2) + faixa(j.x + j.w, j.y - 1, 1920 - j.x - j.w, j.h + 2) + faixa(0, j.y + j.h, 1920, 1080 - j.y - j.h)
      + (a.paineis.categorias ? corpo('categorias', `${a.titulos ? '<div class="pav-tit">TV AO VIVO</div><div class="pav-sub" style="margin:6px 0 20px">Categorias</div>' : ''}
        <div style="flex:1;min-height:0;overflow:hidden" id="pav-corte"><div id="pav-cats"></div></div>${a.dicas ? '<div class="pav-dica" style="padding-top:14px">OK selecionar · VOLTAR fechar</div>' : ''}`, '30px 26px 20px') : '')
      + corpo('canais', `<div style="display:flex;align-items:baseline;justify-content:space-between;padding:6px 12px 18px">${a.titulos ? '<div class="pav-tit" id="pav-titulo">Todos os canais</div>' : '<div></div>'}${a.contador ? '<div class="pav-conta"><b id="pav-conta"></b><span id="pav-total"></span></div>' : ''}</div>
        <div style="flex:1;min-height:0;overflow:hidden" id="pav-lista"></div>${a.dicas ? '<div class="pav-dica" style="padding:12px 12px 0">OK assistir · vermelha: favorita · verde: guia</div>' : ''}`, '24px 18px 18px')
      + (a.paineis.programa ? '<div class="pav-programa" id="pav-info" style="background:none;border-color:transparent"></div>' : '');
    this.element.appendChild(d);
    this.pav = d;
  }
  private menuDeFora: (string | null)[] = [];

  private desenharPaineis() {
    const a = paineisAoVivo()!;
    const por = (id: string) => this.pav!.querySelector<HTMLElement>(`#${id}`);
    const conta = por('pav-conta'), total = por('pav-total'), titulo = por('pav-titulo');
    if (conta) conta.textContent = String(this.filtrados.length);
    if (total) total.textContent = String(this.todos.length);
    if (titulo && this.escolhendo) titulo.textContent = 'Segunda tela';
    const cats = por('pav-cats');
    if (cats) {
      const lista = this.listas.filter((l) => l.id === this.escolha)[0];
      cats.innerHTML = this.secoes.map((s, i) => `<div class="pav-cat ${i !== this.secao ? '' : this.area === 'chips' && !SpatialNav.noMenu() ? 'foco' : 'atual'}">${s === PILULA_LISTA ? `Lista: ${lista ? lista.nome : 'Todas'}` : s}</div>`).join('');
      const alto = por('pav-corte')!.offsetHeight, passo = a.categoria.altura + a.categoria.espaco;
      const y = Math.min(0, Math.max(alto / 3 - this.secao * passo, alto - this.secoes.length * passo + a.categoria.espaco));
      cats.style.webkitTransform = cats.style.transform = `translateY(${Math.round(y)}px)`;
    }
    const area = por('pav-lista')!;
    const n = this.linhasPav = Math.max(1, Math.floor((area.offsetHeight + a.canal.espaco) / (a.canal.altura + a.canal.espaco)));
    if (this.foco < this.topo) this.topo = this.foco;
    if (this.foco >= this.topo + n) this.topo = this.foco - n + 1;
    area.innerHTML = this.filtrados.slice(this.topo, this.topo + n).map((c, i) => {
      const focado = this.area === 'lista' && !SpatialNav.noMenu() && this.topo + i === this.foco;
      const epg = Api.getNowNext(c.name).current;
      return `<div class="pav-can ${focado ? 'foco' : c.id === this.atualId ? 'atual' : ''}"><span class="n">${c.number}</span>
        <span class="l">${c.logo ? `<img src="${c.logo}" alt="" onerror="this.style.display='none'" />` : ''}</span>
        <span class="t"><i>${c.category || ''}</i><b>${c.name}</b>${epg ? `<em>${epg.title}</em><u><s style="width:${Math.round(epg.progress * 100)}%"></s></u>` : ''}</span></div>`;
    }).join('');
    const info = por('pav-info'), c = this.filtrados[this.foco];
    if (info && c) {
      const { current, next } = Api.getNowNext(c.name);
      info.innerHTML = `<div class="c">${c.number}  ${c.name}</div><div class="p">${current ? current.title : 'Sem programação disponível'}</div>
        ${current ? `<div class="u"><div style="width:${Math.round(current.progress * 100)}%"></div></div><div class="h">${hora(current.start)} – ${hora(current.stop)}  ·  faltam ${current.remainingMin} min</div>` : ''}
        ${next ? `<div class="h">A seguir: ${next.title}</div>` : ''}<div class="pav-pe"><b>GUIA DE PROGRAMAÇÃO · EPG</b><div class="pav-dica">OK reproduzir · VOLTAR tela cheia</div></div>`;
    } else if (info) info.innerHTML = '';
  }

  /** As setas dos lados passam de um painel ao outro, na ordem do tema. true = já tratou. */
  private setaDosPaineis(k: number): boolean {
    const a = paineisAoVivo();
    if (!a || !this.pav || (k !== 37 && k !== 39)) return false;
    const andar = a.ordem.filter((n) => n !== 'video');
    const aqui = SpatialNav.noMenu() ? 'menu' : this.area === 'chips' ? 'categorias' : 'canais';
    const alvo = andar[andar.indexOf(aqui) + (k === 37 ? -1 : 1)];
    if (alvo === 'menu') { this.onSubir?.(); this.desenhar(); return true; }
    if (!alvo) {
      // Do lado do vídeo, volta à tela cheia; do outro, para ali.
      if ((k === 39) === (a.ordem[0] !== 'video')) this.onFechar?.();
      return true;
    }
    if (aqui === 'menu') SpatialNav.limpar();
    this.area = alvo === 'categorias' ? 'chips' : 'lista';
    this.desenhar();
    return true;
  }

  close() {
    const r = document.documentElement;
    if (r.hasAttribute('data-paineis')) {
      r.removeAttribute('data-paineis');
      ['data-menu', 'data-menu-eixo'].forEach((n, i) => { const v = this.menuDeFora[i]; if (v) r.setAttribute(n, v); else r.removeAttribute(n); });
    }
    this.element.classList.add('hidden');
    SpatialNav.pausado = false;
    this.escolhendo = false;
    this.element.querySelector('.tv-painel-titulo')!.textContent = 'Canais';
  }

  /** Multi tela: a mesma lista, agora para escolher a segunda tela. */
  escolherSegunda(channels: Channel[], atual: Channel | null) {
    this.escolhendo = true;
    this.element.querySelector('.tv-painel-titulo')!.textContent = 'Segunda tela';
    this.element.classList.add('hidden');
    this.open(channels, atual);
  }

  estaEscolhendo(): boolean {
    return this.escolhendo;
  }

  isOpen(): boolean {
    return !this.element.classList.contains('hidden');
  }

  private filtrar() {
    const nome = this.secoes[this.secao];
    const favs = Storage.getFavoriteChannels();
    this.filtrados = this.todos.filter((c) => (nome === PILULA_LISTA ? true : nome === 'Favoritos' ? favs.has(c.name) : (c.category || 'Outros') === nome));
    this.foco = 0;
    this.topo = 0;
  }

  private desenhar() {
    if (this.pav) return this.desenharPaineis();
    this.contaEl.textContent = String(this.filtrados.length);
    this.totalEl.textContent = String(this.todos.length);

    let html = '';
    this.secoes.forEach((s, i) => {
      const classe = i !== this.secao ? '' : this.area === 'chips' ? 'foco' : 'atual';
      const atual = this.listas.filter((l) => l.id === this.escolha)[0];
      const texto = s === PILULA_LISTA ? `Lista: ${atual ? atual.nome : 'Todas'}` : s;
      html += `<span id="pc-chip-${i}" class="tv-chip ${classe}">${texto}</span>`;
    });
    this.chipsEl.innerHTML = html;
    const chip = this.chipsEl.querySelector<HTMLElement>(`#pc-chip-${this.secao}`);
    const fim = chip ? chip.offsetLeft + chip.offsetWidth : 0;
    this.chipsEl.style.transform = `translateX(${Math.min(0, 760 - fim)}px)`;

    if (this.foco < this.topo) this.topo = this.foco;
    if (this.foco >= this.topo + LINHAS) this.topo = this.foco - LINHAS + 1;
    this.listaEl.innerHTML = this.filtrados.slice(this.topo, this.topo + LINHAS).map((c, i) => {
      const focado = this.area === 'lista' && this.topo + i === this.foco;
      const epg = Api.getNowNext(c.name).current;
      return `<div class="tv-canal ${focado ? 'foco' : ''}">
        <span class="n">${c.number}</span>
        <span class="l">${c.logo ? `<img src="${c.logo}" alt="" onerror="this.style.display='none'" />` : ''}</span>
        <span class="t">
          ${focado ? `<i>${(c.category || '').toUpperCase()}</i>` : ''}
          <b>${c.name}</b>
          ${epg ? `<em>${epg.title}</em><u><s style="width:${Math.round(epg.progress * 100)}%"></s></u>` : ''}
        </span>
      </div>`;
    }).join('');
    this.mostrarInfo();
  }

  private mostrarInfo() {
    const c = this.filtrados[this.foco];
    if (!c) { this.infoEl.innerHTML = ''; return; }
    const { current, next } = Api.getNowNext(c.name);
    this.infoEl.innerHTML = `<div class="c">${c.number}  ${c.name}</div>
      <div class="p">${current ? current.title : 'Ao vivo'}</div>
      ${current ? `<div class="h">${hora(current.start)} – ${hora(current.stop)}  ·  faltam ${current.remainingMin} min</div>` : ''}
      ${next ? `<div class="h">A seguir: ${next.title}</div>` : ''}`;
  }

  private teclas(e: KeyboardEvent) {
    if (!this.isOpen() || !SpatialNav.pausado) return;
    const k = e.keyCode;
    if ((k === 37 || k === 39) && this.setaDosPaineis(k)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (SpatialNav.noMenu()) {
      if (this.pav) return;
      // Volta do menu para a lista: a seta para longe da beirada dele.
      const volta: Record<string, number> = { topo: 40, baixo: 38, esquerda: 39, direita: 37 };
      if (k !== volta[beiradaDoMenu()]) return;
      SpatialNav.limpar();
      this.area = 'lista';
      e.preventDefault();
      e.stopImmediatePropagation();
      this.desenhar();
      return;
    }
    // Vermelha ou Menu: favorita o canal em foco.
    if (k === 403 || k === 10182 || k === 82) {
      const c = this.filtrados[this.foco];
      if (c) Storage.toggleFavoriteChannel(c.name);
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    // Verde (ou GUIDE): o guia de programação completo.
    if (k === 404 || k === 458) {
      e.preventDefault();
      e.stopImmediatePropagation();
      State.setScreen('guide');
      return;
    }
    if (![37, 38, 39, 40, 13].includes(k)) return;
    e.preventDefault();
    e.stopImmediatePropagation();

    if (this.area === 'chips') {
      // Em painéis as categorias estão em pé.
      if (this.pav && (k === 38 || k === 40)) {
        this.secao = Math.max(0, Math.min(this.secoes.length - 1, this.secao + (k === 38 ? -1 : 1)));
        this.filtrar();
      }
      else if (k === 37 && this.secao > 0) this.secao--;
      else if (k === 39 && this.secao < this.secoes.length - 1) this.secao++;
      else if (k === 13 && this.secoes[this.secao] === 'Multi tela') { this.onMulti?.(); return; }
      else if (k === 13 && this.secoes[this.secao] === PILULA_LISTA) {
        const ids = [''].concat(this.listas.map((l) => l.id));
        escolherLista(ids[(ids.indexOf(this.escolha) + 1) % ids.length]);
        this.open(this.canais, State.currentChannel);
        this.area = 'chips';
        this.secao = 0;
        this.filtrar();
      }
      else if (k === 40 || k === 13) this.area = 'lista';
      else if (k === 38) { this.onSubir?.(); return; }
      else return;
      if (k === 37 || k === 39) this.filtrar();
    } else {
      const ultima = () => { const n = this.secoes.length; return this.secoes[n - 1] === 'Multi tela' ? n - 2 : n - 1; };
      if (k === 40 && this.foco < this.filtrados.length - 1) this.foco++;
      else if (k === 38 && this.foco > 0) this.foco--;
      // Fim (ou começo) da categoria: segue para a vizinha sem passar pelas abas,
      // como no TV Box e no celular.
      else if (k === 40 && this.secao < ultima()) { this.secao++; this.filtrar(); }
      else if (k === 38 && this.secao > 0) { this.secao--; this.filtrar(); this.foco = Math.max(0, this.filtrados.length - 1); this.topo = Math.max(0, this.foco - (this.linhasPav || 6)); }
      else if (this.pav && k === 38) return;
      else if (k === 37 || k === 38) this.area = 'chips';
      else if (k === 39) { const c = this.filtrados[this.foco]; if (c) this.onOpenChannelSources?.(c); return; }
      else if (k === 13) { const c = this.filtrados[this.foco]; if (c) this.onSelectChannel(c); return; }
      else return;
    }
    this.desenhar();
  }
}
