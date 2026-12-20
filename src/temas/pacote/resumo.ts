// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Resumo do tema resolvido usado nos testes de paridade: todos os leitores
// (TS, Kotlin, Swift, Rust, BrightScript) precisam chegar ao mesmo resumo para
// os casos de docs/temas/casos/. Ordem das chaves fixa.

import type { TemaResolvido } from "./resolver.ts";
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

export function resumo(r: TemaResolvido): Record<string, unknown> {
  const secoes: Record<string, string> = {};
  for (const k of Object.keys(r.layout.secoes as Record<string, unknown>).sort()) {
    secoes[k] = String(((r.layout.secoes as Record<string, Record<string, unknown>>)[k]).modo);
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
    materiais,
    efeitosFundo: r.efeitosFundo.map((e) => `${e.efeito}:${e.quantidade}`),
    efeitosBotao: r.efeitosBotao.map((e) => `${e.efeito}:${e.gatilho}:${e.botoes.join("+")}`),
    acumulo: r.acumulo ? `${r.acumulo.efeito}/${r.acumulo.em.join("+")}/${r.acumulo.alturaMax}/${r.acumulo.pousar}/${r.acumulo.cairAo.join("+")}` : null,
    foco: `${f.escala}/${f.borda.largura}/${f.animacao}`,
    transicao: r.animacoes.transicaoTela,
    controleRemoto: `${cr.estilo}/${cr.direcional}/${cr.tamanhoBotoes}/${cr.vibrar}`,
    textos,
    compat: r.compat,
  };
}
