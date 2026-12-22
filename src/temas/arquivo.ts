// Só no site: abrir um `.saimo` do aparelho, sem passar pela galeria.
import { lerZip } from './pacote/zip';
import { resolver } from './pacote/resolver';
import { validarSaimo } from './pacote/validar';
import catalogo from './textos.json';
import { aplicar } from './tela';

const TIPOS: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', ttf: 'font/ttf', otf: 'font/otf', m4a: 'audio/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };

export async function abrirArquivoDeTema(f: File): Promise<void> {
  const bytes = new Uint8Array(await f.arrayBuffer());
  const v = await validarSaimo(bytes, {});
  if (!v.ok) throw new Error(v.erros.slice(0, 3).map((e) => e.msg).join(' · '));
  const arquivos = await lerZip(bytes);
  const tema = resolver(v.tema, { app: 'site', tela: 'inicio' });
  const urls: Record<string, string> = {};
  for (const [nome, dados] of arquivos) {
    const tipo = TIPOS[nome.slice(nome.lastIndexOf('.') + 1).toLowerCase()];
    if (!tipo || nome.startsWith('previa/')) continue;
    // data: para o tema continuar depois de recarregar a página.
    urls[nome] = await new Promise<string>((ok) => {
      const r = new FileReader();
      r.onload = () => ok(r.result as string);
      r.readAsDataURL(new Blob([dados as BlobPart], { type: tipo }));
    });
  }
  const chaves = (catalogo as unknown as { chaves: Record<string, { padrao?: string }> }).chaves;
  const padroes: Record<string, string> = {};
  for (const k of Object.keys(tema.textos)) if (chaves[k]?.padrao) padroes[k] = chaves[k].padrao!;
  aplicar({ id: 'arquivo:' + tema.id, versao: String((v.tema as { versao?: string } | undefined)?.versao ?? ''), tema, padroes, urls });
}
