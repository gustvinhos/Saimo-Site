// Ordem das fileiras pelo tema (seção 9.9 do guia), no site e nas TVs Samsung/LG.
// Ordem por CSS: não mexe nos elementos que o app controla.
import { ordenarFileiras, type Fileiras } from './pacote/fileiras';

const FILEIRAS = '[data-fileira],.tv-rail';
const nomeDe = (e: Element) => e.getAttribute('data-fileira') || e.querySelector('.tv-rail-title')?.textContent || '';

export function arrumarFileiras(regra: Fileiras | null | undefined): void {
  if (!regra) return;
  const porPai = new Map<HTMLElement, HTMLElement[]>();
  document.querySelectorAll<HTMLElement>(FILEIRAS).forEach((f) => {
    const pai = f.parentElement;
    // Só Início e On Demand; a fileira dentro do espaço reservado dela não conta de novo.
    if (!pai || pai.hasAttribute('data-fileira') || !f.closest('[data-tema-rota="home"] .tela,.vod-conteudo-fileiras,#screen-home,#screen-ondemand')) return;
    const lista = porPai.get(pai);
    if (lista) lista.push(f); else porPai.set(pai, [f]);
  });
  porPai.forEach((lista, pai) => {
    if (lista.length < 2) return;
    pai.classList.add('tema-fileiras');
    const ordenada = ordenarFileiras(lista, nomeDe, regra);
    for (const f of lista) {
      const lugar = ordenada.indexOf(f);
      const ordem = String(lugar + 1);
      if (f.style.order !== ordem) f.style.order = ordem;
      if (lugar < 0) f.setAttribute('data-tema-oculta', ''); else if (f.hasAttribute('data-tema-oculta')) f.removeAttribute('data-tema-oculta');
    }
  });
}

export const CSS_DAS_FILEIRAS = '.tema-fileiras{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important}.tema-fileiras>*{flex:none!important;min-width:0;max-width:100%;box-sizing:border-box}[data-tema-oculta]{display:none!important}';

export function desfazerFileiras(): void {
  document.querySelectorAll('.tema-fileiras').forEach((p) => p.classList.remove('tema-fileiras'));
  document.querySelectorAll<HTMLElement>(FILEIRAS).forEach((f) => { f.style.order = ''; f.removeAttribute('data-tema-oculta'); });
}
