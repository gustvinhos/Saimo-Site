/**
 * Ponteiro do controle da LG (Magic Remote) nas listas que rolam (fontes, legendas, episódios).
 * As setas já rolam pelo SpatialNav; o ponteiro e a rodinha não rolavam nada: a pessoa
 * descia o ponteiro e as fontes de baixo ficavam fora da tela.
 */
import { SpatialNav } from './SpatialNav';

const LISTAS = '.tv-fontes-lista, .tv-escolha-lista';
const PASSO = 16; // px por quadro de 30 ms

export function iniciarPonteiro() {
  let relogio: number | undefined;
  let sentido = 0;

  const aberta = (): HTMLElement | null => {
    const todas = document.querySelectorAll<HTMLElement>(LISTAS);
    for (let i = todas.length - 1; i >= 0; i--) {
      const l = todas[i];
      if (l.offsetParent !== null && !l.closest('.hidden') && l.scrollHeight > l.clientHeight) return l;
    }
    return null;
  };

  const parar = () => {
    if (relogio !== undefined) window.clearInterval(relogio);
    relogio = undefined;
    sentido = 0;
  };

  document.addEventListener('mousemove', (e) => {
    const lista = aberta();
    if (!lista) return parar();
    // Pela altura da janela (não pela da lista): vale igual com o zoom das TVs 720p.
    const y = e.clientY / (window.innerHeight || 1080);
    const novo = y > 0.78 ? 1 : y < 0.22 ? -1 : 0;
    if (novo === sentido) return;
    parar();
    if (!novo) return;
    sentido = novo;
    relogio = window.setInterval(() => {
      const l = aberta();
      if (!l) return parar();
      l.scrollTop += sentido * PASSO;
    }, 30);
  });

  // Apontar para uma opção a deixa em foco (o OK escolhe o que está aceso).
  document.addEventListener('mouseover', (e) => {
    const alvo = (e.target as Element | null)?.closest?.('.nav-focusable') as HTMLElement | null;
    if (alvo && alvo.closest(LISTAS)) SpatialNav.focus(alvo, false);
  });

  document.addEventListener('wheel', (e) => {
    const lista = aberta();
    if (!lista || !e.deltaY) return;
    e.preventDefault();
    lista.scrollTop += e.deltaY > 0 ? 120 : -120;
  }, { passive: false });

  // Voltou para as setas, ou o ponteiro sumiu: a rolagem automática para.
  document.addEventListener('keydown', parar, true);
  document.addEventListener('click', parar, true);
  document.addEventListener('cursorStateChange', (e) => {
    if ((e as CustomEvent<{ visibility?: boolean }>).detail?.visibility === false) parar();
  });
}
