// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// Leitura e escrita de ZIP sem dependências (o `.saimo` é um ZIP).
// Leitura protegida: caminhos maliciosos (zip-slip), bombas de compressão,
// senha, arquivos demais. Escrita só "armazenado" (sem compressão), usada pelo
// montador do site e pelos testes.

export const LIMITES_ZIP = {
  bytesArquivo: 8 * 1024 * 1024,
  bytesDescompactado: 20 * 1024 * 1024,
  arquivos: 200,
};

export class ErroZip extends Error {
  codigo: string;
  constructor(codigo: string, mensagem: string) {
    super(mensagem);
    this.codigo = codigo;
  }
}

/** Lixo que o Mac/Windows põem no zip: ignorado sem avisar. */
export function ehLixo(nome: string): boolean {
  return nome.startsWith("__MACOSX/") || /(^|\/)\.DS_Store$/.test(nome) ||
    /(^|\/)Thumbs\.db$/i.test(nome) || /(^|\/)desktop\.ini$/i.test(nome);
}

function u16(b: Uint8Array, i: number): number { return b[i] | (b[i + 1] << 8); }
function u32(b: Uint8Array, i: number): number { return (u16(b, i) | (u16(b, i + 2) << 16)) >>> 0; }

async function inflar(dados: Uint8Array, esperado: number, teto: number): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate-raw");
  const escritor = ds.writable.getWriter();
  escritor.write(dados.slice() as Uint8Array<ArrayBuffer>).catch(() => {});
  escritor.close().catch(() => {});
  const leitor = ds.readable.getReader();
  const pedacos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { value, done } = await leitor.read();
    if (done) break;
    total += value.length;
    if (total > esperado || total > teto) {
      await leitor.cancel().catch(() => {});
      throw new ErroZip("ZIP_BOMBA", "Conteúdo descompactado maior que o declarado ou que o limite");
    }
    pedacos.push(value);
  }
  const saida = new Uint8Array(total);
  let p = 0;
  for (const c of pedacos) { saida.set(c, p); p += c.length; }
  return saida;
}

export function nomeSeguro(nome: string): boolean {
  if (!nome || nome.length > 120) return false;
  if (nome.startsWith("/") || nome.includes("\\") || nome.includes(":") || nome.includes("\0")) return false;
  return !nome.split("/").some((p) => p === ".." || p === ".");
}

/** Lê o ZIP inteiro em memória. Devolve só arquivos (pastas e lixo de sistema ficam de fora). */
export async function lerZip(bytes: Uint8Array, limites = LIMITES_ZIP): Promise<Map<string, Uint8Array>> {
  if (bytes.length > limites.bytesArquivo) {
    throw new ErroZip("ZIP_GRANDE", `Arquivo com ${(bytes.length / 1048576).toFixed(1)} MB; o máximo é ${limites.bytesArquivo / 1048576} MB`);
  }
  // Fim do diretório central: assinatura 0x06054b50 nos últimos 64 KB + 22.
  let fim = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (u32(bytes, i) === 0x06054b50) { fim = i; break; }
  }
  if (fim < 0) throw new ErroZip("ZIP_INVALIDO", "Não é um arquivo .saimo válido (ZIP corrompido ou outro formato)");
  const quantos = u16(bytes, fim + 10);
  const inicioCentral = u32(bytes, fim + 16);
  if (quantos > limites.arquivos + 50) throw new ErroZip("ZIP_ARQUIVOS", `Arquivos demais (${quantos}); o máximo é ${limites.arquivos}`);
  const saida = new Map<string, Uint8Array>();
  let total = 0;
  let p = inicioCentral;
  const decodificador = new TextDecoder("utf-8");
  for (let n = 0; n < quantos; n++) {
    if (p + 46 > bytes.length || u32(bytes, p) !== 0x02014b50) throw new ErroZip("ZIP_INVALIDO", "Diretório do ZIP corrompido");
    const flags = u16(bytes, p + 8);
    const metodo = u16(bytes, p + 10);
    const tamComp = u32(bytes, p + 20);
    const tamReal = u32(bytes, p + 24);
    const lenNome = u16(bytes, p + 28);
    const lenExtra = u16(bytes, p + 30);
    const lenComent = u16(bytes, p + 32);
    const local = u32(bytes, p + 42);
    const nome = decodificador.decode(bytes.subarray(p + 46, p + 46 + lenNome));
    p += 46 + lenNome + lenExtra + lenComent;
    if (nome.endsWith("/") || ehLixo(nome)) continue;
    if (flags & 1) throw new ErroZip("ZIP_SENHA", "O arquivo tem senha; zipe sem senha");
    if (!nomeSeguro(nome)) throw new ErroZip("ZIP_CAMINHO", `Caminho não permitido no ZIP: ${nome}`);
    if (saida.size >= limites.arquivos) throw new ErroZip("ZIP_ARQUIVOS", `Arquivos demais; o máximo é ${limites.arquivos}`);
    total += tamReal;
    if (total > limites.bytesDescompactado) {
      throw new ErroZip("ZIP_BOMBA", `Conteúdo descompactado passa de ${limites.bytesDescompactado / 1048576} MB`);
    }
    if (u32(bytes, local) !== 0x04034b50) throw new ErroZip("ZIP_INVALIDO", "Entrada do ZIP corrompida");
    const dados = local + 30 + u16(bytes, local + 26) + u16(bytes, local + 28);
    const comp = bytes.subarray(dados, dados + tamComp);
    let conteudo: Uint8Array;
    if (metodo === 0) {
      if (tamComp !== tamReal) throw new ErroZip("ZIP_INVALIDO", `Tamanho inconsistente em ${nome}`);
      conteudo = comp.slice();
    } else if (metodo === 8) {
      conteudo = await inflar(comp, tamReal, limites.bytesDescompactado);
      if (conteudo.length !== tamReal) throw new ErroZip("ZIP_INVALIDO", `Tamanho inconsistente em ${nome}`);
    } else {
      throw new ErroZip("ZIP_METODO", `Compressão não suportada em ${nome} (use ZIP comum)`);
    }
    saida.set(nome, conteudo);
  }
  return saida;
}

const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABELA_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Cria um ZIP sem compressão (as imagens já vêm comprimidas). */
export function criarZip(arquivos: Map<string, Uint8Array> | Record<string, Uint8Array>): Uint8Array {
  const lista = arquivos instanceof Map ? [...arquivos] : Object.entries(arquivos);
  // tema.json primeiro: leitores podem achá-lo sem percorrer tudo.
  lista.sort(([a], [b]) => (a === "tema.json" ? -1 : b === "tema.json" ? 1 : a < b ? -1 : a > b ? 1 : 0));
  const cod = new TextEncoder();
  const partes: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [nome, dados] of lista) {
    const n = cod.encode(nome);
    const crc = crc32(dados);
    const loc = new Uint8Array(30 + n.length);
    const v = new DataView(loc.buffer);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true);
    v.setUint32(14, crc, true); v.setUint32(18, dados.length, true); v.setUint32(22, dados.length, true);
    v.setUint16(26, n.length, true); loc.set(n, 30);
    const cen = new Uint8Array(46 + n.length);
    const w = new DataView(cen.buffer);
    w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true);
    w.setUint32(16, crc, true); w.setUint32(20, dados.length, true); w.setUint32(24, dados.length, true);
    w.setUint16(28, n.length, true); w.setUint32(42, offset, true); cen.set(n, 46);
    partes.push(loc, dados);
    central.push(cen);
    offset += loc.length + dados.length;
  }
  const tamCentral = central.reduce((s, c) => s + c.length, 0);
  const fim = new Uint8Array(22);
  const f = new DataView(fim.buffer);
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, lista.length, true); f.setUint16(10, lista.length, true);
  f.setUint32(12, tamCentral, true); f.setUint32(16, offset, true);
  const total = offset + tamCentral + 22;
  const saida = new Uint8Array(total);
  let p = 0;
  for (const c of [...partes, ...central, fim]) { saida.set(c, p); p += c.length; }
  return saida;
}
