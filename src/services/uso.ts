/**
 * Tempo assistido deste aparelho, somado ao dos outros pela conta
 * (contrato: SaimoPlayer/docs/tempo-assistido.md). Site e TVs Samsung/LG.
 */
import { estatisticas } from './assistidos';

const CHAVE = 'saimo-uso';
const PASSO = 30000;

type Tipo = 'f' | 's' | 'v';
/** Uma entrada do pacote: total, plataforma, tempo por tipo e os títulos mais assistidos. */
interface Entrada { ms: number; p?: string; f?: number; s?: number; v?: number; t?: [string, Tipo, number][]; }
interface Uso {
  id: string; ms: number; f: number; s: number; v: number;
  /** Ms por "tipo|nome"; no máximo 100. */
  titulos: Record<string, number>;
  outros: Record<string, Entrada>;
}
const TIPOS: [Tipo, string][] = [['f', 'Filmes'], ['s', 'Séries'], ['v', 'TV ao vivo']];

let noArAgora = { titulo: '', tipo: '' as Tipo | '' };

/** O que está tocando. Sem título (conteúdo adulto) só o total conta. */
export function noAr(titulo: string, tipo: Tipo | '' = ''): void {
  noArAgora = { titulo: titulo.trim().slice(0, 80), tipo };
}

const NOMES: Record<string, string> = {
  tvbox: 'TV Box', celular: 'Celular', iphone: 'iPhone', mac: 'Mac', windows: 'Windows', linux: 'Linux',
  roku: 'Roku', samsung: 'Samsung', lg: 'LG', vega: 'Fire TV', site: 'Site',
};

function plataforma(): string {
  const w = window as unknown as { tizen?: unknown; webOS?: unknown; PalmSystem?: unknown };
  if (w.tizen) return 'samsung';
  if (w.webOS || w.PalmSystem) return 'lg';
  return 'site';
}

function ler(): Uso {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (d && d.id) return { id: d.id, ms: Number(d.ms) || 0, f: Number(d.f) || 0, s: Number(d.s) || 0, v: Number(d.v) || 0, titulos: d.titulos || {}, outros: d.outros || {} };
  } catch { /* começa de novo */ }
  // Começa do tempo que este aparelho já tinha contado; grava para o id não mudar.
  const novo: Uso = { id: 'a' + Math.random().toString(16).slice(2, 16), ms: estatisticas().tempoTotal * 1000, f: 0, s: 0, v: 0, titulos: {}, outros: {} };
  gravar(novo);
  return novo;
}

function gravar(u: Uso): void {
  try { localStorage.setItem(CHAVE, JSON.stringify(u)); } catch { /* sem espaço: perde só a contagem */ }
}

/** Há vídeo ou rádio andando nesta página (ou no player nativo da Samsung)? */
function tocando(): boolean {
  const midias = document.querySelectorAll<HTMLMediaElement>('video, audio');
  for (let i = 0; i < midias.length; i++) {
    const m = midias[i];
    if (!m.paused && !m.ended && m.currentTime > 0) return true;
  }
  try {
    const av = (window as unknown as { webapis?: { avplay?: { getState(): string } } }).webapis?.avplay;
    return av?.getState() === 'PLAYING';
  } catch { return false; }
}

let relogio: ReturnType<typeof setInterval> | undefined;

export function iniciarContadorDeUso(): void {
  if (relogio) return;
  relogio = setInterval(() => {
    if (!tocando()) return;
    const u = ler();
    u.ms += PASSO;
    const { titulo, tipo } = noArAgora;
    if (titulo && tipo) {
      u[tipo] += PASSO;
      const chave = `${tipo}|${titulo}`;
      u.titulos[chave] = (u.titulos[chave] || 0) + PASSO;
      const chaves = Object.keys(u.titulos);
      if (chaves.length > 100) {
        delete u.titulos[chaves.filter((k) => k !== chave).sort((a, b) => u.titulos[a] - u.titulos[b])[0]];
      }
    }
    gravar(u);
  }, PASSO);
}

const minutos = (ms: number) => Math.floor(ms / 60000) * 60000;

/** O que vai no pacote da conta: só este aparelho, em minutos inteiros. */
export function pacoteDeUso(): Record<string, Entrada> | undefined {
  const u = ler();
  const ms = minutos(u.ms);
  if (ms <= 0) return undefined;
  const meu: Entrada = { ms, p: plataforma() };
  for (const [tipo] of TIPOS) if (minutos(u[tipo])) meu[tipo] = minutos(u[tipo]);
  const t = Object.entries(u.titulos).sort((a, b) => b[1] - a[1]).slice(0, 30)
    .filter(([, v]) => minutos(v) > 0)
    .map(([k, v]): [string, Tipo, number] => [k.slice(2), k.slice(0, 1) as Tipo, minutos(v)]);
  if (t.length) meu.t = t;
  return { [u.id]: meu };
}

/** De cada aparelho vale a entrada com o maior tempo. */
export function aplicarUso(chegou: unknown): void {
  if (!chegou || typeof chegou !== 'object') return;
  const u = ler();
  for (const [id, v] of Object.entries(chegou as Record<string, Entrada>)) {
    const ms = Number(v?.ms) || 0;
    if (id === u.id) u.ms = Math.max(u.ms, ms);
    else if (ms >= (u.outros[id]?.ms || 0)) u.outros[id] = v;
  }
  gravar(u);
}

const horas = (ms: number) => `${Math.floor(ms / 3600000)} h ${Math.floor(ms / 60000) % 60} min`;

/** Total da conta, horas por plataforma e por tipo, e os 15 títulos com mais tempo. */
export function usoPorPlataforma(): {
  total: string; linhas: { nome: string; tempo: string }[]; tipos: { nome: string; tempo: string }[];
  titulos: { nome: string; tempo: string; tipo: string }[];
} {
  const u = ler();
  const soma: Record<string, number> = {};
  const porTitulo: Record<string, number> = { ...u.titulos };
  const outros = Object.values(u.outros);
  for (const o of outros) {
    const nome = NOMES[o.p || ''] || 'Outros aparelhos';
    soma[nome] = (soma[nome] || 0) + o.ms;
    for (const [n, tipo, ms] of o.t || []) porTitulo[`${tipo}|${n}`] = (porTitulo[`${tipo}|${n}`] || 0) + ms;
  }
  const meu = NOMES[plataforma()];
  soma[meu] = (soma[meu] || 0) + u.ms;
  const rotulo: Record<string, string> = { f: 'Filme', s: 'Série', v: 'Ao vivo' };
  return {
    total: horas(Object.values(soma).reduce((a, b) => a + b, 0)),
    linhas: Object.entries(soma).filter(([, ms]) => ms >= 60000).sort((a, b) => b[1] - a[1])
      .map(([nome, ms]) => ({ nome, tempo: horas(ms) })),
    tipos: TIPOS.map(([tipo, nome]) => ({ nome, tempo: horas(u[tipo] + outros.reduce((t, o) => t + (o[tipo] || 0), 0)) })),
    titulos: Object.entries(porTitulo).filter(([, ms]) => ms >= 60000).sort((a, b) => b[1] - a[1]).slice(0, 15)
      .map(([k, ms]) => ({ nome: k.slice(2), tempo: horas(ms), tipo: rotulo[k.slice(0, 1)] || '' })),
  };
}
