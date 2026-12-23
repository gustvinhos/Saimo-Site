// A imagem deitada do título quando o tema pede cartão deitado: a capa do acervo é em
// pé e saía cortada no meio. Vale no site e nas TVs Samsung/LG.
//
// `fundos.txt` tem registros de 36 letras em ordem (ver gerar_fundos.py no catálogo): 8
// da capa, 27 do fundo e a quebra. A busca é binária sobre o próprio texto (uma tabela de
// 30 mil textos pesa numa TV) e ele só é baixado quando um tema desses está em uso.

const REGISTRO = 36;
const DEITADO = 1.2;
const CAPA = /^https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/([A-Za-z0-9]{8})[A-Za-z0-9]{19}\.jpg$/;
const IMAGENS = '.cartao-capa-img img,.vod-card-poster-thumb img,.tv-card-poster-wrap img';

let ler: () => Promise<string | null> = () => Promise.resolve(null);
let tabela = '';
let pedida = false;
let observador: MutationObserver | null = null;

/** Quem sabe de onde vem a lista de filmes: cada app diz como ler o arquivo. */
export function usarFundosDe(leitor: () => Promise<string | null>): void { ler = leitor; }

/** O fundo no lugar da capa `url`; '' quando não é capa do acervo ou não há fundo. */
export function deitada(url: string, t = tabela): string {
  const chave = CAPA.exec(url)?.[1];
  if (!chave) return '';
  let baixo = 0, alto = Math.floor(t.length / REGISTRO);
  while (baixo < alto) {
    const meio = (baixo + alto) >> 1, i = meio * REGISTRO, nome = t.slice(i, i + 8);
    if (nome === chave) return `https://image.tmdb.org/t/p/w780/${t.slice(i + 8, i + 35)}.jpg`;
    if (nome < chave) baixo = meio + 1; else alto = meio;
  }
  return '';
}

function trocar(img: HTMLImageElement): void {
  const capa = img.getAttribute('src') || '';
  const quadro = img.parentElement;
  if (!quadro || !CAPA.test(capa) || quadro.offsetWidth < quadro.offsetHeight * DEITADO) return;
  const fundo = deitada(capa);
  if (!fundo) return;
  img.setAttribute('data-capa', capa);
  img.src = fundo;
}

function varrer(no: Node): void {
  if (no.nodeType !== 1) return;
  const e = no as Element;
  if (e.tagName === 'IMG') { if (e.closest(IMAGENS.replace(/ img/g, ''))) trocar(e as HTMLImageElement); return; }
  e.querySelectorAll<HTMLImageElement>(IMAGENS).forEach(trocar);
}

export function desligarFundos(): void {
  observador?.disconnect();
  observador = null;
  document.querySelectorAll<HTMLImageElement>('img[data-capa]').forEach((img) => {
    // O React pode ter trocado a imagem depois: só volta a que ainda é a nossa.
    const capa = img.getAttribute('data-capa') || '';
    if (img.getAttribute('src') === deitada(capa)) img.src = capa;
    img.removeAttribute('data-capa');
  });
}

/** Liga a troca se alguma seção de títulos do tema é deitada. */
export function ligarFundos(secoes: Record<string, { medida?: { personalizada?: boolean; razao?: number } }> | undefined): void {
  desligarFundos();
  const quer = ['filmes', 'series', 'inicio', 'busca', 'favoritos'].some((s) => {
    const m = secoes?.[s]?.medida;
    return !!m?.personalizada && (m.razao ?? 0) >= DEITADO;
  });
  if (!quer) return;
  observador = new MutationObserver((ms) => {
    if (!tabela) return;
    for (const m of ms) {
      if (m.type === 'attributes') varrer(m.target);
      else for (let i = 0; i < m.addedNodes.length; i++) varrer(m.addedNodes[i]);
    }
  });
  observador.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  if (tabela) { varrer(document.body); return; }
  if (pedida) return;
  pedida = true;
  ler().then((t) => {
    pedida = false;
    if (!t || t.length % REGISTRO !== 0) return;
    tabela = t;
    if (observador) varrer(document.body);
  }).catch(() => { pedida = false; });
}
