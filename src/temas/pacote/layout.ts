// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Lugar do menu e medidas das grades (seções 9.5 a 9.9 do guia), já calculados:
// todos os apps recebem os mesmos números e só desenham.

import type { Cor } from "./cor.ts";

type Obj = Record<string, unknown>;
const ehObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const corta = (v: unknown, min: number, max: number, padrao: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : padrao;
const um = <T extends string>(v: unknown, op: readonly T[], padrao: T): T => (op.includes(v as T) ? v as T : padrao);
/** Três casas: o mesmo número em todas as linguagens. */
const casas = (n: number) => Math.round(n * 1000) / 1000;

export const LUGARES = ["topo", "baixo", "esquerda", "direita", "canto-cima-esquerda", "canto-cima-direita",
  "canto-baixo-esquerda", "canto-baixo-direita"] as const;
export type Lugar = typeof LUGARES[number];

/** Onde e como o menu fica. O tema sem `menu.lugar` não tem disposição: o app usa o menu de sempre. */
export interface Disposicao {
  lugar: Lugar;
  /** A beirada da tela que o app reserva para o menu (ele nunca cobre o conteúdo). */
  beirada: "topo" | "baixo" | "esquerda" | "direita";
  eixo: "horizontal" | "vertical";
  flutuante: boolean;
  alinhamento: "inicio" | "centro" | "fim";
  margem: number; espacamento: number; cantos: number;
  /** Fator de tamanho dos itens: 0,85, 1 ou 1,25. */
  escala: number;
  estilo: "icones" | "texto" | "icones-e-texto";
  fundo: Cor | null;
  borda: { largura: number; cor: string };
}

/** Uma grade de cartões. null = o tema não disse, o app usa o de sempre. */
export interface Medida {
  personalizada: boolean;
  /** Largura ÷ altura da imagem. */
  razao: number;
  /** Largura do cartão em relação ao pôster médio do app (1 = igual). */
  fator: number;
  /** 0 = o app calcula pela largura da tela. */
  colunas: number;
  espacoH: number | null; espacoV: number | null; cantos: number | null;
  circulo: boolean;
  titulo: "embaixo" | "sobre" | "ao-focar" | "nunca";
  alinharTitulo: "inicio" | "centro" | "fim";
  cartao: { fundo: Cor | null; borda: { largura: number; cor: string }; preenchimento: number; sombra: string | null };
}

const lisa = (v: Cor): string => (typeof v === "string" ? v : v.gradiente[0]);

export function resolverDisposicao(menu: Obj, cor: (v: unknown, padrao: string) => Cor, op: { tv: boolean; gradiente: boolean }): Disposicao | null {
  if (!LUGARES.includes(menu.lugar as Lugar)) return null;
  const lugar = menu.lugar as Lugar;
  const canto = lugar.startsWith("canto");
  const eixo = lugar === "topo" || lugar === "baixo" ? "horizontal" : lugar === "esquerda" || lugar === "direita" ? "vertical"
    : um(menu.direcao, ["horizontal", "vertical"] as const, "vertical");
  // "canto-cima-esquerda" na horizontal é o topo alinhado ao início; na vertical, a esquerda alinhada ao início.
  const [, vert, lado] = canto ? lugar.split("-") : [];
  const beirada = !canto ? lugar as Disposicao["beirada"] : eixo === "horizontal" ? (vert === "cima" ? "topo" : "baixo") : lado as "esquerda" | "direita";
  const doCanto = (eixo === "horizontal" ? lado === "esquerda" : vert === "cima") ? "inicio" : "fim";
  const flutuante = canto || menu.flutuante === true;
  const borda = ehObj(menu.borda) ? menu.borda : {};
  // TV: a beirada pode ficar fora da tela, então o menu solto nunca encosta nela.
  const margem = corta(menu.margem, 0, 64, flutuante ? 16 : 0);
  const fundo = menu.fundo === undefined ? null : cor(menu.fundo, "@superficie");
  return {
    lugar, beirada, eixo, flutuante,
    alinhamento: canto ? doCanto : um(menu.alinhamento, ["inicio", "centro", "fim"] as const, lugar === "topo" || lugar === "baixo" ? "centro" : "inicio"),
    margem: op.tv && flutuante ? Math.max(margem, 12) : margem,
    espacamento: corta(menu.espacamento, 0, 32, 4),
    cantos: corta(menu.cantos, 0, 40, flutuante ? 24 : 0),
    escala: menu.tamanho === "pequeno" ? 0.85 : menu.tamanho === "grande" ? 1.25 : 1,
    estilo: um(menu.estilo, ["icones", "texto", "icones-e-texto"] as const, "icones-e-texto"),
    fundo: fundo && !op.gradiente ? lisa(fundo) : fundo,
    borda: { largura: corta(borda.largura, 0, 4, 0), cor: lisa(cor(borda.cor, "@borda")) },
  };
}

const RAZAO: Record<string, number> = { poster: 2 / 3, paisagem: 16 / 9, quadrado: 1, circulo: 1 };
/** Larguras de referência, na régua em que o pôster médio tem 136. */
const LARGURA: Record<string, number> = { poster: 136, paisagem: 220, quadrado: 136, circulo: 136 };
const MEXE = ["formato", "proporcao", "tamanho", "largura", "colunas", "espacamento", "espacamentoLinhas", "cantos",
  "mostrarTitulo", "alinharTitulo", "cartao"];

/** [s] = seção com os padrões; [escrito] = só o que o tema escreveu; [maxColunas] do aparelho. */
export function resolverMedida(s: Obj, escrito: unknown, cor: (v: unknown, padrao: string) => Cor,
  op: { maxColunas: number; sombra: boolean; gradiente: boolean }): Medida {
  const formato = um(s.formato, ["poster", "paisagem", "quadrado", "circulo"] as const, "poster");
  const c = ehObj(s.cartao) ? s.cartao : {};
  const borda = ehObj(c.borda) ? c.borda : {};
  const k = s.tamanho === "pequeno" ? 0.75 : s.tamanho === "grande" ? 1.3 : 1;
  const largura = corta(s.largura, 80, 480, LARGURA[formato] * k);
  const talvez = (v: unknown, min: number, max: number) => (typeof v === "number" ? corta(v, min, max, min) : null);
  const fundo = c.fundo === undefined ? null : cor(c.fundo, "@superficie");
  return {
    personalizada: ehObj(escrito) && MEXE.some((x) => x in escrito),
    razao: casas(corta(s.proporcao, 0.4, 3, RAZAO[formato])),
    fator: casas(largura / 136),
    colunas: typeof s.colunas === "number" ? Math.round(corta(s.colunas, 1, op.maxColunas, 4)) : 0,
    espacoH: talvez(s.espacamento, 0, 48),
    espacoV: talvez(s.espacamentoLinhas ?? s.espacamento, 0, 64),
    cantos: talvez(s.cantos, 0, 32),
    circulo: formato === "circulo",
    titulo: um(s.mostrarTitulo, ["embaixo", "sobre", "ao-focar", "nunca"] as const, "embaixo"),
    alinharTitulo: um(s.alinharTitulo, ["inicio", "centro", "fim"] as const, "inicio"),
    cartao: {
      fundo: fundo && !op.gradiente ? lisa(fundo) : fundo,
      borda: { largura: corta(borda.largura, 0, 6, 0), cor: lisa(cor(borda.cor, "@borda")) },
      preenchimento: corta(c.preenchimento, 0, 24, 0),
      sombra: op.sombra && ["nenhuma", "leve", "media", "forte"].includes(c.sombra as string) ? c.sombra as string : null,
    },
  };
}
