/**
 * Trabalho grande em fatias curtas. O acervo tem quase 40 mil títulos: lido ou
 * filtrado de uma vez, a TV ficava parada por vários segundos. Aqui o laço
 * devolve a vez à tela a cada poucos milésimos, e o controle continua respondendo.
 */
const FATIA_MS = 10;

const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Deixa a tela desenhar e o controle ser lido antes de seguir. */
export function darAVez(ms = 0): Promise<void> {
  return new Promise((r) => { setTimeout(r, ms); });
}

/** Passa por todos os itens em fatias. Devolve `false` se `seguir` mandou parar no meio. */
export async function emFatias<T>(lista: ArrayLike<T>, cada: (item: T, i: number) => void, seguir?: () => boolean): Promise<boolean> {
  let fim = agora() + FATIA_MS;
  for (let i = 0; i < lista.length; i++) {
    cada(lista[i], i);
    if ((i & 31) === 31 && agora() >= fim) {
      await darAVez();
      if (seguir && !seguir()) return false;
      fim = agora() + FATIA_MS;
    }
  }
  return true;
}

/** Ordena calculando a nota de cada item uma vez só (e não a cada comparação). Empate mantém a ordem. */
export function ordenarPor<T>(lista: T[], nota: (item: T) => number | string, decrescente = false): T[] {
  const pares = lista.map((item, i) => ({ item, i, n: nota(item) }));
  const s = decrescente ? -1 : 1;
  pares.sort((a, b) => (a.n < b.n ? -s : a.n > b.n ? s : a.i - b.i));
  return pares.map((p) => p.item);
}

const FORA_DO_ASCII = /[^\x00-\x7f]/; // eslint-disable-line no-control-regex

/** Minúsculas e sem acento. O caro (NFD) só para quem tem acento. */
export function semAcento(t: string): string {
  return (FORA_DO_ASCII.test(t) ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t).toLowerCase();
}

/** O título sem o "(2009)" do fim. */
export function semAno(t: string): string {
  return t.charCodeAt(t.length - 1) === 41 ? t.replace(/\s*\(\d{4}\)$/, '') : t;
}
