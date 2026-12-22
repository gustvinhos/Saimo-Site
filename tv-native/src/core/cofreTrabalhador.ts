/** Abre uma lista cifrada fora da linha da tela (ver `cofre.ts`). */
import { abrirArquivo, deUtf8 } from './cofreCifra';

const eu = self as unknown as { onmessage: (e: MessageEvent) => void; postMessage: (m: unknown) => void };

eu.onmessage = (e) => {
  const { n, dados, nomes, caminho, bytes } = e.data;
  let texto: string | null = null;
  try {
    const claro = abrirArquivo({ dados, nomes }, caminho, bytes);
    texto = claro && deUtf8(claro);
  } catch { /* vai como null: arquivo alterado ou incompleto */ }
  eu.postMessage({ n, texto });
};
