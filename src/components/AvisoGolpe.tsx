/** Aviso de que o Saimo não cobra nada: aparece só na raiz do site ("/"). */
import { useLocation } from 'react-router-dom';
import './AvisoGolpe.css';

export function AvisoGolpe() {
  if (useLocation().pathname !== '/') return null;
  return (
    <aside className="aviso-golpe" role="note" aria-label="Aviso de golpe">
      <strong>⚠️ O Saimo TV é 100% gratuito: não tem mensalidade nem cobrança.</strong>
      <span>
        Se alguém está cobrando para instalar o app ou para passar lista, não tem nada a ver com o projeto.
        A chance de ser golpe é de 100%. Não pague.
      </span>
    </aside>
  );
}
