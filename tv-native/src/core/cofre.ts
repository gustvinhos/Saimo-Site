/** Listas cifradas na Samsung e na LG: o `fetch` de `Api.ts` passa por aqui. */
import { CHAVES_LISTAS } from './chavesListas';
import { abrirArquivo, chaveDoApp, ChavesDasListas, criarCofre, deUtf8 } from './cofreCifra';
import Trabalhador from './cofreTrabalhador?worker&inline';
import type { Json } from './json';
import { Platform } from './Platform';

type Pedido = { chaves: ChavesDasListas; caminho: string; bytes: Uint8Array; pronto: (t: string | null) => void };

/*
 * Decifrar e descompactar é conta pesada em JavaScript: o acervo de filmes
 * travava a tela por segundos. Um Worker faz isso ao lado; a TV que não aceita
 * Worker (ou em que ele falha) abre aqui mesmo, como antes.
 */
let trabalhador: Worker | null | undefined;
let conta = 0;
const pedidos: { [n: number]: Pedido } = {};

function abrirAqui(p: Pedido) {
  let texto: string | null = null;
  try {
    const claro = abrirArquivo(p.chaves, p.caminho, p.bytes);
    texto = claro && deUtf8(claro);
  } catch { /* null: arquivo alterado ou incompleto */ }
  p.pronto(texto);
}

function desistirDoTrabalhador() {
  try { trabalhador?.terminate(); } catch { /* já parou */ }
  trabalhador = null;
  Object.keys(pedidos).forEach((n) => {
    const p = pedidos[+n];
    delete pedidos[+n];
    abrirAqui(p);
  });
}

function ligarTrabalhador(): Worker | null {
  if (trabalhador !== undefined) return trabalhador;
  try {
    trabalhador = new Trabalhador();
    trabalhador.onmessage = (e: MessageEvent) => {
      const p = pedidos[e.data.n];
      delete pedidos[e.data.n];
      if (p) p.pronto(e.data.texto);
    };
    trabalhador.onerror = (e) => { e.preventDefault?.(); desistirDoTrabalhador(); };
  } catch {
    trabalhador = null;
  }
  return trabalhador;
}

function abrirTexto(chaves: ChavesDasListas, caminho: string, bytes: Uint8Array): Promise<string | null> {
  return new Promise((pronto) => {
    const p: Pedido = { chaves, caminho, bytes, pronto };
    const t = ligarTrabalhador();
    if (!t) { abrirAqui(p); return; }
    const n = ++conta;
    pedidos[n] = p;
    try {
      t.postMessage({ n, dados: chaves.dados, nomes: chaves.nomes, caminho, bytes });
    } catch {
      desistirDoTrabalhador();
      return;
    }
    setTimeout(() => { if (pedidos[n]) desistirDoTrabalhador(); }, 45000);
  });
}

const lerCifrado = criarCofre(() => {
  const app = Platform.isTizen ? CHAVES_LISTAS.tizen : CHAVES_LISTAS.webos;
  return { id: app.id, chave: chaveDoApp(app) };
}, abrirTexto);

/** Pedido de fora das listas, ou de endereço sem `c/k`, segue pelo `fetch` comum. */
export async function fetchDasListas(url: string, bases: string[], init?: RequestInit): Promise<Json> {
  return (await lerCifrado(url, bases)) || window.fetch(url, init);
}
