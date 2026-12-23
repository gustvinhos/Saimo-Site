// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Resumo do tema resolvido usado nos testes de paridade: todos os leitores
// (TS, Kotlin, Swift, Rust, BrightScript) precisam chegar ao mesmo resumo para
// os casos de docs/temas/casos/. Ordem das chaves fixa.

import type { Fileiras } from "./fileiras.ts";
import type { BotoesResolvidos, PularResolvido, TemaResolvido } from "./resolver.ts";
import type { AoVivoEmPaineis, Estado, Painel } from "./aovivo.ts";
import type { Disposicao, Medida } from "./layout.ts";
import type { Contexto } from "./padrao.ts";

/** Os cenários dos testes de paridade (nome → contexto). */
export const CENARIOS: Record<string, Contexto> = {
  "tvbox-fraco": { app: "tvbox", tela: "inicio", memoriaMb: 1024, android: 28, hoje: "12-20" },
  "tvbox-forte": { app: "tvbox", tela: "inicio", memoriaMb: 4096, android: 31, hoje: "12-20" },
  "tvbox-reduzir": { app: "tvbox", tela: "inicio", memoriaMb: 4096, android: 31, reduzirMovimento: true, hoje: "12-20" },
  "celular-controle": { app: "celular", tela: "controleRemoto", memoriaMb: 6144, android: 34, hoje: "12-20" },
  "celular-player": { app: "celular", tela: "player", memoriaMb: 6144, android: 34, hoje: "12-20" },
  "roku": { app: "roku", tela: "inicio", hoje: "12-20" },
  "iphone-kids-julho": { app: "iphone", tela: "kids", sistema: 26, hoje: "07-01" },
};

const c1 = (v: unknown) => (v == null ? "-" : typeof v === "string" ? v : (v as { gradiente: string[] }).gradiente.join(">"));

function resumoBotoes(b: BotoesResolvidos | null): string {
  if (!b) return "-";
  const p = b.principal, f = b.foco;
  return [c1(b.cor), b.imagem ?? "-", b.icone ?? "-", b.cantos ?? "-", b.tamanho, b.espaco ?? "-", b.borda.largura, b.borda.cor, b.brilho.raio, b.rotulo, b.alinhar,
    c1(f.cor), f.icone, f.borda.largura, c1(p.cor), p.imagem ?? "-", p.icone ?? "-", p.tamanho, p.borda.largura, p.borda.cor].join("|");
}

function resumoPular(p: PularResolvido | null): string {
  return p ? [resumoBotoes(p), p.mostrarIcone, p.lugar, p.margemLateral ?? "-", p.margemVertical ?? "-", p.animacao].join("|") : "-";
}

function resumoAoVivo(a: AoVivoEmPaineis | null): Record<string, string> | null {
  if (!a) return null;
  const p = (x: Painel | null) => (x ? [x.x, x.y, x.w, x.h, c1(x.fundo), x.brilho, x.borda.largura, x.borda.cor, x.cantos].join("/") : "-");
  const e = (x: Estado) => [c1(x.fundo), x.texto, x.borda.largura, x.borda.cor].join("/");
  const g = a.categoria, k = a.canal;
  return {
    ordem: a.ordem.join("+"), janela: [a.janela.x, a.janela.y, a.janela.w, a.janela.h].join("/"),
    menu: p(a.paineis.menu), categorias: p(a.paineis.categorias), canais: p(a.paineis.canais), video: p(a.paineis.video), programa: p(a.paineis.programa),
    categoria: [e(g), g.altura, g.espaco, g.tamanho, g.cantos, g.alinhar, e(g.atual), e(g.foco)].join("|"),
    canal: [e(k), k.altura, k.espaco, k.tamanho, k.cantos, c1(k.logo.fundo), k.logo.cantos, k.ocultar.join("+"), e(k.atual), e(k.foco)].join("|"),
    textos: [a.textos.titulo, a.textos.secundario, a.textos.destaque, a.titulos, a.contador, a.dicas].join("/"),
  };
}

export function resumo(r: TemaResolvido): Record<string, unknown> {
  const secoes: Record<string, string> = {};
  const medidas: Record<string, string> = {};
  for (const k of Object.keys(r.layout.secoes as Record<string, unknown>).sort()) {
    secoes[k] = String(((r.layout.secoes as Record<string, Record<string, unknown>>)[k]).modo);
    const md = (r.layout.secoes as Record<string, { medida: Medida }>)[k].medida;
    medidas[k] = [md.personalizada, md.razao, md.fator, md.colunas, md.espacoH ?? "-", md.espacoV ?? "-", md.cantos ?? "-", md.circulo, md.titulo,
      md.alinharTitulo, c1(md.cartao.fundo), md.cartao.borda.largura, md.cartao.borda.cor, md.cartao.preenchimento, md.cartao.sombra ?? "-"].join("/");
  }
  const d = (r.layout.menu as { disposicao: Disposicao | null }).disposicao;
  const barras: Record<string, string> = {};
  for (const k of ["aoVivo", "filmes"] as const) {
    const b = r.barras[k];
    barras[k] = [b.personalizada, b.altura, b.alturaFoco, b.cantos, c1(b.trilho), c1(b.carregado), c1(b.preenchimento), b.imagemModo,
      b.borda.largura, b.brilho.raio, b.brilho.intensidade, b.animacao, b.marcador.formato, b.marcador.tamanho, b.marcador.cor, b.marcador.girar,
      b.tempo.posicao, b.tempo.cor, b.tempo.tamanho, b.tempo.formato, b.espaco.margemLateral, b.espaco.margemInferior, b.espaco.distanciaTempo,
      c1(b.painel.cor), b.painel.cantos, b.painel.preenchimento, b.ponta.efeito, b.ponta.quantidade,
      b.acompanhantes.map((a) => `${a.imagem}:${a.tamanho}:${a.ancora}:${a.deslocamentoX}:${a.deslocamentoY}:${a.balancar}`).join("+"),
      b.selo.forma, b.selo.cor, b.selo.pulsar, resumoBotoes(b.botoes), resumoPular(b.pular)].join("/");
  }
  const materiais: Record<string, string> = {};
  for (const k of Object.keys(r.materiais).sort()) materiais[k] = `${r.materiais[k].tipo}/${r.materiais[k].modo}`;
  const cores: Record<string, unknown> = {};
  for (const k of Object.keys(r.cores).sort()) cores[k] = r.cores[k];
  const textos: Record<string, unknown> = {};
  for (const k of Object.keys(r.textos).sort()) textos[k] = r.textos[k];
  const f = r.foco as { escala: number; borda: { largura: number }; animacao: string };
  const cr = r.controleRemoto as Record<string, unknown>;
  return {
    base: r.base,
    cores,
    fundo: { imagem: r.fundo.imagem ?? null, video: r.fundo.video ?? null, escurecer: r.fundo.escurecer, movimento: r.fundo.movimento },
    secoes,
    menu: (r.layout.menu as Record<string, unknown>).posicao,
    medidas,
    fileiras: r.layout.fileiras ? `${(r.layout.fileiras as Fileiras).ordem.join("+")}/${(r.layout.fileiras as Fileiras).ocultar.join("+")}` : null,
    aoVivo: resumoAoVivo(r.layout.aoVivo as AoVivoEmPaineis | null),
    disposicao: d ? [d.lugar, d.beirada, d.eixo, d.flutuante, d.alinhamento, d.margem, d.espacamento, d.cantos, d.escala, d.estilo, c1(d.fundo),
      d.borda.largura, d.borda.cor].join("/") : null,
    barras,
    materiais,
    efeitosFundo: r.efeitosFundo.map((e) => `${e.efeito}:${e.quantidade}`),
    efeitosBotao: r.efeitosBotao.map((e) => `${e.efeito}:${e.gatilho}:${e.botoes.join("+")}`),
    acumulo: r.acumulo ? `${r.acumulo.efeito}/${r.acumulo.em.join("+")}/${r.acumulo.alturaMax}/${r.acumulo.pousar}/${r.acumulo.cairAo.join("+")}` : null,
    elenco: r.enfeites.elenco ? [r.enfeites.elenco.imagem ?? "-", r.enfeites.elenco.tamanho, r.enfeites.elenco.deslocamentoX, r.enfeites.elenco.deslocamentoY,
      r.enfeites.elenco.girar, r.enfeites.elenco.borda.largura, r.enfeites.elenco.borda.cor].join("/") : null,
    foco: `${f.escala}/${f.borda.largura}/${f.animacao}`,
    transicao: r.animacoes.transicaoTela,
    controleRemoto: `${cr.estilo}/${cr.direcional}/${cr.tamanhoBotoes}/${cr.vibrar}`,
    textos,
    compat: r.compat,
  };
}
