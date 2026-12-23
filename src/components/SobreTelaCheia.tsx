import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useElementoEmTelaCheia } from '../hooks/useTelaCheia';
import './SobreTelaCheia.css';

/**
 * Em tela cheia o navegador só desenha o elemento que está nela e o que há
 * dentro dele. Painel de canais, guia e avisos são irmãos do player na página:
 * abriam, mas ninguém via. Aqui eles vão para dentro do elemento em tela cheia
 * enquanto ela durar, e ficam no lugar de sempre fora dela.
 */
export function SobreTelaCheia({ children }: { children: ReactNode }) {
  const alvo = useElementoEmTelaCheia();
  if (!alvo) return <>{children}</>;
  return createPortal(<div className="sobre-tela-cheia">{children}</div>, alvo);
}
