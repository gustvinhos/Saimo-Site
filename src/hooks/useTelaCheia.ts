import { useSyncExternalStore } from 'react';
import { EVENTOS_TELA_CHEIA, lugarDasCamadas } from '../utils/telaCheia';

function assinar(aviso: () => void): () => void {
  EVENTOS_TELA_CHEIA.forEach((e) => document.addEventListener(e, aviso));
  return () => EVENTOS_TELA_CHEIA.forEach((e) => document.removeEventListener(e, aviso));
}

/** O elemento em tela cheia que recebe camadas por cima (ver `lugarDasCamadas`), ou `null`. */
export function useElementoEmTelaCheia(): Element | null {
  return useSyncExternalStore(assinar, lugarDasCamadas, () => null);
}
