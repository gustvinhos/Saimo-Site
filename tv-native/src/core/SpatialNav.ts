/**
 * Motor de Navegação Espacial 2D de Ultra-Baixa Latência para Smart TVs.
 * Calcula o próximo elemento na direção do D-Pad (Cima, Baixo, Esquerda, Direita),
 * centraliza a rolagem de trilhos e gerencia armadilhas de foco (modais/gavetas).
 */

import { areaNoQuadro } from '../../../src/temas/disposicao';

export interface NavRect {
  x: number;
  y: number;
  width: number;
  height: number;
  center: { x: number; y: number };
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export class SpatialNav {
  private static currentElement: HTMLElement | null = null;
  private static trapContainer: HTMLElement | null = null;
  private static previousFocusStack: HTMLElement[] = [];
  private static onSelectCallback?: (el: HTMLElement) => void;

  static init() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e), true);
  }

  /** O foco está no menu do topo (e não num painel da tela)? */
  static noMenu(): boolean {
    return !!this.currentElement?.closest('#tv-menu-global');
  }

  /*
   * As fileiras rolam com animação (scroll-behavior: smooth). Com a seta
   * segurada, cada repetição reiniciava a animação e ela nunca alcançava o
   * foco: o cartão focado saía da tela. Em rajada a rolagem é instantânea.
   */
  private static emRajada = false;
  private static ultimaSeta = 0;

  /** Tira o foco de tudo: um painel com teclas próprias assume. */
  static pausado = false;

  static limpar() {
    this.currentElement?.classList.remove('nav-focused');
    this.currentElement = null;
  }

  static setTrap(container: HTMLElement | null) {
    this.trapContainer = container;
    if (container) {
      const first = container.querySelector<HTMLElement>('[data-nav="true"], button, input');
      if (first) this.focus(first);
    }
  }

  static pushFocus(el: HTMLElement) {
    if (this.currentElement) {
      this.previousFocusStack.push(this.currentElement);
    }
    this.focus(el);
  }

  static popFocus() {
    const prev = this.previousFocusStack.pop();
    if (prev && document.body.contains(prev)) {
      this.focus(prev);
    }
  }

  static focus(el: HTMLElement | null, scrollIntoView = true) {
    if (!el || el === this.currentElement) return;

    // Campo de texto com o teclado da TV aberto: ao ir para outro elemento ele é
    // solto (blur). Sem isto o teclado seguia preso ao primeiro campo, e o que se
    // digitava depois caía de novo nele ("só dá para digitar em um campo").
    const ativo = document.activeElement as HTMLElement | null;
    if (ativo && ativo !== el && (ativo.tagName === 'INPUT' || ativo.tagName === 'TEXTAREA')) {
      ativo.blur();
    }

    if (this.currentElement) {
      this.currentElement.classList.remove('nav-focused');
      this.currentElement.dispatchEvent(new CustomEvent('nav-blur'));
    }

    this.currentElement = el;
    el.classList.add('nav-focused');
    el.dispatchEvent(new CustomEvent('nav-focus'));

    if (scrollIntoView) {
      this.scrollToElement(el);
    }
  }

  static getCurrent(): HTMLElement | null {
    return this.currentElement;
  }

  static handleKeyDown(e: KeyboardEvent): boolean {
    // Painel com teclas próprias aberto: só o menu do topo continua aqui.
    if (this.pausado && !this.noMenu()) return false;
    // Na tela do player de filmes/séries (sem modal ativo), o próprio PlayerScreen controla o foco (barra vs botões).
    if (!this.trapContainer && document.querySelector('#screen-player:not(.hidden)')) return false;
    const key = e.keyCode;

    // Digitando num campo: "Concluído"/OK do teclado da TV (13, 65376) fecha o teclado e desce
    // para o próximo item; "Cancelar" (65385) só fecha o teclado.
    const digitando = document.activeElement as HTMLElement | null;
    if (digitando && digitando.tagName === 'INPUT' && digitando === this.currentElement
        && (key === 13 || key === 65376 || key === 65385)) {
      e.preventDefault();
      e.stopPropagation();
      digitando.blur();
      if (key !== 65385) this.move('down');
      return true;
    }

    // Teclas de ação do cartão (vermelho 403, verde 404, amarelo 405, Delete, R, M): o foco
    // aqui é só uma classe, o elemento não tem o foco do navegador e nunca receberia o keydown.
    const focado = this.currentElement;
    if (focado && focado.offsetParent !== null && (digitando === null || digitando.tagName !== 'INPUT')
        // Com Cmd/Ctrl/Alt é atalho do navegador (Cmd+R recarrega): antes o R do
        // Cmd+R removia o cartão em foco do "Continuar assistindo" e ainda barrava a recarga.
        && !e.metaKey && !e.ctrlKey && !e.altKey
        && [403, 404, 405, 46, 82, 77].indexOf(key) !== -1) {
      const acao = new CustomEvent('nav-key', { detail: key, cancelable: true });
      if (!focado.dispatchEvent(acao)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }
    }

    // Tecla segurada ou toques seguidos: a rolagem das fileiras vai direto ao ponto.
    const agora = Date.now();
    this.emRajada = e.repeat || agora - this.ultimaSeta < 280;
    if (key >= 37 && key <= 40) this.ultimaSeta = agora;

    let dir: Direction | null = null;
    if (key === 38) dir = 'up';
    else if (key === 40) dir = 'down';
    else if (key === 37) dir = 'left';
    else if (key === 39) dir = 'right';

    if (dir) {
      const handled = this.move(dir);
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
        return true;
      }
    } else if (key === 13) {
      // ENTER / OK
      const atual = this.currentElement;
      if (atual) {
        e.preventDefault();
        e.stopPropagation();
        // O clique pode trocar de tela e limpar o foco: usa a referência guardada.
        atual.click();
        atual.dispatchEvent(new CustomEvent('nav-select'));
        return true;
      }
    }

    return false;
  }

  static move(dir: Direction): boolean {
    if (!this.currentElement) {
      const all = this.getFocusables();
      if (all.length > 0) {
        this.focus(all[0]);
        return true;
      }
      return false;
    }

    // Permite que o elemento intercepte navegação específica (ex: data-nav-left="id")
    const customTargetId = this.currentElement.getAttribute(`data-nav-${dir}`);
    if (customTargetId) {
      if (customTargetId === 'none') return true; // Bloqueia movimento
      const customEl = document.getElementById(customTargetId);
      if (customEl) {
        this.focus(customEl);
        return true;
      }
    }

    const currentRect = this.getRect(this.currentElement);

    // Esquerda/direita dentro de uma fileira: o vizinho é o cartão ao lado. Sem isto
    // cada tecla media todos os cartões da tela (1.400 numa lista grande).
    if (dir === 'left' || dir === 'right') {
      const vizinho = this.vizinhoNaFileira(this.currentElement, currentRect, dir);
      if (vizinho) {
        this.focus(vizinho);
        return true;
      }
      // Ponta de uma fileira de uma linha só: para ali. Antes a busca geral achava
      // um cartão "mais à direita" em outra fileira e o foco pulava para ela
      // (segurando a seta, a pessoa atravessava a tela sem querer).
      if (this.naPontaDaFileira(this.currentElement, dir)) return this.irAoMenu(dir) || true;
    }

    // Menu em pé (tema): cima e baixo andam só entre as abas.
    if ((dir === 'up' || dir === 'down') && this.noMenu() && document.documentElement.getAttribute('data-menu-eixo') === 'vertical') {
      // A ordem do tema é visual (order): vale quem está logo acima ou abaixo na tela.
      const abas = this.abasDoMenu().sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      const v = abas[abas.indexOf(this.currentElement) + (dir === 'up' ? -1 : 1)] || null;
      if (v) this.focus(v);
      return true;
    }

    // Cima/baixo a partir de uma fileira: vai para a fileira vizinha, no cartão
    // mais alinhado. A busca por distância pulava a vizinha quando ela estava
    // rolada para outro lado (subia de uma fileira direto para o menu do topo).
    if (dir === 'up' || dir === 'down') {
      const vizinho = this.cartaoDaFileiraVizinha(this.currentElement, currentRect, dir);
      if (vizinho) {
        this.focus(vizinho);
        return true;
      }
    }

    const candidates = this.candidatos(currentRect, dir).filter((el) => el !== this.currentElement);

    let bestCandidate: HTMLElement | null = null;
    let minDistance = Infinity;

    for (const candidate of candidates) {
      const candidateRect = this.getRect(candidate);
      if (!this.isInDirection(currentRect, candidateRect, dir)) continue;

      const dist = this.calculateDistance(currentRect, candidateRect, dir);
      if (dist < minDistance) {
        minDistance = dist;
        bestCandidate = candidate;
      }
    }

    if (bestCandidate) {
      this.focus(bestCandidate);
      return true;
    }

    return false;
  }

  private static abasDoMenu(): HTMLElement[] {
    const menu = document.querySelector<HTMLElement>('.tv-menu-global');
    if (!menu || menu.style.display === 'none' || this.trapContainer) return [];
    return Array.prototype.slice.call(menu.querySelectorAll('[data-nav="true"]')).filter((e: HTMLElement) => e.offsetParent !== null);
  }

  /** Menu do lado (tema): da ponta da fileira a seta leva à aba mais próxima. */
  private static irAoMenu(dir: 'left' | 'right'): boolean {
    const beirada = document.documentElement.getAttribute('data-menu');
    if (this.noMenu() || !this.currentElement || beirada !== (dir === 'left' ? 'esquerda' : 'direita')) return false;
    const y = this.getRect(this.currentElement).center.y;
    const abas = this.abasDoMenu().sort((a, b) => Math.abs(this.getRect(a).center.y - y) - Math.abs(this.getRect(b).center.y - y));
    if (!abas.length) return false;
    this.focus(abas[0]);
    return true;
  }

  private static SELETOR = '[data-nav="true"]:not([disabled]):not([data-nav-disabled="true"])';

  private static navegavel(el: Element | null): el is HTMLElement {
    return !!el && (el as HTMLElement).matches(this.SELETOR)
      && (el as HTMLElement).offsetParent !== null
      && (el as HTMLElement).style.display !== 'none' && (el as HTMLElement).style.visibility !== 'hidden';
  }

  /**
   * O cartão para onde o foco vai ao subir ou descer de uma fileira: o mais
   * alinhado na horizontal dentro da próxima fileira visível. Devolve null
   * (e a busca geral decide) quando não há outra fileira desse lado, ou quando
   * há algo navegável no caminho que não é fileira (filtros, botões).
   */
  private static cartaoDaFileiraVizinha(el: HTMLElement, de: NavRect, dir: 'up' | 'down'): HTMLElement | null {
    const itens = el.parentElement;
    const fileira = itens ? itens.parentElement : null;
    if (!itens || !fileira || !itens.classList.contains('tv-rail-items') || !fileira.classList.contains('tv-rail')) return null;
    if (this.trapContainer && !this.trapContainer.contains(fileira)) return null;
    const primeiro = itens.firstElementChild, ultimo = itens.lastElementChild;
    if (!primeiro || !ultimo || Math.abs(primeiro.getBoundingClientRect().top - ultimo.getBoundingClientRect().top) > 2) return null;

    // Fileiras na ordem do tema (CSS order): a vizinha é a que se vê, não a do HTML.
    let irmas = Array.prototype.slice.call(fileira.parentElement?.children || []) as HTMLElement[];
    if (fileira.parentElement?.classList.contains('tema-fileiras')) {
      irmas = irmas.map((e, i) => ({ e, i, o: Number(e.style.order) || 0 })).sort((a, b) => a.o - b.o || a.i - b.i).map((x) => x.e);
    }
    const passo = dir === 'up' ? -1 : 1;
    for (let i = irmas.indexOf(fileira) + passo; i >= 0 && i < irmas.length; i += passo) {
      const v = irmas[i];
      if (v.offsetParent === null) continue; // escondida
      if (!v.classList.contains('tv-rail')) {
        if (v.querySelector(this.SELETOR)) return null;
        continue;
      }
      const lista = v.querySelector('.tv-rail-items');
      if (!lista) continue;
      let melhor: HTMLElement | null = null;
      let menor = Infinity;
      for (let c = lista.firstElementChild; c; c = c.nextElementSibling) {
        if (!this.navegavel(c)) continue;
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - de.center.x);
        if (d < menor) { menor = d; melhor = c; }
        else if (melhor) break; // os centros só crescem: passou do mais próximo
      }
      if (melhor) return melhor;
      // Fileira sem cartões: segue para a próxima.
    }
    return null;
  }

  /** Sem vizinho navegável desse lado, numa fileira de uma linha só. */
  private static naPontaDaFileira(el: HTMLElement, dir: 'left' | 'right'): boolean {
    const fileira = el.parentElement;
    if (!fileira || !fileira.classList.contains('tv-rail-items')) return false;
    let v = dir === 'left' ? el.previousElementSibling : el.nextElementSibling;
    while (v && !this.navegavel(v)) v = dir === 'left' ? v.previousElementSibling : v.nextElementSibling;
    if (v) return false;
    const primeiro = fileira.firstElementChild as HTMLElement | null;
    const ultimo = fileira.lastElementChild as HTMLElement | null;
    if (!primeiro || !ultimo) return false;
    return Math.abs(primeiro.getBoundingClientRect().top - ultimo.getBoundingClientRect().top) <= 2;
  }

  /** O cartão ao lado na mesma fileira (e na mesma linha: grade que quebra linha fica com a busca geral). */
  private static vizinhoNaFileira(el: HTMLElement, de: NavRect, dir: 'left' | 'right'): HTMLElement | null {
    const fileira = el.parentElement;
    if (!fileira || !fileira.classList.contains('tv-rail-items')) return null;
    if (this.trapContainer && !this.trapContainer.contains(fileira)) return null;
    let v = dir === 'left' ? el.previousElementSibling : el.nextElementSibling;
    while (v && !this.navegavel(v)) v = dir === 'left' ? v.previousElementSibling : v.nextElementSibling;
    if (!v) return null;
    const para = this.getRect(v as HTMLElement);
    if (!this.isInDirection(de, para, dir) || Math.abs(para.center.y - de.center.y) > de.height / 2) return null;
    return v as HTMLElement;
  }

  /**
   * Quem pode receber o foco. Para cima e para baixo, de cada fileira de uma
   * linha só entram os cartões mais próximos na horizontal (todos têm a mesma
   * altura, então o melhor dela é sempre um deles): o resultado é o mesmo de
   * medir todos, com poucas medições por fileira.
   */
  private static candidatos(de: NavRect, dir: Direction): HTMLElement[] {
    if (dir === 'left' || dir === 'right') return this.getFocusables();

    // Onde procurar: a armadilha de foco, ou o menu do topo mais a tela ativa.
    const raizes: HTMLElement[] = [];
    if (this.trapContainer) raizes.push(this.trapContainer);
    else {
      const menu = document.querySelector<HTMLElement>('.tv-menu-global');
      if (menu && menu.style.display !== 'none') raizes.push(menu);
      const tela = document.querySelector<HTMLElement>('.tv-screen:not(.hidden)');
      if (tela) raizes.push(tela);
    }
    const visivel = (el: HTMLElement) => el.offsetParent !== null && !el.closest('.hidden')
      && el.style.display !== 'none' && el.style.visibility !== 'hidden';

    const saida: HTMLElement[] = [];
    const fileiras = new Map<HTMLElement, HTMLElement[]>();
    for (let r = 0; r < raizes.length; r++) {
      const lista = raizes[r].querySelectorAll<HTMLElement>(this.SELETOR);
      for (let i = 0; i < lista.length; i++) {
        const el = lista[i];
        const pai = el.parentElement;
        // Cartão de fileira: só entra no grupo; quem for escolhido é conferido depois.
        if (pai && pai.classList.contains('tv-rail-items')) {
          const grupo = fileiras.get(pai);
          if (grupo) grupo.push(el); else fileiras.set(pai, [el]);
        } else if (visivel(el)) {
          saida.push(el);
        }
      }
    }

    const minha = this.currentElement ? this.currentElement.parentElement : null;
    fileiras.forEach((itens, fileira) => {
      if (!visivel(fileira)) return;
      const todos = () => { for (let i = 0; i < itens.length; i++) if (visivel(itens[i])) saida.push(itens[i]); };
      if (itens.length < 6) { todos(); return; }
      const primeiro = itens[0].getBoundingClientRect();
      const ultimo = itens[itens.length - 1].getBoundingClientRect();
      // Mais de uma linha, ordem invertida ou ponta escondida: mede todos, como antes.
      if (primeiro.width === 0 || ultimo.width === 0 || Math.abs(primeiro.top - ultimo.top) > 2 || ultimo.left < primeiro.left) { todos(); return; }
      // A própria fileira (uma linha só) não tem ninguém acima nem abaixo.
      if (fileira === minha) return;
      // Os centros crescem da esquerda para a direita: busca binária pelo mais próximo.
      let a = 0, b = itens.length - 1;
      while (a < b) {
        const m = (a + b) >> 1;
        const r = itens[m].getBoundingClientRect();
        if (r.left + r.width / 2 < de.center.x) a = m + 1; else b = m;
      }
      const perto: HTMLElement[] = [];
      for (let i = Math.max(0, a - 2); i <= Math.min(itens.length - 1, a + 1); i++) perto.push(itens[i]);
      // Um dos escolhidos escondido quebra a conta: mede a fileira inteira.
      if (perto.some((el) => !visivel(el))) { todos(); return; }
      for (let i = 0; i < perto.length; i++) saida.push(perto[i]);
    });
    return saida;
  }

  private static getFocusables(): HTMLElement[] {
    if (this.trapContainer) {
      const list = this.trapContainer.querySelectorAll<HTMLElement>(
        '[data-nav="true"]:not([disabled]):not([data-nav-disabled="true"])'
      );
      const result: HTMLElement[] = [];
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (el.offsetParent !== null && el.style.display !== 'none' && el.style.visibility !== 'hidden') {
          result.push(el);
        }
      }
      return result;
    }

    const activeScreen = document.querySelector<HTMLElement>('.tv-screen:not(.hidden)');
    const menuGlobal = document.querySelector<HTMLElement>('.tv-menu-global');

    const result: HTMLElement[] = [];

    // Inclui itens do menu do topo quando estiver visível
    if (menuGlobal && menuGlobal.style.display !== 'none') {
      const menuList = menuGlobal.querySelectorAll<HTMLElement>(
        '[data-nav="true"]:not([disabled]):not([data-nav-disabled="true"])'
      );
      for (let i = 0; i < menuList.length; i++) {
        const el = menuList[i];
        if (el.offsetParent !== null && el.style.display !== 'none' && el.style.visibility !== 'hidden') {
          result.push(el);
        }
      }
    }

    // Inclui itens da tela ativa
    if (activeScreen) {
      const screenList = activeScreen.querySelectorAll<HTMLElement>(
        '[data-nav="true"]:not([disabled]):not([data-nav-disabled="true"])'
      );
      // Cartões da mesma fileira compartilham os mesmos ancestrais: o `.hidden`
      // de cima é conferido uma vez por fileira, não por cartão.
      let pai: HTMLElement | null = null;
      let paiOculto = false;
      for (let i = 0; i < screenList.length; i++) {
        const el = screenList[i];
        if (el.parentElement !== pai) {
          pai = el.parentElement;
          paiOculto = !!pai && !!pai.closest('.hidden');
        }
        if (
          !paiOculto &&
          el.offsetParent !== null &&
          !el.classList.contains('hidden') &&
          el.style.display !== 'none' &&
          el.style.visibility !== 'hidden'
        ) {
          result.push(el);
        }
      }
    }

    return result;
  }

  private static getRect(el: HTMLElement): NavRect {
    const b = el.getBoundingClientRect();
    return {
      x: b.left,
      y: b.top,
      width: b.width,
      height: b.height,
      center: {
        x: b.left + b.width / 2,
        y: b.top + b.height / 2,
      },
    };
  }

  private static isInDirection(from: NavRect, to: NavRect, dir: Direction): boolean {
    const threshold = 4;
    switch (dir) {
      case 'left':
        return to.center.x < from.center.x - threshold;
      case 'right':
        return to.center.x > from.center.x + threshold;
      case 'up':
        return to.center.y < from.center.y - threshold;
      case 'down':
        return to.center.y > from.center.y + threshold;
    }
  }

  private static calculateDistance(from: NavRect, to: NavRect, dir: Direction): number {
    const dx = to.center.x - from.center.x;
    const dy = to.center.y - from.center.y;

    // Penaliza o desvio perpendicular para favorecer elementos alinhados no mesmo trilho
    if (dir === 'left' || dir === 'right') {
      return Math.abs(dx) + Math.abs(dy) * 2.5;
    } else {
      return Math.abs(dy) + Math.abs(dx) * 2.5;
    }
  }

  /** A escala do conteúdo (Acessibilidade > Tamanho): o rect é visual, a rolagem é em px da tela. */
  private static escala(): number {
    const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k'));
    // Menu de lado (tema): o conteúdo foi reduzido para caber.
    return (k > 0 ? k : 1) * areaNoQuadro(0, 0, 1000, 0)[2] / 1000;
  }

  /** A fileira que está andando fica numa camada própria: rolar não redesenha o resto da tela. */
  private static fileiraSolta: HTMLElement | null = null;

  private static scrollToElement(el: HTMLElement) {
    // Primeiro mede tudo, depois move: alternar os dois fazia a TV refazer as contas da tela várias vezes por tecla.
    const k = this.escala();
    const elRect = el.getBoundingClientRect();
    const rail = el.closest<HTMLElement>('.tv-rail-items, .tv-scroll-h, .tv-category-chips');
    const screen = el.closest<HTMLElement>('.tv-screen-scroll, .tv-scroll-v, .tv-escolha-lista, .tv-fontes-lista');

    // 1. Rolagem horizontal no trilho pai
    let esquerda = 0;
    if (rail) {
      const railRect = rail.getBoundingClientRect();
      esquerda = rail.scrollLeft + ((elRect.left - railRect.left) - (railRect.width / 2 - elRect.width / 2)) / k;
    }

    // 2. Rolagem vertical na tela principal
    let topo = 0;
    if (screen && screen.classList.contains('com-hero')) {
      // Com cabeçalho parado no topo: a fileira do item focado sobe até logo abaixo dele.
      const linha = el.closest<HTMLElement>('.tv-rail, .tv-radio-linha, .tv-eventos-linha') ?? el;
      const hero = screen.parentElement?.querySelector<HTMLElement>('.tv-hero-banner');
      const topoUtil = hero ? hero.getBoundingClientRect().bottom : 116 + 314;
      topo = Math.max(0, screen.scrollTop + (linha.getBoundingClientRect().top - topoUtil) / k);
    } else if (screen) {
      const screenRect = screen.getBoundingClientRect();
      topo = screen.scrollTop + ((elRect.top - screenRect.top) - (screenRect.height / 2 - elRect.height / 2)) / k;
    }

    if (rail) {
      if (this.fileiraSolta !== rail) {
        if (this.fileiraSolta) this.fileiraSolta.style.willChange = '';
        this.fileiraSolta = rail;
        if (rail.classList.contains('tv-rail-items')) rail.style.willChange = 'transform';
      }
      rail.style.scrollBehavior = this.emRajada ? 'auto' : '';
      rail.scrollLeft = esquerda;
    }
    if (screen) screen.scrollTop = topo;
  }
}
