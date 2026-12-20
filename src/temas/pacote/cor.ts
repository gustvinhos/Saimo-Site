// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Cores do tema: "#RRGGBB", "#RRGGBBAA", "@nome", "@nome/40" e gradientes.
// Tudo sai normalizado como "#RRGGBBAA" (maiúsculas).

export interface Gradiente { gradiente: string[]; angulo: number; tipo: "linear" | "radial" }
export type Cor = string | Gradiente;

export function ehGradiente(c: unknown): c is { gradiente: unknown[] } {
  return !!c && typeof c === "object" && Array.isArray((c as { gradiente?: unknown }).gradiente);
}

export function hex8(c: string): string | null {
  const m = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(c);
  return m ? ("#" + m[1] + (m[2] ?? "FF")).toUpperCase() : null;
}

function comOpacidade(h: string, pct: number): string {
  const a = Math.round((parseInt(h.slice(7, 9), 16) * Math.max(0, Math.min(100, pct))) / 100);
  return h.slice(0, 7) + a.toString(16).padStart(2, "0").toUpperCase();
}

/**
 * Resolve uma cor (com referências) contra a paleta. `paleta` pode ter valores
 * ainda não resolvidos: a resolução é recursiva, com proteção contra ciclos.
 */
export function resolverCor(valor: unknown, paleta: Record<string, unknown>, visitados: string[] = []): Cor | null {
  if (typeof valor === "string") {
    const h = hex8(valor);
    if (h) return h;
    const m = /^@([a-zA-Z]+)(?:\/(\d{1,3}))?$/.exec(valor);
    if (!m || visitados.includes(m[1]) || !(m[1] in paleta)) return null;
    const alvo = resolverCor(paleta[m[1]], paleta, [...visitados, m[1]]);
    if (alvo === null) return null;
    if (m[2] === undefined) return alvo;
    if (typeof alvo === "string") return comOpacidade(alvo, Number(m[2]));
    return { ...alvo, gradiente: alvo.gradiente.map((c) => comOpacidade(c, Number(m[2]))) };
  }
  if (ehGradiente(valor)) {
    const g = valor as { gradiente: unknown[]; angulo?: unknown; tipo?: unknown };
    const cores = g.gradiente.map((c) => resolverCor(c, paleta, visitados));
    if (cores.length < 2 || cores.length > 4 || cores.some((c) => typeof c !== "string")) return null;
    return {
      gradiente: cores as string[],
      angulo: typeof g.angulo === "number" ? ((g.angulo % 360) + 360) % 360 : 180,
      tipo: g.tipo === "radial" ? "radial" : "linear",
    };
  }
  return null;
}

/** Cor sólida de uma cor (gradiente: a média das paradas), para cálculos. */
export function corMedia(c: Cor): string {
  if (typeof c === "string") return c;
  const somas = [0, 0, 0, 0];
  for (const h of c.gradiente) for (let i = 0; i < 4; i++) somas[i] += parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + somas.map((s) => Math.round(s / c.gradiente.length).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function canais(cor: string): [number, number, number, number] {
  const h = hex8(cor) ?? "#000000FF";
  return [1, 3, 5, 7].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number, number];
}

/** Põe `cima` (com transparência) sobre `baixo` (opaco). */
export function compor(cima: string, baixo: string): string {
  const [r1, g1, b1, a1] = canais(cima);
  const [r2, g2, b2] = canais(baixo);
  const a = a1 / 255;
  const mix = (x: number, y: number) => Math.round(x * a + y * (1 - a)).toString(16).padStart(2, "0");
  return ("#" + mix(r1, r2) + mix(g1, g2) + mix(b1, b2) + "FF").toUpperCase();
}

function luminancia(h: string): number {
  const [r, g, b] = canais(h).slice(0, 3).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre texto e fundo (o fundo é composto sobre `base` se for translúcido). */
export function contraste(texto: Cor, fundo: Cor, base = "#000000FF"): number {
  const fundoSolido = compor(corMedia(fundo), compor(base, "#000000FF"));
  const textoSolido = compor(corMedia(texto), fundoSolido);
  const l1 = luminancia(textoSolido), l2 = luminancia(fundoSolido);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Pior contraste considerando cada parada de gradiente. */
export function piorContraste(texto: Cor, fundo: Cor, base = "#000000FF"): number {
  const fs = typeof fundo === "string" ? [fundo] : fundo.gradiente;
  const ts = typeof texto === "string" ? [texto] : texto.gradiente;
  let pior = Infinity;
  for (const f of fs) for (const t of ts) pior = Math.min(pior, contraste(t, f, base));
  return pior;
}
