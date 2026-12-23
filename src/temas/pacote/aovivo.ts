// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// A tela Ao vivo montada em painéis (`layout.aoVivo`, seção 9.11 do guia): menu, categorias,
// canais, vídeo e programação. O tema fala em pontos de uma TV de 960×540 e em % da tela;
// daqui saem retângulos prontos numa tela de 1920×1080, iguais em todos os apps.

import type { Cor } from "./cor.ts";

type Obj = Record<string, unknown>;
const ehObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const corta = (v: unknown, min: number, max: number, padrao: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : padrao;
const um = <T extends string>(v: unknown, op: readonly T[], padrao: T): T => (op.includes(v as T) ? v as T : padrao);
const int = (n: number) => Math.floor(n + 0.5);
const lisa = (v: Cor): string => (typeof v === "string" ? v : v.gradiente[0]);

export const COLUNAS = ["menu", "categorias", "canais", "video"] as const;
export type Coluna = typeof COLUNAS[number];
export const PAINEIS = ["menu", "categorias", "canais", "video", "programa"] as const;
export type NomePainel = typeof PAINEIS[number];
export const PARTES_DO_CANAL = ["numero", "logo", "programa", "progresso", "grupo"] as const;

export interface Borda { largura: number; cor: string }
/** Uma caixa da tela. Medidas em pixels de 1920×1080. */
export interface Painel { x: number; y: number; w: number; h: number; fundo: Cor; brilho: number; borda: Borda; cantos: number }
/** Um estado (parado, atual, em foco) de um item. */
export interface Estado { fundo: Cor; texto: string; borda: Borda }

export interface AoVivoEmPaineis {
  ordem: Coluna[];
  /** null = o tema tirou o painel. "video" e "canais" existem sempre. */
  paineis: Record<NomePainel, Painel | null>;
  /** Onde a imagem (16:9) fica dentro do painel "video", livre da borda e dos cantos. */
  janela: { x: number; y: number; w: number; h: number };
  categoria: Estado & { altura: number; espaco: number; tamanho: number; cantos: number; alinhar: "inicio" | "centro" | "fim"; atual: Estado; foco: Estado };
  canal: Estado & { altura: number; espaco: number; tamanho: number; cantos: number; logo: { fundo: Cor; cantos: number }; ocultar: string[]; atual: Estado; foco: Estado };
  /** Cores dos escritos: títulos, o que é secundário e o que se destaca. */
  textos: { titulo: string; secundario: string; destaque: string };
  titulos: boolean; contador: boolean; dicas: boolean;
}

/** Larguras de fábrica, em % da tela. */
const LARGURA: Record<"menu" | "categorias" | "canais", [number, number, number]> = { menu: [3, 20, 5], categorias: [10, 32, 18], canais: [20, 55, 34] };

export function resolverAoVivo(v: unknown, cor: (v: unknown, padrao: string) => Cor): AoVivoEmPaineis | null {
  if (!ehObj(v) || v.formato !== "paineis") return null;
  const borda = (b: unknown, larg: number, c: string): Borda => {
    const o = ehObj(b) ? b : {};
    return { largura: int(corta(o.largura, 0, 6, larg) * 2), cor: lisa(cor(o.cor, c)) };
  };
  const estado = (e: unknown, de: { fundo: string; texto: string; borda: number; corBorda: string }, pai?: Estado): Estado => {
    const o = ehObj(e) ? e : {};
    return {
      fundo: o.fundo === undefined && pai ? pai.fundo : cor(o.fundo, de.fundo),
      texto: o.texto === undefined && pai ? pai.texto : lisa(cor(o.texto, de.texto)),
      borda: o.borda === undefined && pai ? pai.borda : borda(o.borda, de.borda, de.corBorda),
    };
  };

  // Ordem: as colunas que o tema citou; canais e vídeo entram sempre.
  const ordem: Coluna[] = [];
  for (const c of Array.isArray(v.ordem) ? v.ordem : COLUNAS) if (COLUNAS.includes(c as Coluna) && !ordem.includes(c as Coluna)) ordem.push(c as Coluna);
  for (const c of ["canais", "video"] as const) if (!ordem.includes(c)) ordem.push(c);

  const margem = int(corta(v.margem, 0, 48, 10) * 2), espaco = int(corta(v.espaco, 0, 32, 8) * 2);
  const larg = ehObj(v.larguras) ? v.larguras : {};
  const util = 1920 - margem * 2 - espaco * (ordem.length - 1);
  const w: Record<string, number> = {};
  let fixas = 0;
  for (const c of ordem) {
    if (c === "video") continue;
    const [min, max, padrao] = LARGURA[c];
    w[c] = int(corta(larg[c], min, max, padrao) * 19.2);
    fixas += w[c];
  }
  // O vídeo fica com o que sobra, nunca menos de 30% da tela: as outras encolhem por igual.
  const teto = util - 576;
  if (fixas > teto) {
    for (const c of ordem) if (c !== "video") w[c] = Math.floor(w[c] * teto / fixas);
    fixas = ordem.reduce((s, c) => s + (c === "video" ? 0 : w[c]), 0);
  }
  w.video = util - fixas;

  const base = ehObj(v.painel) ? v.painel : {}, proprios = ehObj(v.paineis) ? v.paineis : {};
  const caixa = (nome: NomePainel, x: number, y: number, larg: number, alt: number): Painel => {
    const o = ehObj(proprios[nome]) ? { ...base, ...proprios[nome] as Obj } : base;
    return {
      x, y, w: larg, h: alt, fundo: cor(o.fundo, "@superficie"), brilho: int(corta(o.brilho, 0, 100, 0)),
      borda: borda(o.borda, 1, "@borda"), cantos: int(corta(o.cantos, 0, 40, 14) * 2),
    };
  };
  const paineis: Record<NomePainel, Painel | null> = { menu: null, categorias: null, canais: null, video: null, programa: null };
  const alto = 1080 - margem * 2;
  let x = margem;
  for (const c of ordem) {
    if (c !== "video") paineis[c] = caixa(c, x, margem, w[c], alto);
    else {
      const lugar = um(v.programa, ["embaixo", "em-cima", "oculto"] as const, "embaixo");
      // Sem altura escrita a janela é 16:9 e a programação fica com o resto.
      const cheia = int(w.video * 9 / 16);
      let hv = typeof v.alturaVideo === "number" ? int(corta(v.alturaVideo, 25, 100, 50) * alto / 100) : cheia;
      if (lugar === "oculto") {
        if (hv > alto) hv = alto;
        paineis.video = caixa("video", x, margem, w.video, hv);
      } else {
        const max = alto - espaco - 230;
        if (hv > max) hv = max;
        const hp = alto - espaco - hv, cima = lugar === "em-cima";
        paineis.video = caixa("video", x, cima ? margem + hp + espaco : margem, w.video, hv);
        paineis.programa = caixa("programa", x, cima ? margem : margem + hv + espaco, w.video, hp);
      }
    }
    x += w[c] + espaco;
  }

  // Vídeo não aceita canto redondo em todo aparelho: a janela entra o bastante para não passar da curva.
  const pv = paineis.video!, dentro = Math.max(pv.borda.largura, int(pv.cantos * 0.3));
  const jw = Math.min(pv.w - dentro * 2, Math.floor((pv.h - dentro * 2) * 16 / 9)), jh = Math.floor(jw * 9 / 16);
  const janela = { x: pv.x + Math.floor((pv.w - jw) / 2), y: pv.y + Math.floor((pv.h - jh) / 2), w: jw, h: jh };

  const cat = ehObj(v.categoria) ? v.categoria : {}, can = ehObj(v.canal) ? v.canal : {}, logo = ehObj(can.logo) ? can.logo : {}, tx = ehObj(v.textos) ? v.textos : {};
  const catBase = estado(cat, { fundo: "@texto/8", texto: "@texto", borda: 0, corBorda: "@borda" });
  const canBase = estado(can, { fundo: "@texto/0", texto: "@texto", borda: 0, corBorda: "@borda" });
  const FOCO = { fundo: "@texto/16", texto: "@texto", borda: 2, corBorda: "@foco" };
  const altCat = int(corta(cat.altura, 20, 60, 30) * 2), altCan = int(corta(can.altura, 40, 120, 62) * 2);
  return {
    ordem, paineis, janela,
    categoria: {
      ...catBase, altura: altCat, espaco: int(corta(cat.espaco, 0, 20, 6) * 2), tamanho: int(corta(cat.tamanho, 10, 24, 14) * 2),
      cantos: int(Math.min(corta(cat.cantos, 0, 40, 15) * 2, altCat / 2)), alinhar: um(cat.alinhar, ["inicio", "centro", "fim"] as const, "inicio"),
      atual: estado(cat.atual, { fundo: "@primaria/18", texto: "@primaria", borda: 0, corBorda: "@borda" }, cat.atual === undefined ? undefined : catBase),
      foco: estado(cat.foco, FOCO),
    },
    canal: {
      ...canBase, altura: altCan, espaco: int(corta(can.espaco, 0, 20, 3) * 2), tamanho: int(corta(can.tamanho, 12, 28, 18) * 2),
      cantos: int(Math.min(corta(can.cantos, 0, 40, 12) * 2, altCan / 2)),
      logo: { fundo: cor(logo.fundo, "@texto/8"), cantos: int(corta(logo.cantos, 0, 40, 9) * 2) },
      ocultar: PARTES_DO_CANAL.filter((p) => Array.isArray(can.ocultar) && can.ocultar.includes(p)),
      atual: estado(can.atual, { fundo: "@texto/8", texto: "@texto", borda: 0, corBorda: "@borda" }, can.atual === undefined ? undefined : canBase),
      foco: estado(can.foco, FOCO),
    },
    textos: { titulo: lisa(cor(tx.titulo, "@texto")), secundario: lisa(cor(tx.secundario, "@textoSecundario")), destaque: lisa(cor(tx.destaque, "@primaria")) },
    titulos: v.titulos !== false, contador: v.contador !== false, dicas: v.dicas !== false,
  };
}
