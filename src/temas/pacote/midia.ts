// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Inspeção leve de imagens e fontes, só pelos cabeçalhos (sem decodificar).

export interface Dimensoes { largura: number; altura: number; formato: "png" | "jpg" | "webp" }

export function dimensoes(b: Uint8Array): Dimensoes | null {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { largura: v.getUint32(16), altura: v.getUint32(20), formato: "png" };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      const len = (b[i + 2] << 8) | b[i + 3];
      if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) {
        return { altura: (b[i + 5] << 8) | b[i + 6], largura: (b[i + 7] << 8) | b[i + 8], formato: "jpg" };
      }
      i += 2 + len;
    }
    return null;
  }
  if (b.length > 30 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    const tipo = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (tipo === "VP8 ") return { largura: ((b[26] | (b[27] << 8)) & 0x3fff), altura: ((b[28] | (b[29] << 8)) & 0x3fff), formato: "webp" };
    if (tipo === "VP8L") {
      const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
      return { largura: (bits & 0x3fff) + 1, altura: ((bits >> 14) & 0x3fff) + 1, formato: "webp" };
    }
    if (tipo === "VP8X") {
      return { largura: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), altura: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)), formato: "webp" };
    }
  }
  return null;
}

/** Confere pela assinatura que o arquivo é mesmo do tipo da extensão. */
export function tipoReal(b: Uint8Array): string | null {
  const d = dimensoes(b);
  if (d) return d.formato;
  const a = String.fromCharCode(...b.subarray(0, 4));
  if (a === "OggS") return "ogg";
  if (a === "OTTO") return "otf";
  if (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0) return "ttf";
  if (a === "true") return "ttf";
  if (String.fromCharCode(...b.subarray(4, 8)) === "ftyp") {
    const marca = String.fromCharCode(...b.subarray(8, 12));
    return /^M4A|^M4B/.test(marca) ? "m4a" : "mp4";
  }
  return null;
}

/** Caracteres que a fonte do tema precisa ter (português). */
export const ACENTOS = "ÁÂÃÀÇÉÊÍÓÔÕÚáâãàçéêíóôõú";

/** Diz quais caracteres faltam na tabela cmap da fonte (TTF/OTF). null = fonte ilegível. */
export function faltandoNaFonte(b: Uint8Array, caracteres = ACENTOS): string | null {
  try {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const tabelas = v.getUint16(4);
    let cmap = -1;
    for (let i = 0; i < tabelas; i++) {
      const r = 12 + i * 16;
      if (String.fromCharCode(b[r], b[r + 1], b[r + 2], b[r + 3]) === "cmap") cmap = v.getUint32(r + 8);
    }
    if (cmap < 0) return null;
    const n = v.getUint16(cmap + 2);
    const temCodigo: ((c: number) => boolean)[] = [];
    for (let i = 0; i < n; i++) {
      const plat = v.getUint16(cmap + 4 + i * 8);
      const enc = v.getUint16(cmap + 6 + i * 8);
      if (!(plat === 3 && (enc === 1 || enc === 10)) && plat !== 0) continue;
      const sub = cmap + v.getUint32(cmap + 8 + i * 8);
      const formato = v.getUint16(sub);
      if (formato === 4) {
        const segs = v.getUint16(sub + 6) / 2;
        const fins = sub + 14, inicios = fins + segs * 2 + 2, deltas = inicios + segs * 2, offs = deltas + segs * 2;
        temCodigo.push((c) => {
          for (let s = 0; s < segs; s++) {
            const fim = v.getUint16(fins + s * 2);
            if (c > fim) continue;
            const ini = v.getUint16(inicios + s * 2);
            if (c < ini) return false;
            const off = v.getUint16(offs + s * 2);
            if (off === 0) return ((c + v.getInt16(deltas + s * 2)) & 0xffff) !== 0;
            const g = v.getUint16(offs + s * 2 + off + (c - ini) * 2);
            return g !== 0;
          }
          return false;
        });
      } else if (formato === 12) {
        const grupos = v.getUint32(sub + 12);
        temCodigo.push((c) => {
          for (let g = 0; g < grupos; g++) {
            const r = sub + 16 + g * 12;
            if (c >= v.getUint32(r) && c <= v.getUint32(r + 4)) return true;
          }
          return false;
        });
      }
    }
    if (!temCodigo.length) return null;
    return [...caracteres].filter((ch) => !temCodigo.some((f) => f(ch.codePointAt(0)!))).join("");
  } catch {
    return null;
  }
}
