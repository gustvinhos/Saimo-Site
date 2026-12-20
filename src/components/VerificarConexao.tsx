/** Botão "Verificar conexão" e o relatório, no fim dos Ajustes. */
import { useState } from 'react';
import { verificarConexao, type RelatorioConexao } from '../services/verificarConexao';
import { fetchDeLista } from '../services/cofre';
import { linkCanais, linkFilmes } from '../services/listas';

export function VerificarConexao() {
  const [andamento, setAndamento] = useState('');
  const [relatorio, setRelatorio] = useState<RelatorioConexao | null>(null);
  const rodar = async () => {
    setRelatorio(null);
    setAndamento('Aguarde…');
    setRelatorio(await verificarConexao(linkCanais(), linkFilmes(), fetchDeLista, setAndamento));
    setAndamento('');
  };
  return (
    <section className="ajustes-bloco" id="verificar-conexao">
      <h2>Verificar conexão</h2>
      <p className="ajustes-dica">Internet, servidor, DNS, bloqueios e velocidade.</p>
      <div className="ajustes-botoes">
        <button type="button" className="ajustes-botao" disabled={!!andamento} onClick={rodar}>
          {andamento || (relatorio ? 'Testar de novo' : 'Verificar conexão')}
        </button>
      </div>
      {relatorio && (
        <div role="status">
          <p><strong>{relatorio.veredito}</strong></p>
          {relatorio.linhas.map((l) => (
            <p key={l.texto} className="ajustes-dica" style={{ whiteSpace: 'pre-line' }}>{l.ok === null ? '– ' : l.ok ? '✓ ' : '✗ '}{l.texto}</p>
          ))}
        </div>
      )}
    </section>
  );
}
