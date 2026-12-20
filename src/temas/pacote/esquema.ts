// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Validador de JSON Schema enxuto: só as palavras usadas em tema.schema.json
// (type, enum, const, pattern, min/max, tamanhos, required, properties,
// additionalProperties, $ref, anyOf, not, uniqueItems). Sem dependências.

type Esq = Record<string, unknown>;
export interface FalhaEsquema { caminho: string; msg: string }

const tipoDe = (v: unknown): string =>
  v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

export function validarEsquema(valor: unknown, esquema: Esq, raiz: Esq = esquema, caminho = ""): FalhaEsquema[] {
  const f: FalhaEsquema[] = [];
  const add = (msg: string, c = caminho) => f.push({ caminho: c || "(raiz)", msg });
  if (typeof esquema.$ref === "string") {
    const alvo = esquema.$ref.replace(/^#\//, "").split("/").reduce<unknown>((o, k) => (o as Esq)?.[k], raiz);
    return validarEsquema(valor, alvo as Esq, raiz, caminho);
  }
  if (Array.isArray(esquema.anyOf)) {
    const ok = esquema.anyOf.some((s) => validarEsquema(valor, s as Esq, raiz, caminho).length === 0);
    if (!ok) add("valor fora do formato aceito");
    return f;
  }
  if (esquema.not && validarEsquema(valor, esquema.not as Esq, raiz, caminho).length === 0) add("valor não permitido");
  if ("const" in esquema && valor !== esquema.const) add(`precisa ser ${JSON.stringify(esquema.const)}`);
  if (Array.isArray(esquema.enum) && !esquema.enum.includes(valor as never)) {
    add(`valor ${JSON.stringify(valor)} não aceito; use: ${esquema.enum.map((e) => JSON.stringify(e)).join(", ")}`);
  }
  const t = tipoDe(valor);
  if (typeof esquema.type === "string") {
    const ok = esquema.type === t || (esquema.type === "number" && t === "integer");
    if (!ok) { add(`precisa ser ${esquema.type}`); return f; }
  }
  if (t === "string") {
    const s = valor as string;
    if (typeof esquema.minLength === "number" && s.length < esquema.minLength) add(`mínimo de ${esquema.minLength} caracteres`);
    if (typeof esquema.maxLength === "number" && s.length > esquema.maxLength) add(`máximo de ${esquema.maxLength} caracteres`);
    if (typeof esquema.pattern === "string" && !new RegExp(esquema.pattern).test(s)) add(`formato inválido: ${JSON.stringify(s)}`);
  }
  if (t === "number" || t === "integer") {
    const n = valor as number;
    if (typeof esquema.minimum === "number" && n < esquema.minimum) add(`mínimo ${esquema.minimum}`);
    if (typeof esquema.maximum === "number" && n > esquema.maximum) add(`máximo ${esquema.maximum}`);
  }
  if (t === "array") {
    const a = valor as unknown[];
    if (typeof esquema.minItems === "number" && a.length < esquema.minItems) add(`mínimo de ${esquema.minItems} itens`);
    if (typeof esquema.maxItems === "number" && a.length > esquema.maxItems) add(`máximo de ${esquema.maxItems} itens`);
    if (esquema.uniqueItems && new Set(a.map((x) => JSON.stringify(x))).size !== a.length) add("itens repetidos");
    if (esquema.items) a.forEach((x, i) => f.push(...validarEsquema(x, esquema.items as Esq, raiz, `${caminho}[${i}]`)));
  }
  if (t === "object") {
    const o = valor as Esq;
    for (const r of (esquema.required as string[] | undefined) ?? []) if (!(r in o)) add(`campo obrigatório "${r}" faltando`);
    if (typeof esquema.maxProperties === "number" && Object.keys(o).length > esquema.maxProperties) add(`máximo de ${esquema.maxProperties} itens`);
    const props = (esquema.properties as Record<string, Esq> | undefined) ?? {};
    for (const [k, v] of Object.entries(o)) {
      const c = caminho ? `${caminho}.${k}` : k;
      if (props[k]) f.push(...validarEsquema(v, props[k], raiz, c));
      else if (esquema.additionalProperties && typeof esquema.additionalProperties === "object") {
        f.push(...validarEsquema(v, esquema.additionalProperties as Esq, raiz, c));
      }
    }
  }
  return f;
}
