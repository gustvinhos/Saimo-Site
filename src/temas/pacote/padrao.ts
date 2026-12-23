// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// O tema padrão do Saimo (a "base") e os aparelhos com o que cada um aceita.
// Os valores do `escuro` são os de hoje do app (colors.xml do Android).

export type Base = "escuro" | "claro" | "amoled" | "alto-contraste";

const ESCURO = {
  primaria: "#4FE3D0", primariaTexto: "#0B0E14", secundaria: "#A78BFA",
  fundo: "#0B0E14", superficie: "#0B0E14D9", superficieAlta: "#FFFFFF14",
  texto: "#FFFFFF", textoSecundario: "#A8B4C0", textoDesativado: "#FFFFFF66",
  borda: "@primaria/40", foco: "@primaria", selecao: "@primaria/20",
  sucesso: "#22C55E", aviso: "#F59E0B", erro: "#EF4444", aoVivo: "#FF4D4F",
  progresso: "@primaria", progressoFundo: "#FFFFFF33", sobreposicao: "#000000B3", estrela: "#FACC15",
};

export const PALETAS: Record<Base, Record<string, string>> = {
  escuro: ESCURO,
  amoled: { ...ESCURO, fundo: "#000000", superficie: "#0A0A0A", superficieAlta: "#161616" },
  claro: {
    ...ESCURO, primaria: "#0E7C70", primariaTexto: "#FFFFFF", fundo: "#F5F7FA", superficie: "#FFFFFF",
    superficieAlta: "#E8EDF2", texto: "#0B0E14", textoSecundario: "#475569", textoDesativado: "#94A3B8",
    borda: "#0B0E1426", selecao: "#0E7C7026", sobreposicao: "#0B0E1499", progressoFundo: "#0B0E1426",
  },
  "alto-contraste": {
    ...ESCURO, primaria: "#FFE600", primariaTexto: "#000000", fundo: "#000000", superficie: "#000000",
    superficieAlta: "#1A1A1A", texto: "#FFFFFF", textoSecundario: "#FFFFFF", borda: "#FFFFFF", foco: "#FFE600",
  },
};

export const PADRAO = {
  tipografia: {
    fontes: { titulo: "embutida:inter", texto: "embutida:inter" } as Record<string, string>,
    escala: 1,
    estilos: {
      tituloGrande: { fonte: "titulo", tamanho: 34, peso: 700 },
      titulo: { fonte: "titulo", tamanho: 24, peso: 700 },
      subtitulo: { fonte: "texto", tamanho: 18, peso: 600 },
      corpo: { fonte: "texto", tamanho: 15, peso: 400 },
      legenda: { fonte: "texto", tamanho: 12, peso: 400 },
      botao: { fonte: "texto", tamanho: 15, peso: 600 },
      cartao: { fonte: "texto", tamanho: 13, peso: 500 },
    } as Record<string, Record<string, unknown>>,
  },
  icones: { estilo: "preenchido" },
  fundo: { cor: "@fundo", ajuste: "cobrir", posicao: "centro", desfoque: 0, escurecer: 0, movimento: "nenhum" },
  layout: {
    formaPadrao: { cantos: 12, borda: { largura: 0, cor: "@borda" }, sombra: "leve", espacamento: 12 },
    secoes: {
      aoVivo: { modo: "lista", formato: "paisagem" }, filmes: { modo: "cartoes", formato: "poster", tamanho: "medio" },
      series: { modo: "cartoes", formato: "poster", tamanho: "medio" }, radios: { modo: "cartoes", formato: "quadrado", tamanho: "pequeno" },
      eventos: { modo: "cartoes", formato: "paisagem", tamanho: "medio" }, busca: { modo: "cartoes", formato: "poster", tamanho: "pequeno" },
      favoritos: { modo: "cartoes", formato: "poster", tamanho: "medio" },
    } as Record<string, Record<string, unknown>>,
    menu: { posicao: "lateral", estilo: "icones-e-texto", recolhido: true },
    densidade: "confortavel",
  },
  foco: { escala: 1.06, borda: { largura: 2, cor: "@foco" }, brilho: { cor: "@primaria", raio: 0, intensidade: 0 }, animacao: "nenhuma", elevar: true },
  barras: {
    padrao: {
      altura: 6, cantos: "redondo", trilho: "@progressoFundo", carregado: "#FFFFFF33", preenchimento: "@progresso",
      animacao: "nenhuma",
      marcador: { formato: "circulo", tamanho: 14, cor: "#FFFFFF" },
      tempo: { posicao: "abaixo", cor: "@textoSecundario", tamanho: 12, formato: "relogio", fonte: "texto" },
    },
    aoVivo: { selo: { forma: "pilula", cor: "#E53935", pulsar: false } },
  },
  animacoes: { velocidade: 1, transicaoTela: "esmaecer", entradaCartoes: "nenhuma", curva: "suave" },
  sons: { volume: 0.5 },
  controleRemoto: { estilo: "redondo", tamanhoBotoes: "medio", direcional: "anel", material: "liso", vibrar: true, mostrarTeclado: true },
};

export type AppId = "tvbox" | "celular" | "fireos" | "vega" | "iphone" | "ipad" | "mac" | "windows" | "linux" |
  "roku" | "samsung" | "lg" | "site";

export const APPS: AppId[] = ["tvbox", "celular", "fireos", "vega", "iphone", "ipad", "mac", "windows", "linux", "roku", "samsung", "lg", "site"];

/** Como o app está rodando agora. */
export interface Contexto {
  app: AppId;
  tela?: string;
  /** Memória do aparelho em MB. */
  memoriaMb?: number;
  /** Nível de API do Android (31 = Android 12). */
  android?: number;
  /** Versão principal do iOS/macOS. */
  sistema?: number;
  /** Ano do modelo (Samsung/LG). */
  anoTv?: number;
  /** Roku de entrada (Express/LE). */
  rokuEntrada?: boolean;
  /** Proteção de desempenho já classificou o aparelho como fraco. */
  fraco?: boolean;
  reduzirMovimento?: boolean;
  altoContraste?: boolean;
  idioma?: string;
  /** Data "MM-DD" de hoje, para efeitos de época. */
  hoje?: string;
  /** Telas largas (computador/site em janela grande) contam como computador. */
  tablet?: boolean;
}

export function grupos(ctx: Contexto): string[] {
  const a = ctx.app;
  const g: string[] = [];
  if (a === "tvbox" || a === "celular" || a === "fireos") g.push("android");
  if (a === "iphone" || a === "ipad" || a === "mac") g.push("apple");
  if (a === "site" || a === "samsung" || a === "lg") g.push("web");
  if (["tvbox", "fireos", "vega", "roku", "samsung", "lg"].includes(a)) g.push("tv");
  else if (a === "ipad" || (a === "celular" && ctx.tablet)) g.push("tablet");
  else if (a === "celular" || a === "iphone") g.push("celular");
  else g.push("computador");
  g.push(a === "ipad" ? "iphone" : a);
  if (ehFraco(ctx)) g.push("fraco");
  return g;
}

export function ehFraco(ctx: Contexto): boolean {
  return !!ctx.fraco || (ctx.memoriaMb !== undefined && ctx.memoriaMb < 2048 && ctx.app !== "roku");
}

export type ModoVidro = "apple" | "real" | "simulado";

export interface Capacidades {
  vidro: ModoVidro;
  videoFundo: "sempre" | "inicio" | "nunca";
  maxParticulas: number;
  /** Efeitos de botão; false = trocados por pulso de cor. */
  efeitosBotao: boolean;
  /** Fração das partículas dos efeitos (TVs antigas: metade). */
  fatorParticulas: number;
  brilhoParticula: boolean;
  transicoes: boolean;
  focoAnimado: boolean;
  sombra: boolean;
  gradienteAoVivo: boolean;
  movimentoParticula: "completo" | "reto";
  /** Barra de progresso com brilho, animação, efeito na ponta e figuras; false = barra simples. */
  barraRica: boolean;
}

export function capacidades(ctx: Contexto): Capacidades {
  const a = ctx.app;
  const mem = ctx.memoriaMb ?? 4096;
  const tvAntiga = (a === "samsung" || a === "lg") && (ctx.anoTv ?? 2022) < 2020;
  let vidro: ModoVidro = "simulado";
  if (a === "iphone" || a === "ipad" || a === "mac") vidro = (ctx.sistema ?? 26) >= 26 ? "apple" : "real";
  else if (a === "tvbox" || a === "celular" || a === "fireos") vidro = (ctx.android ?? 31) >= 31 ? "real" : "simulado";
  else if (a === "site") vidro = "real";
  else if (a === "samsung" || a === "lg") vidro = (ctx.anoTv ?? 2022) >= 2021 ? "real" : "simulado";

  let videoFundo: Capacidades["videoFundo"] = "nunca";
  if (a === "celular" || a === "iphone" || a === "ipad" || a === "mac" || a === "site" || a === "windows" || a === "linux") videoFundo = "sempre";
  else if ((a === "tvbox" || a === "fireos" || a === "samsung" || a === "lg") && mem >= 2048) videoFundo = "inicio";

  let max = 120;
  if (a === "tvbox" || a === "fireos") max = mem <= 2048 ? 60 : 100;
  else if (a === "vega") max = 60;
  else if (a === "samsung" || a === "lg") max = tvAntiga ? 30 : 60;
  else if (a === "roku") max = ctx.rokuEntrada ? 8 : 15;

  return {
    vidro,
    videoFundo,
    maxParticulas: max,
    efeitosBotao: a !== "roku",
    fatorParticulas: tvAntiga ? 0.5 : 1,
    brilhoParticula: !tvAntiga && a !== "roku",
    transicoes: !(a === "windows" || a === "linux" || a === "roku"),
    focoAnimado: a !== "roku",
    sombra: a !== "roku",
    gradienteAoVivo: a !== "roku",
    movimentoParticula: a === "roku" ? "reto" : "completo",
    barraRica: a !== "roku",
  };
}
