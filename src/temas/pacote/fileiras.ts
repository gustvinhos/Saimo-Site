// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Ordem das fileiras do Início e do On Demand (seção 9.9 do guia). As fileiras de cada app
// têm nomes próprios; o grupo sai do título, pela mesma regra em todos eles.

export interface Fileiras { ordem: string[]; ocultar: string[] }

export const GRUPOS_DE_FILEIRA = ["continuar", "favoritos", "aoVivo", "categorias", "filtros", "explorar", "colecoes", "emAlta",
  "lancamentos", "filmes", "series", "animes", "doramas", "novelas", "kids", "generos"];

const PRONTAS: Record<string, string[]> = {
  tipo: ["continuar", "favoritos", "aoVivo", "categorias", "filmes", "series", "animes", "doramas", "novelas", "kids", "emAlta", "lancamentos", "colecoes", "generos"],
  genero: ["continuar", "favoritos", "categorias", "generos", "emAlta", "lancamentos", "filmes", "series", "animes", "doramas", "novelas", "kids", "colecoes"],
  novidades: ["continuar", "lancamentos", "emAlta", "favoritos", "aoVivo", "categorias"],
};
export const ORGANIZAR = Object.keys(PRONTAS);

const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** O grupo de uma fileira pelo título dela. */
export function grupoDaFileira(titulo: string): string {
  const t = normal(titulo);
  const comeca = (...p: string[]) => p.some((x) => t.startsWith(x));
  if (comeca("continu")) return "continuar";
  if (t.includes("favorit") || comeca("minha lista")) return "favoritos";
  if (comeca("ao vivo", "canais")) return "aoVivo";
  if (comeca("categoria")) return "categorias";
  if (comeca("filtr")) return "filtros";
  if (comeca("explorar")) return "explorar";
  if (comeca("colec")) return "colecoes";
  if (t.includes("em alta") || t.includes("popular") || comeca("top ")) return "emAlta";
  if (t.includes("lancamento") || t.includes("novos") || t.includes("novas")) return "lancamentos";
  if (comeca("anime")) return "animes";
  if (comeca("dorama")) return "doramas";
  if (comeca("novela", "novelinha")) return "novelas";
  if (comeca("kids", "infantil")) return "kids";
  if (t === "filmes") return "filmes";
  if (t === "series") return "series";
  return "generos";
}

/** `layout.fileiras` do tema já conferido; null = a ordem de sempre. */
export function resolverFileiras(v: unknown): Fileiras | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const textos = (x: unknown) => (Array.isArray(x) ? x : []).filter((s): s is string => typeof s === "string" && !!s.trim() && s.length <= 60).slice(0, 40)
    .map((s) => (GRUPOS_DE_FILEIRA.includes(s) ? s : normal(s)));
  const escrita = textos(o.ordem);
  const pronta = typeof o.organizar === "string" ? PRONTAS[o.organizar] ?? [] : [];
  const ordem = [...escrita, ...pronta.filter((g) => !escrita.includes(g))];
  // Categorias e filtros são o caminho para o acervo inteiro: ficam sempre.
  const ocultar = textos(o.ocultar).filter((s) => !["categorias", "filtros", "explorar"].includes(GRUPOS_DE_FILEIRA.includes(s) ? s : grupoDaFileira(s)));
  return ordem.length || ocultar.length ? { ordem, ocultar } : null;
}

/** O nome escrito no tema é o desta fileira? "terror" vale para "Terror" e para "Filmes de terror". */
const eh = (t: string, nome: string) => t === nome || t.endsWith(` de ${nome}`);

/** Põe as fileiras na ordem do tema. As que ele não cita ficam depois, na ordem de sempre. */
export function ordenarFileiras<T>(lista: T[], titulo: (f: T) => string, regra: Fileiras | null | undefined): T[] {
  if (!regra) return lista;
  const lugar = (t: string) => {
    const nome = regra.ordem.findIndex((n) => eh(normal(t), n));
    if (nome >= 0) return nome;
    const g = grupoDaFileira(t), grupo = regra.ordem.indexOf(g);
    // Os filtros ficam no alto, a não ser que o tema os cite.
    return grupo >= 0 ? grupo : g === "filtros" ? -1 : regra.ordem.length;
  };
  return lista
    .filter((f) => { const t = titulo(f); return !regra.ocultar.some((n) => eh(normal(t), n)) && !regra.ocultar.includes(grupoDaFileira(t)); })
    .map((f, i) => ({ f, i, l: lugar(titulo(f)) }))
    .sort((a, b) => a.l - b.l || a.i - b.i)
    .map((x) => x.f);
}
