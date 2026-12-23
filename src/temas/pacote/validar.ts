// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Validador do `.saimo` (seções 3, 5.3, 6, 13.1, 17.4, 18 e 25 do guia).
// O mesmo código roda no site (/temas/validar), na galeria (envio) e nos apps.

import { ESQUEMA, ICONES, TEXTOS } from "./contrato.gerado.ts";
import { compor, corMedia, piorContraste, type Cor } from "./cor.ts";
import { validarEsquema } from "./esquema.ts";
import { ACENTOS, dimensoes, faltandoNaFonte, tipoReal } from "./midia.ts";
import { type AppId, type Contexto } from "./padrao.ts";
import { ehProtegido, frequenciaPisca, resolver } from "./resolver.ts";
import type { AoVivoEmPaineis } from "./aovivo.ts";
import type { Disposicao } from "./layout.ts";
import { ErroZip, LIMITES_ZIP, lerZip } from "./zip.ts";

export interface Problema { codigo: string; msg: string; onde?: string }
export interface Resultado {
  ok: boolean;
  erros: Problema[];
  avisos: Problema[];
  tema?: Record<string, unknown>;
  arquivos?: Map<string, Uint8Array>;
}
export interface OpcoesValidacao {
  /** Versão do app que vai usar o tema (confere `appMinimo`). */
  appVersao?: string;
  /** Envio para a galeria: prévia obrigatória. */
  galeria?: boolean;
}

const PASTAS: Record<string, string[]> = {
  imagens: ["jpg", "png", "webp"], previa: ["jpg", "png", "webp"], icones: ["png"], particulas: ["png"],
  fontes: ["ttf", "otf"], sons: ["ogg", "m4a"], videos: ["mp4"],
};
const LIMITE_BYTES: Record<string, number> = {
  imagens: 600 * 1024, previa: 600 * 1024, icones: 24 * 1024, particulas: 16 * 1024,
  fontes: 1024 * 1024, sons: 60 * 1024, videos: 4 * 1024 * 1024,
};
export const TELAS = ["perfis", "inicio", "aoVivo", "guia", "filmes", "series", "radios", "eventos", "busca", "detalhes",
  "episodios", "favoritos", "kids", "ajustes", "temas", "conta", "player", "abertura", "connect", "controleRemoto"];
const APP_DO_GRUPO: Record<string, AppId> = {
  tv: "tvbox", celular: "celular", tablet: "ipad", computador: "windows", android: "tvbox", apple: "iphone", web: "site",
  fraco: "tvbox", tvbox: "tvbox", fireos: "fireos", vega: "vega", iphone: "iphone", mac: "mac", windows: "windows",
  linux: "linux", roku: "roku", samsung: "samsung", lg: "lg", site: "site",
};

const vs = (v: string) => v.split(".").map(Number);
function versaoMenor(a: string, b: string): boolean {
  const [x, y] = [vs(a), vs(b)];
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0);
  return false;
}
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

function arquivosCitados(v: unknown, saida = new Set<string>()): Set<string> {
  if (typeof v === "string" && /^(imagens|icones|particulas|fontes|sons|videos|previa)\//.test(v)) saida.add(v);
  else if (Array.isArray(v)) v.forEach((x) => arquivosCitados(x, saida));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => arquivosCitados(x, saida));
  return saida;
}

function linhaDoErro(texto: string, e: unknown): string {
  const m = /position (\d+)/.exec(String(e));
  if (!m) return "";
  return ` (linha ${texto.slice(0, Number(m[1])).split("\n").length})`;
}

function marcadores(s: string): string[] { return [...new Set(s.match(/\{[a-z0-9]+\}/gi) ?? [])].sort(); }

/** Valida a partir dos bytes do arquivo `.saimo`. */
export async function validarSaimo(bytes: Uint8Array, op: OpcoesValidacao = {}): Promise<Resultado> {
  let arquivos: Map<string, Uint8Array>;
  try {
    arquivos = await lerZip(bytes, LIMITES_ZIP);
  } catch (e) {
    const codigo = e instanceof ErroZip ? e.codigo : "ZIP_INVALIDO";
    return { ok: false, erros: [{ codigo, msg: (e as Error).message }], avisos: [] };
  }
  return validarArquivos(arquivos, op);
}

/** Valida a partir dos arquivos já soltos (pasta, montador do site, testes). */
export function validarArquivos(arquivos: Map<string, Uint8Array>, op: OpcoesValidacao = {}): Resultado {
  const erros: Problema[] = [];
  const avisos: Problema[] = [];
  const erro = (codigo: string, msg: string, onde?: string) => erros.push({ codigo, msg, ...(onde ? { onde } : {}) });
  const aviso = (codigo: string, msg: string, onde?: string) => avisos.push({ codigo, msg, ...(onde ? { onde } : {}) });

  const bruto = arquivos.get("tema.json");
  if (!bruto) {
    const dentro = [...arquivos.keys()].find((k) => /^[^/]+\/tema\.json$/.test(k));
    if (dentro) erro("ZIP_PASTA", `Não achei o tema.json na raiz: ele está em "${dentro}". Zipe o conteúdo da pasta, não a pasta`);
    else erro("SEM_TEMA_JSON", "Não achei o tema.json");
    return { ok: false, erros, avisos, arquivos };
  }
  if (bruto.length > 256 * 1024) erro("TAMANHO", `tema.json com ${kb(bruto.length)}; o máximo é 256 KB`, "tema.json");
  const texto = new TextDecoder("utf-8").decode(bruto).replace(/^\uFEFF/, "");
  let tema: Record<string, unknown>;
  try {
    tema = JSON.parse(texto);
  } catch (e) {
    erro("JSON_INVALIDO", `tema.json com erro${linhaDoErro(texto, e)}: confira vírgulas e aspas`, "tema.json");
    return { ok: false, erros, avisos, arquivos };
  }
  if (!tema || typeof tema !== "object" || Array.isArray(tema)) {
    erro("JSON_INVALIDO", "tema.json precisa ser um objeto { … }", "tema.json");
    return { ok: false, erros, avisos, arquivos };
  }
  if (typeof tema.formato === "number" && tema.formato > 1) {
    erro("FORMATO_NOVO", `Tema no formato ${tema.formato}: atualize o Saimo para usar`);
    return { ok: false, erros, avisos, tema, arquivos };
  }
  for (const f of validarEsquema(tema, ESQUEMA)) erro("ESQUEMA", `${f.caminho}: ${f.msg}`, f.caminho);
  if (op.appVersao && typeof tema.appMinimo === "string" && versaoMenor(op.appVersao, tema.appMinimo)) {
    erro("APP_ANTIGO", `Tema pede o Saimo ${tema.appMinimo}`);
  }

  // Arquivos
  const citados = arquivosCitados(tema);
  let fontes = 0, fundos = 0;
  for (const [nome, dados] of arquivos) {
    if (nome === "tema.json") continue;
    const partes = nome.split("/");
    const ext = (nome.split(".").pop() ?? "").toLowerCase();
    if (partes.length !== 2 || !PASTAS[partes[0]]) {
      if (/\.(js|mjs|html?|svg|exe|apk|dll|so|sh|bat|jar|dex|zip|wasm)$/i.test(nome)) erro("ARQUIVO_PROIBIDO", `Arquivo proibido: ${nome}`, nome);
      else erro("ARQUIVO_PASTA", `Arquivo fora das pastas aceitas: ${nome}`, nome);
      continue;
    }
    const [pasta, arq] = partes;
    if (!PASTAS[pasta].includes(ext)) { erro("ARQUIVO_PROIBIDO", `Arquivo proibido: ${nome} (em ${pasta}/ só ${PASTAS[pasta].join(", ")})`, nome); continue; }
    if (!/^[a-z0-9_-]{1,40}(@2x)?\.[a-z0-9]+$/.test(arq)) erro("ARQUIVO_NOME", `Nome inválido: ${nome} (só minúsculas sem acento, números, - e _)`, nome);
    if (!citados.has(nome) && pasta !== "previa" && !(arq.includes("@2x") && citados.has(nome.replace("@2x", ""))) && !(ext === "m4a" && citados.has(nome.replace(/\.m4a$/, ".ogg")))) {
      aviso("ARQUIVO_SOBRANDO", `Arquivo não usado no tema.json: ${nome}`, nome);
    }
    const real = tipoReal(dados);
    const extReal = ext === "jpeg" ? "jpg" : ext;
    if (real !== extReal && !(extReal === "otf" && real === "ttf") && !(extReal === "ttf" && real === "otf") &&
        !(extReal === "m4a" && real === "mp4")) {
      erro("ARQUIVO_TIPO", `${nome} não é um ${ext.toUpperCase()} de verdade${real ? ` (é ${real.toUpperCase()})` : ""}`, nome);
      continue;
    }
    if (dados.length > LIMITE_BYTES[pasta]) erro("TAMANHO", `${nome} com ${kb(dados.length)}; o máximo é ${kb(LIMITE_BYTES[pasta])}`, nome);
    const d = dimensoes(dados);
    if (d) {
      const dim = `${d.largura}×${d.altura}`;
      if (pasta === "icones") {
        const quer = arq.includes("@2x") ? 192 : 96;
        if (d.largura !== quer || d.altura !== quer) erro("DIMENSAO", `${nome} com ${dim}; precisa ser ${quer}×${quer}`, nome);
      } else if (pasta === "particulas") {
        if (d.largura > 64 || d.altura > 64) erro("DIMENSAO", `${nome} com ${dim}; o máximo é 64×64`, nome);
      } else if (pasta === "previa") {
        if (arq.startsWith("capa") && (d.largura !== 1280 || d.altura !== 720)) aviso("DIMENSAO", `${nome} com ${dim}; o ideal é 1280×720`, nome);
      } else if (Math.max(d.largura, d.altura) > 1920 || d.largura * d.altura > 1920 * 1080) {
        erro("DIMENSAO", `${nome} com ${dim}; o máximo é 1920×1080 (ou 1080×1920 em pé)`, nome);
      }
    }
    if (pasta === "fontes") {
      fontes++;
      const falta = faltandoNaFonte(dados, ACENTOS);
      if (falta === null) erro("FONTE_INVALIDA", `${nome} não pôde ser lida como fonte`, nome);
      else if (falta) erro("FONTE_ACENTOS", `${nome} sem acentos do português (faltam: ${falta})`, nome);
    }
    if (pasta === "imagens" && /fundo/.test(arq)) fundos++;
  }
  if (fontes > 3) erro("FONTES_DEMAIS", `${fontes} fontes; o máximo é 3`);
  if (fundos > 6) aviso("TEMA_PESADO", `${fundos} imagens de fundo: tema pesado`);
  for (const c of citados) if (!arquivos.has(c)) erro("ARQUIVO_FALTA", `Arquivo citado não existe: ${c}`, c);
  if (op.galeria && ![...arquivos.keys()].some((k) => /^previa\/capa\.(jpg|png|webp)$/.test(k))) {
    erro("PREVIA_FALTA", "Falta previa/capa.jpg (1280×720) para a galeria");
  }

  // Textos
  const textos = tema.textos;
  if (textos && typeof textos === "object") {
    const porIdioma = Object.keys(textos).length > 0 && Object.keys(textos).every((k) => /^[a-z]{2}(-[A-Z]{2})?$/.test(k));
    const grupos: [string, Record<string, unknown>][] = porIdioma
      ? Object.entries(textos as Record<string, Record<string, unknown>>) : [["", textos as Record<string, unknown>]];
    for (const [idioma, mapa] of grupos) {
      for (const [chave, valor] of Object.entries(mapa ?? {})) {
        const onde = `textos.${idioma ? idioma + "." : ""}${chave}`;
        if (ehProtegido(chave)) { aviso("TEXTO_PROTEGIDO", `Texto protegido ignorado: ${chave}`, onde); continue; }
        const cat = TEXTOS[chave];
        if (!cat) { aviso("TEXTO_DESCONHECIDO", `Chave de texto desconhecida (ignorada): ${chave}`, onde); continue; }
        const [max, marc] = cat;
        const formas = typeof valor === "string" ? { "": valor } : (valor as Record<string, string>);
        for (const [forma, t] of Object.entries(formas)) {
          if (typeof t !== "string") continue;
          const tem = marcadores(t);
          const precisa = forma === "um" ? [] : marc;
          const faltam = precisa.filter((x) => !tem.includes(x));
          const sobram = tem.filter((x) => !marc.includes(x));
          if (faltam.length) erro("MARCADOR", `Marcador ${faltam.join(", ")} faltando em ${chave}`, onde);
          if (sobram.length) erro("MARCADOR", `Marcador ${sobram.join(", ")} não existe em ${chave}`, onde);
          const maior = Math.max(...t.split("\n").map((l) => l.length));
          if (maior > max) aviso("TEXTO_LONGO", `${chave} com ${maior} caracteres; cabe ${max} (será cortado com …)`, onde);
          if (/<[a-z/][^>]*>/i.test(t)) erro("TEXTO_HTML", `${chave} com HTML; use só texto`, onde);
          if (/\p{Extended_Pictographic}/u.test(t)) aviso("EMOJI_ROKU", `${chave} tem emoji: no Roku e em TVs antigas pode aparecer como quadrado`, onde);
          if (/https?:\/\/|www\./i.test(t)) erro("TEXTO_LINK", `${chave} com link; temas não podem ter endereços`, onde);
        }
      }
    }
  }

  // Ícones
  if (tema.icones && typeof tema.icones === "object") {
    for (const k of Object.keys(tema.icones)) if (k !== "estilo" && !(k in ICONES)) aviso("ICONE_DESCONHECIDO", `Ícone desconhecido (ignorado): ${k}`, `icones.${k}`);
  }

  // Cores: referências inexistentes
  const cores = (tema.cores ?? {}) as Record<string, unknown>;
  const refs = JSON.stringify(tema).match(/"@([a-zA-Z]+)(\/\d+)?"/g) ?? [];
  const nomesCor = new Set([...Object.keys(cores), ...Object.keys(resolver({}, { app: "site" }).cores)]);
  for (const r of refs) {
    const nome = r.slice(2).replace(/(\/\d+)?"$/, "");
    if (!nomesCor.has(nome)) erro("REF_COR", `Cor @${nome} não existe`);
  }

  // Contraste e foco, por tela e por grupo de aparelho
  const cenarios: { ctx: Contexto; onde: string }[] = [{ ctx: { app: "tvbox", tela: "inicio" }, onde: "geral" }];
  const telas = (tema.telas ?? {}) as Record<string, unknown>;
  for (const t of Object.keys(telas)) cenarios.push({ ctx: { app: "tvbox", tela: t }, onde: `telas.${t}` });
  const aparelhos = (tema.aparelhos ?? {}) as Record<string, unknown>;
  for (const g of Object.keys(aparelhos)) {
    const app = APP_DO_GRUPO[g];
    if (app) cenarios.push({ ctx: { app, tela: "inicio", ...(g === "fraco" ? { fraco: true } : {}) }, onde: `aparelhos.${g}` });
  }
  const vistos = new Set<string>();
  for (const { ctx, onde } of cenarios) {
    const r = resolver(tema, ctx);
    const c = r.cores;
    const fundo = c.fundo as string;
    const base = typeof fundo === "string" ? fundo : (fundo as { gradiente: string[] }).gradiente[0];
    const checar = (txt: string, sobre: string, min: number, msg: string) => {
      if (!c[txt] || !c[sobre]) return;
      const v = piorContraste(c[txt], c[sobre], base);
      const chave = `${txt}/${sobre}/${JSON.stringify(c[txt])}/${JSON.stringify(c[sobre])}`;
      if (v < min && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `${msg} (${onde}): contraste ${v.toFixed(1)}:1, mínimo ${min}:1`, onde); }
    };
    checar("texto", "fundo", 4.5, "Texto pouco legível sobre o fundo");
    checar("texto", "superficie", 4.5, "Texto pouco legível nos cartões");
    checar("primariaTexto", "primaria", 4.5, "Texto dos botões pouco legível");
    checar("foco", "fundo", 3, "Foco pouco visível");
    // Tempo da barra de progresso: legível sobre o painel (ou o fundo, se não houver painel).
    for (const [nomeBarra, b] of Object.entries(r.barras)) {
      if (b.tempo.posicao === "escondido") continue;
      const sobre = b.painel.cor ?? fundo;
      const v = piorContraste(b.tempo.cor, sobre as string, base);
      const chave = `barra/${nomeBarra}/${b.tempo.cor}/${JSON.stringify(sobre)}`;
      if (v < 3 && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `Tempo da barra de progresso (${nomeBarra}) pouco legível (${onde}): contraste ${v.toFixed(1)}:1, mínimo 3:1`, `barras.${nomeBarra}.tempo.cor`); }
    }
    // Botões do player: o ícone aparece sobre o corpo, no foco e no tocar/pausar.
    for (const [nomeBarra, b] of Object.entries(r.barras)) {
      const bt = b.botoes;
      if (!bt) continue;
      for (const [parte, icone, corpo] of [["botoes", bt.icone, bt.cor], ["botoes.foco", bt.foco.icone, bt.foco.cor], ["botoes.principal", bt.principal.icone, bt.principal.cor]] as const) {
        if (!icone || !corpo) continue;
        const v = piorContraste(icone, corpo, base);
        const chave = `${nomeBarra}/${parte}/${icone}/${JSON.stringify(corpo)}`;
        if (v < 3 && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `Ícone dos botões do player (${nomeBarra}) pouco visível (${onde}): contraste ${v.toFixed(1)}:1, mínimo 3:1`, `barras.${nomeBarra}.${parte}.icone`); }
      }
    }
    // Pular abertura: é texto, então pede o mesmo contraste dos nomes. O herdado de `botoes` já foi conferido acima.
    const pul = r.barras.filmes.pular;
    const defPular = ["padrao", "filmes"].some((k) => {
      const b = ((tema.barras ?? {}) as Record<string, Record<string, unknown>>)[k];
      return !!b && typeof b === "object" && "pular" in b;
    });
    if (pul && defPular) {
      for (const [parte, icone, corpo] of [["pular", pul.icone, pul.cor], ["pular.foco", pul.foco.icone, pul.foco.cor]] as const) {
        if (!icone || !corpo) continue;
        const v = piorContraste(icone, corpo, base);
        const chave = `${parte}/${icone}/${JSON.stringify(corpo)}`;
        if (v < 4.5 && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `Nome do botão de pular pouco legível (${onde}): contraste ${v.toFixed(1)}:1, mínimo 4.5:1`, `barras.filmes.${parte}.icone`); }
      }
    }
    // Menu com fundo próprio: os nomes das abas precisam aparecer.
    const disp = (r.layout.menu as { disposicao: Disposicao | null }).disposicao;
    if (disp?.fundo && c.texto) {
      const v = piorContraste(c.texto, disp.fundo, base);
      const chave = `menu/${JSON.stringify(c.texto)}/${JSON.stringify(disp.fundo)}`;
      if (v < 4.5 && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `Nomes do menu pouco legíveis (${onde}): contraste ${v.toFixed(1)}:1, mínimo 4.5:1`, "layout.menu.fundo"); }
    }
    // Ao vivo em painéis: o que se lê precisa aparecer sobre cada caixa.
    const av = r.layout.aoVivo as AoVivoEmPaineis | null;
    if (av) {
      const sobre = (caixa: Cor, fundo: Cor): string => compor(corMedia(caixa), compor(corMedia(fundo), compor(base, "#000000FF")));
      const pares: [string, string, Cor, string][] = [];
      const { categorias, canais, programa } = av.paineis;
      const solido = "#000000FF";
      for (const [nome, p] of [["categorias", categorias], ["canais", canais], ["programa", programa]] as const) {
        if (!p) continue;
        pares.push([`título do painel ${nome}`, av.textos.titulo, p.fundo, base], [`texto secundário do painel ${nome}`, av.textos.secundario, p.fundo, base], [`destaque do painel ${nome}`, av.textos.destaque, p.fundo, base]);
      }
      if (categorias) for (const [q, e] of [["categoria", av.categoria], ["categoria.atual", av.categoria.atual], ["categoria.foco", av.categoria.foco]] as const) pares.push([q, e.texto, sobre(e.fundo, categorias.fundo), solido]);
      if (canais) for (const [q, e] of [["canal", av.canal], ["canal.atual", av.canal.atual], ["canal.foco", av.canal.foco]] as const) pares.push([q, e.texto, sobre(e.fundo, canais.fundo), solido]);
      for (const [q, texto, atras, chao] of pares) {
        const v = piorContraste(texto, atras, chao);
        const chave = `aoVivo/${q}/${texto}/${JSON.stringify(atras)}`;
        if (v < 4.5 && !vistos.has(chave)) { vistos.add(chave); erro("CONTRASTE", `Ao vivo: ${q} pouco legível (${onde}): contraste ${v.toFixed(1)}:1, mínimo 4.5:1`, "layout.aoVivo"); }
      }
      const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      for (const [q, e] of [["categoria", av.categoria], ["canal", av.canal]] as const) {
        const n = { fundo: e.fundo, borda: e.borda };
        if (igual(n, { fundo: e.foco.fundo, borda: e.foco.borda }) && !vistos.has(`foco/${q}`)) { vistos.add(`foco/${q}`); erro("FOCO_INVISIVEL", `Ao vivo: ${q} em foco fica igual a parada; mude fundo ou borda de ${q}.foco`, `layout.aoVivo.${q}.foco`); }
      }
    }
    const f = r.foco as { escala: number; borda: { largura: number }; brilho: { intensidade: number } };
    if (!(f.borda.largura >= 2 || f.escala >= 1.05 || f.brilho.intensidade >= 0.4)) {
      erro("FOCO_INVISIVEL", `Foco invisível (${onde}): use borda ≥ 2, escala ≥ 1,05 ou brilho ≥ 0,4`, onde);
    }
  }

  // `posicao` é do formato antigo: nunca mudou o menu de lugar.
  const menuTema = ((tema.layout ?? {}) as Record<string, Record<string, unknown>>).menu;
  if (menuTema && typeof menuTema === "object" && "posicao" in menuTema && !("lugar" in menuTema)) {
    aviso("MENU_POSICAO", "layout.menu.posicao não muda nada; para mudar o menu de lugar use layout.menu.lugar", "layout.menu.posicao");
  }

  // Partículas, piscar, vídeo
  const listas: [string, unknown][] = [["efeitosFundo", tema.efeitosFundo]];
  for (const [t, v] of Object.entries(telas)) listas.push([`telas.${t}.efeitosFundo`, (v as Record<string, unknown>)?.efeitosFundo]);
  for (const [g, v] of Object.entries(aparelhos)) listas.push([`aparelhos.${g}.efeitosFundo`, (v as Record<string, unknown>)?.efeitosFundo]);
  for (const [onde, lista] of listas) {
    if (!Array.isArray(lista)) continue;
    const porTela = new Map<string, number>();
    for (const e of lista) {
      if (!e || typeof e !== "object") continue;
      const ef = e as Record<string, unknown>;
      if (frequenciaPisca(ef) > 3) erro("PISCA", `${onde}: ${ef.efeito} pisca rápido demais (mais de 3 vezes por segundo)`, onde);
      const ts = ef.telas === "todas" ? TELAS : Array.isArray(ef.telas) ? ef.telas as string[] : ["inicio"];
      const n = ef.efeito === "passante" ? 1 : typeof ef.quantidade === "number" ? ef.quantidade : 40;
      for (const t of ts) porTela.set(t, (porTela.get(t) ?? 0) + n);
    }
    for (const [t, n] of porTela) if (n > 120) erro("PARTICULAS", `Partículas demais em ${t} (${n}); some até 120`, onde);
  }
  const fundosTema = (tema.fundos ?? {}) as Record<string, Record<string, unknown>>;
  for (const [t, f] of Object.entries(fundosTema)) {
    if (f && typeof f.video === "string") {
      if (typeof f.imagem !== "string" && typeof fundosTema.padrao?.imagem !== "string") {
        erro("VIDEO_SEM_IMAGEM", `fundos.${t}: vídeo precisa de uma imagem também (aparelhos sem vídeo usam a imagem)`, `fundos.${t}`);
      }
      const efs = Array.isArray(tema.efeitosFundo) ? tema.efeitosFundo as Record<string, unknown>[] : [];
      const n = efs.reduce((s, e) => s + (typeof e.quantidade === "number" ? e.quantidade : 40), 0);
      if (n > 40) aviso("VIDEO_PARTICULAS", `Vídeo de fundo com ${n} partículas: pode pesar em TV Box`, `fundos.${t}`);
    }
  }

  return { ok: erros.length === 0, erros, avisos, tema, arquivos };
}
