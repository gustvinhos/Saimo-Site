// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Transforma o tema.json no "tema resolvido" de um aparelho e de uma tela:
// heranças aplicadas, cores resolvidas, valores cortados nos limites e o que o
// aparelho não aceita trocado pela alternativa da seção 2.2 do guia.
//
// Ordem (seção 15 do guia), da mais fraca para a mais forte:
//   base → blocos gerais → aparelhos[grupos] → telas[tela] → aparelhos[grupos].telas[tela]

import { type Cor, resolverCor } from "./cor.ts";
import { type Base, type Contexto, type ModoVidro, PADRAO, PALETAS, capacidades, grupos } from "./padrao.ts";
import { PROTEGIDOS, TEXTOS } from "./contrato.gerado.ts";
import { resolverFileiras } from "./fileiras.ts";
import { resolverAoVivo } from "./aovivo.ts";
import { resolverDisposicao, resolverMedida } from "./layout.ts";

type Obj = Record<string, unknown>;
const ehObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Mistura profunda: objetos se juntam, listas e valores simples substituem. */
export function misturar(a: unknown, b: unknown): unknown {
  if (b === undefined) return a;
  if (ehObj(a) && ehObj(b)) {
    const s: Obj = { ...a };
    for (const [k, v] of Object.entries(b)) s[k] = misturar(a[k], v);
    return s;
  }
  return b;
}

const corta = (v: unknown, min: number, max: number, padrao: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : padrao;

function faixa(v: unknown, min: number, max: number, padrao: [number, number]): [number, number] {
  if (typeof v === "number") { const x = corta(v, min, max, padrao[0]); return [x, x]; }
  if (Array.isArray(v) && v.length === 2) {
    const a = corta(v[0], min, max, padrao[0]), b = corta(v[1], min, max, padrao[1]);
    return [Math.min(a, b), Math.max(a, b)];
  }
  return padrao;
}

export function ehProtegido(chave: string): boolean {
  return TEXTOS[chave]?.[2] === 1 || PROTEGIDOS.some((p) => chave === p || chave.startsWith(p));
}

/** Efeitos de fundo que piscam: frequência aproximada em Hz (seção 18 do guia: máx. 3). */
export function frequenciaPisca(e: Obj): number {
  const vel = corta(e.velocidade, 0.1, 3, 1);
  if (e.efeito === "estrelas" || e.efeito === "vagalumes") return 0.4 + 1.2 * corta(e.piscar, 0, 1, 0.5) * vel;
  if (e.efeito === "fogosArtificio") {
    const iv = faixa(e.intervalo, 0, 60, [1, 3]);
    return iv[0] > 0 ? 1 / iv[0] : 99;
  }
  if (e.efeito === "gradienteVivo") return 1 / corta(e.ciclo, 0.01, 600, 8);
  return 0;
}

export interface EfeitoFundo {
  efeito: string; quantidade: number; velocidade: number; tamanho: [number, number]; opacidade: [number, number];
  cor: Cor | null; cores: string[]; camada: "atras" | "frente"; brilho: number; imagem?: string;
  extra: Obj;
}
export interface EfeitoBotao {
  botoes: string[]; gatilho: "clique" | "foco" | "segurar"; efeito: string; intensidade: number; quantidade: number;
  duracao: number; alcance: "botao" | "tela"; cor: Cor | null; cores: string[]; imagem?: string; extra: Obj;
}
export interface Acumulo {
  efeito: string; em: string[]; cor: Cor | null; alturaMax: number; tempo: number; pousar: number;
  cairAo: string[]; brilho: number; imagem?: string;
}
export interface MaterialResolvido {
  tipo: "liso" | "vidroLiquido" | "fosco" | "metal" | "transparente";
  /** Como o aparelho desenha o vidro: nativo Apple, desfoque real ou simulado. */
  modo: ModoVidro | "nenhum";
  desfoque: number; tom: string; saturacao: number; refracao: number; brilhoBorda: number;
  reflexo: string; granulado: number;
}

/** Botões do player (seção 13.4 do guia). null nos campos = o app mantém o que já usa. */
export interface BotoesResolvidos {
  cor: Cor | null; imagem?: string; icone: string | null; cantos: number | null; tamanho: number; espaco: number | null;
  borda: { largura: number; cor: string }; brilho: { cor: string; raio: number; intensidade: number };
  rotulo: "padrao" | "nunca"; alinhar: "padrao" | "inicio" | "centro" | "fim";
  foco: { cor: Cor; icone: string; borda: { largura: number; cor: string } };
  /** Tocar/pausar: herda o resto dos botões. */
  principal: { cor: Cor | null; imagem?: string; icone: string | null; tamanho: number; borda: { largura: number; cor: string } };
}

export type LugarDoPular = "padrao" | "baixo-esquerda" | "baixo-centro" | "baixo-direita" | "cima-esquerda" | "cima-centro" | "cima-direita";
/** "Pular abertura/recapitulação/prévia" (seção 13.5): um botão como os do player, com lugar e movimento próprios. */
export interface PularResolvido extends BotoesResolvidos {
  mostrarIcone: boolean; lugar: LugarDoPular; margemLateral: number | null; margemVertical: number | null;
  animacao: "nenhuma" | "pulsar" | "respirar";
}

export interface BarraResolvida {
  /** O tema mexeu nesta barra? false = o app mantém a barra de sempre. */
  personalizada: boolean;
  altura: number; alturaFoco: number; cantos: number;
  trilho: Cor; trilhoImagem?: string; carregado: Cor; preenchimento: Cor; preenchimentoImagem?: string;
  imagemModo: "esticar" | "repetir";
  borda: { largura: number; cor: string };
  brilho: { cor: string; raio: number; intensidade: number };
  animacao: "nenhuma" | "listras" | "brilhoCorrendo" | "pulso";
  marcador: {
    formato: "nenhum" | "circulo" | "quadrado" | "losango" | "estrela" | "coracao" | "imagem"; imagem?: string; tamanho: number;
    cor: string; borda: { largura: number; cor: string }; brilho: { cor: string; raio: number; intensidade: number };
    girar: number; soAoFocar: boolean;
  };
  tempo: { posicao: "abaixo" | "acima" | "lados" | "escondido"; cor: string; tamanho: number; formato: "relogio" | "restante" | "porcentagem"; fonte: string };
  espaco: { margemLateral: number; margemInferior: number; distanciaTempo: number };
  painel: { cor: Cor | null; imagem?: string; material: string | null; cantos: number; preenchimento: number };
  ponta: { efeito: "nenhum" | "faiscas" | "neve" | "estrelas" | "coracoes" | "imagem"; cor: string; cores: string[]; quantidade: number; imagem?: string };
  acompanhantes: { imagem: string; tamanho: number; ancora: "marcador" | "inicio" | "fim" | "centro"; deslocamentoX: number; deslocamentoY: number; girar: number; balancar: boolean }[];
  selo: { forma: "pilula" | "ponto" | "nenhum"; cor: string; pulsar: boolean };
  /** Botões do player; null = o tema não mexeu neles. */
  botoes: BotoesResolvidos | null;
  /** Pular abertura; sem `pular` no tema, veste o mesmo de `botoes`. null = o do app. */
  pular: PularResolvido | null;
}

/** Enfeite preso na moldura das fotos redondas do elenco (seção 12.7). Medidas em fração do lado da foto. */
export interface EnfeiteResolvido {
  imagem?: string; tamanho: number; deslocamentoX: number; deslocamentoY: number; girar: number;
  borda: { largura: number; cor: string };
}

export interface TemaResolvido {
  id: string; nome: string; versao: string; base: Base; app: string; tela: string;
  cores: Record<string, Cor>;
  tipografia: { fontes: Record<string, string>; escala: number; estilos: Record<string, Obj> };
  textos: Record<string, string | { um: string; outros: string }>;
  icones: { estilo: string; mapa: Record<string, unknown> };
  fundo: Obj;
  marca: Obj;
  layout: Obj;
  materiais: Record<string, MaterialResolvido>;
  efeitosFundo: EfeitoFundo[];
  efeitosBotao: EfeitoBotao[];
  /** Neve (etc.) acumulada em cima dos itens (seção 12.6); null = sem acúmulo nesta tela. */
  acumulo: Acumulo | null;
  enfeites: { elenco: EnfeiteResolvido | null };
  foco: Obj;
  /** Barras de progresso do player: TV ao vivo e filmes/séries (seção 13.3 do guia). */
  barras: { aoVivo: BarraResolvida; filmes: BarraResolvida };
  animacoes: Obj;
  sons: Obj;
  controleRemoto: Obj;
  /** Avisos de compatibilidade deste aparelho (para a prévia). */
  compat: string[];
}

const ALVOS_MATERIAL = ["menu", "barraSuperior", "barraInferior", "cartoes", "listas", "botoes", "janelas",
  "controlesPlayer", "painelDetalhes", "guia", "teclado", "chips", "selos", "notificacoes", "controleRemoto"];
const TIPOS_MATERIAL = ["liso", "vidroLiquido", "fosco", "metal", "transparente"];
const EFEITOS_PLAYER = ["onda", "brilho", "pulso"];

function resolverMaterial(nome: string, defs: Obj, modoVidro: ModoVidro, paleta: Obj, compat: Set<string>): MaterialResolvido {
  const def = ehObj(defs[nome]) ? (defs[nome] as Obj) : {};
  let tipo = (typeof def.tipo === "string" && TIPOS_MATERIAL.includes(def.tipo) ? def.tipo :
    TIPOS_MATERIAL.includes(nome) ? nome : "liso") as MaterialResolvido["tipo"];
  // Variação sem `tipo` de um material embutido ("vidroLiquido" redefinido) herda o tipo.
  if (!def.tipo && ehObj(defs[nome]) && TIPOS_MATERIAL.includes(nome)) tipo = nome as MaterialResolvido["tipo"];
  const vidro = tipo === "vidroLiquido" || tipo === "fosco";
  const tom = resolverCor(def.tom ?? "#FFFFFF14", paleta);
  let modo: MaterialResolvido["modo"] = vidro ? modoVidro : "nenhum";
  if (vidro && modoVidro === "apple" && tipo === "fosco") modo = "real";
  if (vidro && modo === "simulado") compat.add("vidro-simulado");
  return {
    tipo, modo,
    desfoque: corta(def.desfoque, 0, 40, 24),
    tom: typeof tom === "string" ? tom : "#FFFFFF14",
    saturacao: corta(def.saturacao, 1, 2, 1.3),
    refracao: tipo === "vidroLiquido" ? corta(def.refracao, 0, 1, 0.5) : 0,
    brilhoBorda: corta(def.brilhoBorda, 0, 1, tipo === "vidroLiquido" ? 0.5 : 0.2),
    reflexo: ["nenhum", "suave", "forte"].includes(def.reflexo as string) ? (def.reflexo as string) : "suave",
    granulado: corta(def.granulado, 0, 0.1, modo === "simulado" ? 0.03 : 0),
  };
}


const FORMATOS_MARCADOR = ["nenhum", "circulo", "quadrado", "losango", "estrela", "coracao", "imagem"];
const EFEITOS_PONTA = ["nenhum", "faiscas", "neve", "estrelas", "coracoes", "imagem"];

/** Cor que precisa ser lisa (texto, borda, halo): gradiente vira a primeira parada. */
function lisa(v: Cor, padrao: string): string {
  if (typeof v === "string") return v;
  return v.gradiente[0] ?? padrao;
}

function resolverBotoes(def: Obj, rica: boolean, cor: (v: unknown, padrao: string) => Cor): BotoesResolvidos {
  const obj = (v: unknown): Obj => (ehObj(v) ? v : {});
  const contorno = (v: unknown, largura = 0, padrao = "#FFFFFF55") => {
    const b = obj(v);
    return { largura: corta(b.largura, 0, 4, largura), cor: lisa(cor(b.cor, padrao), "#FFFFFF") };
  };
  const solida = (v: unknown): string | null => (v === undefined ? null : lisa(cor(v, "#FFFFFF"), "#FFFFFF"));
  const br = obj(def.brilho), fo = obj(def.foco), pr = obj(def.principal);
  const imagem = typeof def.imagem === "string" ? def.imagem : undefined;
  // Com cor própria no principal, a imagem dos outros botões não passa por cima dela.
  const imagemPrincipal = typeof pr.imagem === "string" ? pr.imagem : pr.cor === undefined ? imagem : undefined;
  const c = def.cantos;
  return {
    cor: def.cor !== undefined ? cor(def.cor, "#FFFFFF26") : null,
    ...(imagem ? { imagem } : {}),
    icone: solida(def.icone),
    cantos: c === undefined ? null : c === "reto" ? 0 : typeof c === "number" ? corta(c, 0, 40, 0) : 99,
    tamanho: corta(def.tamanho, 0.7, 1.6, 1),
    espaco: def.espaco === undefined ? null : corta(def.espaco, 0, 40, 12),
    borda: contorno(def.borda),
    brilho: rica
      ? { cor: lisa(cor(br.cor, "@primaria"), "#FFFFFF"), raio: corta(br.raio, 0, 30, 0), intensidade: corta(br.intensidade, 0, 1, 0) }
      : { cor: "#FFFFFFFF", raio: 0, intensidade: 0 },
    rotulo: def.rotulo === "nunca" ? "nunca" : "padrao",
    alinhar: ["inicio", "centro", "fim"].includes(def.alinhar as string) ? def.alinhar as "inicio" : "padrao",
    foco: { cor: cor(fo.cor, "@primaria"), icone: lisa(cor(fo.icone, "@primariaTexto"), "#000000"), borda: contorno(fo.borda, 0, "#FFFFFF") },
    principal: {
      cor: pr.cor !== undefined ? cor(pr.cor, "@primaria") : def.cor !== undefined ? cor(def.cor, "#FFFFFF26") : null,
      ...(imagemPrincipal ? { imagem: imagemPrincipal } : {}),
      icone: solida(pr.icone) ?? solida(def.icone),
      tamanho: corta(pr.tamanho, 0.7, 2, corta(def.tamanho, 0.7, 1.6, 1)),
      borda: pr.borda !== undefined ? contorno(pr.borda) : contorno(def.borda),
    },
  };
}

const LUGARES_DO_PULAR = ["baixo-esquerda", "baixo-centro", "baixo-direita", "cima-esquerda", "cima-centro", "cima-direita"];

function resolverPular(def: Obj, rica: boolean, movimento: boolean, cor: (v: unknown, padrao: string) => Cor): PularResolvido | null {
  const dele = ehObj(def.pular) ? def.pular : null;
  const dos = ehObj(def.botoes) ? def.botoes : null;
  if (!dele && !dos) return null;
  // Herda a aparência dos botões; tamanho e lugar são só dele. Com cor própria, a imagem dos botões não passa por cima.
  const veste: Obj = {};
  for (const k of ["cor", "imagem", "icone", "cantos", "borda", "brilho", "foco"]) {
    if (dele?.[k] !== undefined) veste[k] = dele[k];
    else if (dos?.[k] !== undefined && !(k === "imagem" && dele?.cor !== undefined)) veste[k] = dos[k];
  }
  if (dele?.tamanho !== undefined) veste.tamanho = dele.tamanho;
  const p = dele ?? {};
  return {
    ...resolverBotoes(veste, rica, cor),
    mostrarIcone: p.mostrarIcone !== false,
    lugar: LUGARES_DO_PULAR.includes(p.lugar as string) ? p.lugar as LugarDoPular : "padrao",
    margemLateral: p.margemLateral === undefined ? null : corta(p.margemLateral, 0, 200, 48),
    margemVertical: p.margemVertical === undefined ? null : corta(p.margemVertical, 0, 300, 48),
    animacao: movimento && ["pulsar", "respirar"].includes(p.animacao as string) ? p.animacao as "pulsar" : "nenhuma",
  };
}

function resolverBarra(
  def: Obj, cap: { barraRica: boolean }, ctx: Contexto, cor: (v: unknown, padrao: string) => Cor,
  materiais: Record<string, MaterialResolvido>, ehAoVivo: boolean, compat: Set<string>, personalizada: boolean,
): BarraResolvida {
  const altura = corta(def.altura, 2, 40, 6);
  const rica = cap.barraRica;
  const movimento = rica && !ctx.reduzirMovimento;
  const c = def.cantos;
  // "redondo" = 99: quem desenha corta na metade da altura (pílula), também com a barra em foco.
  const cantos = c === "reto" ? 0 : typeof c === "number" ? corta(c, 0, 24, 0) : 99;
  const brilho = ehObj(def.brilho) ? def.brilho : {};
  const borda = ehObj(def.borda) ? def.borda : {};
  const mar = ehObj(def.marcador) ? def.marcador : {};
  const marBorda = ehObj(mar.borda) ? mar.borda : {};
  const marBrilho = ehObj(mar.brilho) ? mar.brilho : {};
  const tem = ehObj(def.tempo) ? def.tempo : {};
  const esp = ehObj(def.espaco) ? def.espaco : {};
  const pai = ehObj(def.painel) ? def.painel : {};
  const pon = ehObj(def.ponta) ? def.ponta : {};
  const sel = ehObj(def.selo) ? def.selo : {};
  const formato = FORMATOS_MARCADOR.includes(mar.formato as string) ? mar.formato as BarraResolvida["marcador"]["formato"] : "circulo";
  const imagemMarcador = typeof mar.imagem === "string" ? mar.imagem : undefined;
  const efeitoPonta = EFEITOS_PONTA.includes(pon.efeito as string) ? pon.efeito as BarraResolvida["ponta"]["efeito"] : "nenhum";
  const material = typeof pai.material === "string" && materiais[pai.material] ? pai.material : null;
  const acomp = (Array.isArray(def.acompanhantes) ? def.acompanhantes : []).filter(ehObj)
    .filter((a) => typeof a.imagem === "string").slice(0, rica ? 4 : 1).map((a) => ({
      imagem: a.imagem as string,
      tamanho: corta(a.tamanho, 8, 96, 32),
      ancora: ["marcador", "inicio", "fim", "centro"].includes(a.ancora as string) ? a.ancora as "marcador" : "marcador",
      deslocamentoX: corta(a.deslocamentoX, -60, 60, 0),
      deslocamentoY: corta(a.deslocamentoY, -60, 60, 0),
      girar: corta(a.girar, -360, 360, 0),
      balancar: movimento && a.balancar === true,
    }));
  if (!rica && ((ehObj(def.brilho) && corta(brilho.intensidade, 0, 1, 0) > 0) || (def.animacao && def.animacao !== "nenhuma")
    || efeitoPonta !== "nenhum" || (Array.isArray(def.acompanhantes) && def.acompanhantes.length > 1))) compat.add("barra-simples");
  return {
    personalizada,
    altura,
    alturaFoco: corta(def.alturaFoco, 2, 48, Math.min(48, Math.round(altura * 1.5))),
    cantos,
    trilho: cor(def.trilho, "@progressoFundo"),
    ...(typeof def.trilhoImagem === "string" ? { trilhoImagem: def.trilhoImagem } : {}),
    carregado: cor(def.carregado, "#FFFFFF33"),
    preenchimento: cor(def.preenchimento, "@progresso"),
    ...(typeof def.preenchimentoImagem === "string" ? { preenchimentoImagem: def.preenchimentoImagem } : {}),
    imagemModo: def.imagemModo === "repetir" ? "repetir" : "esticar",
    borda: { largura: corta(borda.largura, 0, 4, 0), cor: lisa(cor(borda.cor, "#FFFFFF55"), "#FFFFFF55") },
    brilho: rica
      ? { cor: lisa(cor(brilho.cor, "@primaria"), "#FFFFFF"), raio: corta(brilho.raio, 0, 30, 0), intensidade: corta(brilho.intensidade, 0, 1, 0) }
      : { cor: "#FFFFFFFF", raio: 0, intensidade: 0 },
    animacao: movimento && ["listras", "brilhoCorrendo", "pulso"].includes(def.animacao as string) ? def.animacao as "listras" : "nenhuma",
    marcador: {
      formato: formato === "imagem" && !imagemMarcador ? "circulo" : formato,
      ...(imagemMarcador ? { imagem: imagemMarcador } : {}),
      tamanho: corta(mar.tamanho, 0, 64, 14),
      cor: lisa(cor(mar.cor, "#FFFFFF"), "#FFFFFF"),
      borda: { largura: corta(marBorda.largura, 0, 4, 0), cor: lisa(cor(marBorda.cor, "#FFFFFF"), "#FFFFFF") },
      brilho: rica
        ? { cor: lisa(cor(marBrilho.cor, "@primaria"), "#FFFFFF"), raio: corta(marBrilho.raio, 0, 30, 0), intensidade: corta(marBrilho.intensidade, 0, 1, 0) }
        : { cor: "#FFFFFFFF", raio: 0, intensidade: 0 },
      girar: movimento ? corta(mar.girar, 0, 360, 0) : 0,
      soAoFocar: mar.soAoFocar === true,
    },
    tempo: {
      posicao: ["abaixo", "acima", "lados", "escondido"].includes(tem.posicao as string) ? tem.posicao as "abaixo" : "abaixo",
      cor: lisa(cor(tem.cor, "@textoSecundario"), "#FFFFFF"),
      tamanho: corta(tem.tamanho, 9, 28, 12),
      formato: ["relogio", "restante", "porcentagem"].includes(tem.formato as string) ? tem.formato as "relogio" : "relogio",
      fonte: ["titulo", "texto", "destaque"].includes(tem.fonte as string) ? tem.fonte as string : "texto",
    },
    espaco: {
      margemLateral: corta(esp.margemLateral, 0, 120, 0),
      margemInferior: corta(esp.margemInferior, 0, 120, 0),
      distanciaTempo: corta(esp.distanciaTempo, 0, 24, 4),
    },
    painel: {
      cor: pai.cor !== undefined ? cor(pai.cor, "#00000000") : null,
      ...(typeof pai.imagem === "string" ? { imagem: pai.imagem } : {}),
      material,
      cantos: corta(pai.cantos, 0, 40, 0),
      preenchimento: corta(pai.preenchimento, 0, 40, 0),
    },
    ponta: {
      efeito: rica ? efeitoPonta : "nenhum",
      cor: lisa(cor(pon.cor, "@primaria"), "#FFFFFF"),
      cores: Array.isArray(pon.cores) ? pon.cores.slice(0, 4).map((x) => lisa(cor(x, "#FFFFFF"), "#FFFFFF")) : [],
      quantidade: corta(pon.quantidade, 0, 24, 8),
      ...(typeof pon.imagem === "string" ? { imagem: pon.imagem } : {}),
    },
    acompanhantes: acomp,
    selo: {
      forma: ehAoVivo && ["pilula", "ponto", "nenhum"].includes(sel.forma as string) ? sel.forma as "pilula" : "pilula",
      cor: lisa(cor(sel.cor, "#E53935"), "#E53935"),
      pulsar: movimento && sel.pulsar === true,
    },
    botoes: ehObj(def.botoes) ? resolverBotoes(def.botoes, rica, cor) : null,
    pular: resolverPular(def, rica, movimento, cor),
  };
}

function telasDoEfeito(t: unknown): string[] | "todas" {
  if (t === "todas") return "todas";
  return Array.isArray(t) ? t.filter((x) => typeof x === "string") : ["inicio"];
}

function naEpoca(e: Obj, hoje?: string): boolean {
  if (!hoje || typeof e.inicio !== "string" || typeof e.fim !== "string") return true;
  return e.inicio <= e.fim ? hoje >= e.inicio && hoje <= e.fim : hoje >= e.inicio || hoje <= e.fim;
}

export function resolver(temaBruto: unknown, ctx: Contexto): TemaResolvido {
  const tema: Obj = ehObj(temaBruto) ? temaBruto : {};
  const tela = ctx.tela ?? "inicio";
  const gs = grupos(ctx);
  const cap = capacidades(ctx);
  const compat = new Set<string>();

  const blocos = (o: Obj): Obj => {
    const c: Obj = { ...o };
    delete c.telas; delete c.aparelhos;
    return c;
  };
  let m: Obj = blocos(tema);
  const aparelhos = ehObj(tema.aparelhos) ? tema.aparelhos : {};
  for (const g of gs) if (ehObj(aparelhos[g])) m = misturar(m, blocos(aparelhos[g] as Obj)) as Obj;
  const telas = ehObj(tema.telas) ? tema.telas : {};
  if (ehObj(telas[tela])) m = misturar(m, blocos(telas[tela] as Obj)) as Obj;
  for (const g of gs) {
    const ap = aparelhos[g];
    if (ehObj(ap) && ehObj(ap.telas) && ehObj((ap.telas as Obj)[tela])) m = misturar(m, blocos((ap.telas as Obj)[tela] as Obj)) as Obj;
  }

  const base: Base = ctx.altoContraste ? "alto-contraste" :
    (["escuro", "claro", "amoled", "alto-contraste"].includes(m.base as string) ? m.base as Base : "escuro");

  // Cores
  const paletaBruta: Obj = { ...PALETAS[base], ...(ctx.altoContraste ? {} : ehObj(m.cores) ? m.cores : {}) };
  const cores: Record<string, Cor> = {};
  for (const k of Object.keys(paletaBruta)) {
    const c = resolverCor(paletaBruta[k], paletaBruta);
    const solida = ["texto", "textoSecundario", "textoDesativado", "primariaTexto", "foco"].includes(k);
    if (c !== null && !(solida && typeof c !== "string")) cores[k] = c;
    else {
      const p = resolverCor((PALETAS[base] as Obj)[k] ?? "#FF00FF", paletaBruta);
      if (p !== null) cores[k] = p;
    }
  }
  if (!cap.gradienteAoVivo) for (const [k, v] of Object.entries(cores)) {
    if (typeof v !== "string" && v.gradiente.length > 3) cores[k] = { ...v, gradiente: [v.gradiente[0], v.gradiente[v.gradiente.length - 1]] };
  }
  // Referência quebrada (ex.: "@naoExiste") cai no padrão do tema base, nunca derruba.
  const cor = (v: unknown, padrao: string): Cor => resolverCor(v, paletaBruta) ?? resolverCor(padrao, paletaBruta) ??
    resolverCor(padrao, PALETAS[base]) ?? "#FF00FFFF";

  // Tipografia
  const tip = ehObj(m.tipografia) ? m.tipografia : {};
  const estilos: Record<string, Obj> = {};
  const estilosTema = ehObj(tip.estilos) ? tip.estilos : {};
  for (const [k, padrao] of Object.entries(PADRAO.tipografia.estilos)) {
    const e = { ...padrao, ...(ehObj(estilosTema[k]) ? estilosTema[k] as Obj : {}) };
    estilos[k] = {
      fonte: ["titulo", "texto", "destaque"].includes(e.fonte as string) ? e.fonte : padrao.fonte,
      tamanho: corta(e.tamanho, 10, 64, padrao.tamanho as number),
      peso: [300, 400, 500, 600, 700, 800].includes(e.peso as number) ? e.peso : padrao.peso,
      espacamento: corta(e.espacamento, -1, 4, 0),
      maiusculas: ["botao", "titulo", "cartao", "tituloGrande"].includes(k) && e.maiusculas === true,
    };
  }
  const fontes = { ...PADRAO.tipografia.fontes, ...(ehObj(tip.fontes) ? tip.fontes as Record<string, string> : {}) };

  // Textos: idioma do aparelho > idioma do tema; protegidas saem.
  const textos: TemaResolvido["textos"] = {};
  if (ehObj(m.textos)) {
    const idiomaTema = typeof m.idioma === "string" ? m.idioma : "pt-BR";
    const porIdioma = Object.keys(m.textos).every((k) => /^[a-z]{2}(-[A-Z]{2})?$/.test(k));
    let fonte: Obj = m.textos;
    if (porIdioma) {
      const pedido = ctx.idioma ?? idiomaTema;
      fonte = (m.textos[pedido] ?? m.textos[pedido.slice(0, 2)] ?? m.textos[idiomaTema] ?? {}) as Obj;
    }
    for (const [k, v] of Object.entries(fonte)) {
      if (ehProtegido(k)) continue;
      if (typeof v === "string") textos[k] = v.slice(0, 200);
      else if (ehObj(v) && typeof v.um === "string" && typeof v.outros === "string") textos[k] = { um: v.um, outros: v.outros };
    }
  }

  // Ícones
  const ic = ehObj(m.icones) ? { ...m.icones } : {};
  const estiloIcone = ["preenchido", "contorno", "arredondado", "agudo", "duotom"].includes(ic.estilo as string) ? ic.estilo as string : "preenchido";
  delete ic.estilo;
  if (ctx.app === "roku" && !["preenchido", "contorno"].includes(estiloIcone)) compat.add("icones-estilo");

  // Fundo da tela
  const fundos = ehObj(m.fundos) ? m.fundos : {};
  const f = misturar(misturar(PADRAO.fundo, fundos.padrao), fundos[tela]) as Obj;
  const fundo: Obj = {
    cor: cor(f.cor, "@fundo"),
    ajuste: ["cobrir", "conter", "repetir"].includes(f.ajuste as string) ? f.ajuste : "cobrir",
    posicao: ["centro", "topo", "base", "esquerda", "direita"].includes(f.posicao as string) ? f.posicao : "centro",
    desfoque: corta(f.desfoque, 0, 30, 0),
    escurecer: corta(f.escurecer, 0, 0.9, 0),
    movimento: ctx.reduzirMovimento ? "nenhum" : (["nenhum", "paralaxe", "zoomLento"].includes(f.movimento as string) ? f.movimento : "nenhum"),
  };
  if (typeof f.imagem === "string") fundo.imagem = f.imagem;
  if (typeof f.imagemEmPe === "string") fundo.imagemEmPe = f.imagemEmPe;
  if (typeof f.video === "string") {
    const pode = !ctx.reduzirMovimento && tela !== "player" &&
      (cap.videoFundo === "sempre" || (cap.videoFundo === "inicio" && tela === "inicio"));
    if (pode && fundo.imagem) fundo.video = f.video;
    else compat.add("video-fundo");
  }

  // Layout
  const lay = misturar(PADRAO.layout, m.layout) as Obj;
  const forma = lay.formaPadrao as Obj;
  const formaPadrao = {
    cantos: corta(forma.cantos, 0, 32, 12),
    borda: { largura: corta((forma.borda as Obj)?.largura, 0, 4, 0), cor: cor((forma.borda as Obj)?.cor, "@borda") },
    sombra: cap.sombra ? (["nenhuma", "leve", "media", "forte"].includes(forma.sombra as string) ? forma.sombra : "leve") : "nenhuma",
    espacamento: corta(forma.espacamento, 4, 32, 12),
  };
  const secoes: Record<string, Obj> = {};
  const escritas = ehObj(m.layout) && ehObj(m.layout.secoes) ? m.layout.secoes : {};
  for (const [k, v] of Object.entries(lay.secoes as Obj)) {
    if (!ehObj(v)) continue;
    const s: Obj = { ...v };
    s.modo = ["cartoes", "lista", "fileiras", "compacto"].includes(s.modo as string) ? s.modo : "cartoes";
    if (s.formato !== undefined && !["poster", "paisagem", "quadrado", "circulo"].includes(s.formato as string)) delete s.formato;
    const maxColunas = ctx.app === "celular" || ctx.app === "iphone" ? 4 : 10;
    s.medida = resolverMedida(s, escritas[k], cor, { maxColunas, sombra: cap.sombra, gradiente: cap.gradienteAoVivo });
    if (s.colunas !== undefined) s.colunas = Math.round(corta(s.colunas, 1, maxColunas, 4));
    if (s.cantos !== undefined) s.cantos = corta(s.cantos, 0, 32, formaPadrao.cantos);
    secoes[k] = s;
  }
  const menu = { ...(lay.menu as Obj) };
  const tv = gs.includes("tv");
  // `posicao` é do formato antigo e não muda nada na tela; quem manda é `lugar`.
  if (menu.posicao === "inferior" && (tv || gs.includes("computador"))) menu.posicao = "lateral";
  menu.disposicao = resolverDisposicao(menu, cor, { tv, gradiente: cap.gradienteAoVivo });
  menu.ocultar = Array.isArray(menu.ocultar) ? menu.ocultar.filter((s) => s !== "ajustes" && s !== "temas") : [];
  const layout: Obj = { formaPadrao, secoes, menu, fileiras: resolverFileiras(lay.fileiras), aoVivo: resolverAoVivo(lay.aoVivo, cor), densidade: ["compacta", "confortavel", "espacosa"].includes(lay.densidade as string) ? lay.densidade : "confortavel" };

  // Materiais
  const mat = ehObj(m.materiais) ? m.materiais : {};
  const aplicar = ehObj(mat.aplicar) ? mat.aplicar as Record<string, string> : {};
  const materiais: Record<string, MaterialResolvido> = {};
  for (const alvo of ALVOS_MATERIAL) {
    let nome = typeof aplicar[alvo] === "string" ? aplicar[alvo] : typeof aplicar.tudo === "string" ? aplicar.tudo : "liso";
    if (alvo === "controleRemoto" && ehObj(m.controleRemoto) && typeof m.controleRemoto.material === "string") nome = m.controleRemoto.material;
    if (ctx.altoContraste) nome = "liso";
    materiais[alvo] = resolverMaterial(nome, mat, cap.vidro, paletaBruta, compat);
    if (alvo === "controlesPlayer" && materiais[alvo].modo === "real" && (ctx.app === "tvbox" || ctx.app === "fireos" || ctx.app === "celular") &&
        (ctx.memoriaMb ?? 4096) < 3072) {
      materiais[alvo] = { ...materiais[alvo], modo: "simulado", granulado: Math.max(materiais[alvo].granulado, 0.03) };
    }
  }

  // Efeitos de fundo
  const efeitosFundo: EfeitoFundo[] = [];
  if (!ctx.reduzirMovimento && tela !== "player" && Array.isArray(m.efeitosFundo)) {
    let restante = cap.maxParticulas;
    for (const bruto of m.efeitosFundo.slice(0, 3)) {
      if (!ehObj(bruto) || typeof bruto.efeito !== "string") continue;
      const ts = telasDoEfeito(bruto.telas);
      if (ts !== "todas" && !ts.includes(tela)) continue;
      if (!naEpoca(bruto, ctx.hoje) || frequenciaPisca(bruto) > 3) continue;
      let efeito = bruto.efeito;
      if (ctx.app === "roku" && efeito === "matrix") efeito = "chuva";
      // A figura que passa (Papai Noel, avião…) é uma só por vez.
      let qtd = efeito === "passante" ? 1 : Math.round(corta(bruto.quantidade, 1, 120, 40) * cap.fatorParticulas);
      if (efeito !== "passante") qtd = Math.min(qtd, restante); // a figura que passa não conta no limite
      if (qtd <= 0) { compat.add("particulas-reduzidas"); continue; }
      if (efeito !== "passante" && qtd < (bruto.quantidade as number ?? 40)) compat.add("particulas-reduzidas");
      restante -= qtd;
      const extra: Obj = {};
      for (const k of ["vento", "balanco", "angulo", "respingos", "intervalo", "rastro", "piscar", "giro", "amplitude",
        "densidade", "ciclo", "altura", "caracteres", "direcao", "inicio", "fim", "hora", "texto"]) if (bruto[k] !== undefined) extra[k] = bruto[k];
      if (cap.movimentoParticula === "reto") { delete extra.giro; delete extra.vento; delete extra.balanco; }
      efeitosFundo.push({
        efeito, quantidade: qtd,
        velocidade: corta(bruto.velocidade, 0.1, 3, 1),
        tamanho: faixa(bruto.tamanho, 1, 64, [2, 6]),
        opacidade: faixa(bruto.opacidade, 0, 1, [0.5, 1]),
        cor: bruto.cor !== undefined ? resolverCor(bruto.cor, paletaBruta) : null,
        cores: Array.isArray(bruto.cores) ? bruto.cores.map((c) => resolverCor(c, paletaBruta)).filter((c): c is string => typeof c === "string").slice(0, 6) : [],
        camada: bruto.camada === "frente" ? "frente" : "atras",
        brilho: cap.brilhoParticula ? corta(bruto.brilho, 0, 1, 0) : 0,
        ...(typeof bruto.imagem === "string" ? { imagem: bruto.imagem } : {}),
        extra,
      });
    }
  }

  // Efeitos de botão
  const efeitosBotao: EfeitoBotao[] = [];
  if (Array.isArray(m.efeitosBotao)) {
    for (const bruto of m.efeitosBotao.slice(0, 12)) {
      if (!ehObj(bruto) || typeof bruto.efeito !== "string") continue;
      let efeito = bruto.efeito;
      if (!cap.efeitosBotao) { efeito = "pulso"; compat.add("efeitos-botao"); }
      if (ctx.reduzirMovimento) efeito = "brilho";
      if (tela === "player" && !EFEITOS_PLAYER.includes(efeito)) continue;
      const extra: Obj = {};
      for (const k of ["crescer", "altura", "escala", "direcao", "som"]) if (bruto[k] !== undefined) extra[k] = bruto[k];
      efeitosBotao.push({
        botoes: Array.isArray(bruto.botoes) ? bruto.botoes.filter((b) => typeof b === "string") : ["principais"],
        gatilho: bruto.gatilho === "foco" || bruto.gatilho === "segurar" ? bruto.gatilho : "clique",
        efeito,
        intensidade: corta(bruto.intensidade, 0.1, 1, 0.6),
        quantidade: Math.round(corta(bruto.quantidade, 5, 60, 20) * cap.fatorParticulas),
        duracao: ctx.reduzirMovimento ? Math.min(0.4, corta(bruto.duracao, 0.3, 3, 1)) : corta(bruto.duracao, 0.3, 3, 1),
        alcance: bruto.alcance === "tela" ? "tela" : "botao",
        cor: !cap.efeitosBotao ? (cores.primaria ?? null) : bruto.cor !== undefined ? resolverCor(bruto.cor, paletaBruta) : null,
        cores: Array.isArray(bruto.cores) ? bruto.cores.map((c) => resolverCor(c, paletaBruta)).filter((c): c is string => typeof c === "string") : [],
        ...(typeof bruto.imagem === "string" && cap.efeitosBotao ? { imagem: bruto.imagem } : {}),
        extra,
      });
    }
  }

  // Acúmulo
  let acumulo: Acumulo | null = null;
  if (ehObj(m.acumulo)) {
    const a = m.acumulo;
    const ts = a.telas === undefined || a.telas === "todas" ? "todas" : Array.isArray(a.telas) ? a.telas.filter((x) => typeof x === "string") : [];
    // Roku: a neve fica parada em cima das capas e canais (sem cair ao clicar).
    if (ctx.app === "roku") compat.add("acumulo-sem-pousar");
    if (tela !== "player" && (ts === "todas" || ts.includes(tela))) {
      const semPousar = ["vega", "windows", "linux", "roku"].includes(ctx.app) || ((ctx.app === "samsung" || ctx.app === "lg") && (ctx.anoTv ?? 2022) < 2020);
      const pousar = corta(a.pousar, 0, 1, 0.5);
      if (semPousar && pousar > 0) compat.add("acumulo-sem-pousar");
      const em = Array.isArray(a.em) ? a.em.filter((x): x is string => typeof x === "string" && ["cartoes", "botoes", "menu", "linhas"].includes(x)) : ["cartoes", "botoes"];
      const cairAo = Array.isArray(a.cairAo) ? a.cairAo.filter((x): x is string => typeof x === "string" && ["clique", "abrir", "foco"].includes(x)) : ["clique", "abrir"];
      acumulo = {
        efeito: ["neve", "areia", "folhas", "petalas", "confete", "personalizado"].includes(a.efeito as string) ? a.efeito as string : "neve",
        em: em.length ? em : ["cartoes", "botoes"],
        cor: resolverCor(a.cor ?? "#FFFFFF", paletaBruta),
        alturaMax: corta(a.alturaMax, 2, 24, 10),
        tempo: corta(a.tempo, 5, 600, 45),
        pousar: semPousar || ctx.reduzirMovimento ? 0 : pousar,
        cairAo: ctx.reduzirMovimento || ctx.app === "roku" ? [] : cairAo,
        brilho: cap.brilhoParticula ? corta(a.brilho, 0, 1, 0) : 0,
        ...(typeof a.imagem === "string" ? { imagem: a.imagem } : {}),
      };
    }
  }

  // Foco
  const fo = misturar(PADRAO.foco, m.foco) as Obj;
  const borda = fo.borda as Obj, brilho = fo.brilho as Obj;
  const foco: Obj = {
    escala: corta(fo.escala, 1, 1.2, 1.06),
    borda: { largura: corta(borda?.largura, 0, 6, 2), cor: cor(borda?.cor, "@foco"), animada: cap.focoAnimado && borda?.animada === "girar" ? "girar" : "nao" },
    brilho: cap.focoAnimado ? { cor: cor(brilho?.cor, "@primaria"), raio: corta(brilho?.raio, 0, 40, 0), intensidade: corta(brilho?.intensidade, 0, 1, 0) }
      : { cor: cor("@primaria", "@primaria"), raio: 0, intensidade: 0 },
    animacao: cap.focoAnimado && !ctx.reduzirMovimento && ["pulsar", "respirar", "brilhoCorrendo"].includes(fo.animacao as string) ? fo.animacao : "nenhuma",
    fundo: fo.fundo !== undefined ? cor(fo.fundo, "@selecao") : null,
    elevar: fo.elevar !== false && cap.sombra,
  };
  if (!cap.focoAnimado && ehObj(m.foco) && (m.foco.animacao || ehObj(m.foco.brilho))) compat.add("foco-simples");

  // Enfeites: o que o tema prende nas fotos do elenco.
  const en = ehObj(m.enfeites) && ehObj(m.enfeites.elenco) ? m.enfeites.elenco : null;
  const enBorda = en && ehObj(en.borda) ? en.borda : {};
  const enfeites = {
    elenco: en ? {
      ...(typeof en.imagem === "string" ? { imagem: en.imagem } : {}),
      tamanho: corta(en.tamanho, 0.2, 1.5, 0.7), deslocamentoX: corta(en.deslocamentoX, -1, 1, 0), deslocamentoY: corta(en.deslocamentoY, -1, 1, 0),
      girar: corta(en.girar, -180, 180, 0),
      borda: { largura: corta(enBorda.largura, 0, 6, 0), cor: lisa(cor(enBorda.cor, "@primaria"), "#FFFFFF") },
    } : null,
  };

  // Barras de progresso (ao vivo x filmes e séries)
  const bruto = ehObj(m.barras) ? m.barras : {};
  const basePadrao = misturar(PADRAO.barras.padrao, bruto.padrao) as Obj;
  const variante = (nome: "aoVivo" | "filmes"): BarraResolvida => resolverBarra(
    misturar(misturar(basePadrao, (PADRAO.barras as Obj)[nome]), bruto[nome]) as Obj, cap, ctx, cor, materiais, nome === "aoVivo", compat,
    ehObj(bruto.padrao) || ehObj(bruto[nome]));
  const barras = { aoVivo: variante("aoVivo"), filmes: variante("filmes") };

  // Animações
  const an = misturar(PADRAO.animacoes, m.animacoes) as Obj;
  let transicao = ["nenhuma", "esmaecer", "deslizar", "zoom", "vidro"].includes(an.transicaoTela as string) ? an.transicaoTela as string : "esmaecer";
  if ((!cap.transicoes || ctx.reduzirMovimento) && transicao !== "nenhuma") {
    if (transicao !== "esmaecer") compat.add("transicoes");
    transicao = "esmaecer";
  }
  const animacoes: Obj = {
    velocidade: corta(an.velocidade, 0, 2, 1),
    transicaoTela: transicao,
    entradaCartoes: ctx.reduzirMovimento ? "nenhuma" : (["nenhuma", "esmaecer", "cascata", "subir"].includes(an.entradaCartoes as string) ? an.entradaCartoes : "nenhuma"),
    curva: ["linear", "suave", "mola"].includes(an.curva as string) ? an.curva : "suave",
  };

  const sons = misturar(PADRAO.sons, m.sons) as Obj;
  sons.volume = corta(sons.volume, 0, 1, 0.5);

  const cr = misturar(PADRAO.controleRemoto, m.controleRemoto) as Obj;
  const controleRemoto: Obj = {
    estilo: ["redondo", "quadrado", "minimal"].includes(cr.estilo as string) ? cr.estilo : "redondo",
    tamanhoBotoes: ["pequeno", "medio", "grande"].includes(cr.tamanhoBotoes as string) ? cr.tamanhoBotoes : "medio",
    direcional: ["anel", "cruz", "touchpad"].includes(cr.direcional as string) ? cr.direcional : "anel",
    vibrar: cr.vibrar !== false,
    mostrarTeclado: cr.mostrarTeclado !== false,
  };

  const marca: Obj = {};
  if (ehObj(m.marca)) {
    if (ehObj(m.marca.abertura)) {
      const ab = m.marca.abertura;
      marca.abertura = {
        ...(typeof ab.imagem === "string" ? { imagem: ab.imagem } : {}),
        fundo: cor(ab.fundo, "@fundo"),
        duracao: corta(ab.duracao, 0.5, 2, 1),
      };
    }
  }

  return {
    id: String(tema.id ?? ""), nome: String(tema.nome ?? ""), versao: String(tema.versao ?? ""),
    base, app: ctx.app, tela,
    cores,
    tipografia: { fontes, escala: corta(tip.escala, 0.85, 1.3, 1), estilos },
    textos,
    icones: { estilo: estiloIcone, mapa: ic },
    fundo, marca, layout, materiais, efeitosFundo, efeitosBotao, acumulo, enfeites, foco, barras, animacoes, sons, controleRemoto,
    compat: [...compat].sort(),
  };
}
