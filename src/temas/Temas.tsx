// /temas (galeria e envio) e /temas/admin (revisão do dono). API: SaimoConta/src/temas.ts.
import { abrirArquivoDeTema } from './arquivo';
import { useCallback, useEffect, useState } from 'react';
import { EntrarComEmail, useConta } from '../conta/ContaSaimo';
import { CONTA_API, estadoConta } from '../conta/conta';
import { Cabecalho, Rodape } from '../landing/Moldura';

interface Tema {
  id: string; chave?: string; nome: string; autor: string; descricao: string; versao: string; bytes: number;
  estrelas: number; votos: number; instalacoes: number; estado?: string; motivo?: string | null; de?: string; avisos?: string[];
}

async function api(rota: string, init: RequestInit = {}) {
  const token = estadoConta().token;
  const r = await fetch(CONTA_API + rota, { ...init, headers: { ...init.headers, ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error([j.mensagem || 'Não deu certo', ...(j.detalhes ?? [])].join('\n• '));
  }
  return r;
}

/** Capa e arquivo em revisão pedem a sessão: baixa e vira um endereço local. */
function Capa({ chave }: { chave: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let u = '';
    api(`/v1/temas/${chave}/capa`).then((r) => r.blob()).then((b) => { u = URL.createObjectURL(b); setUrl(u); }).catch(() => {});
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [chave]);
  return <img src={url || undefined} alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 10, background: '#111' }} />;
}

async function baixar(chave: string) {
  try {
    const b = await (await api(`/v1/temas/${chave}/arquivo`)).blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `${chave.replace('~revisao', '')}.saimo`;
    a.click();
  } catch (e) { alert((e as Error).message); }
}

const cartao: React.CSSProperties = { background: '#161b24', borderRadius: 14, padding: 12, display: 'grid', gap: 6, alignContent: 'start' };
const grade: React.CSSProperties = { display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' };

function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Cabecalho />
      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '96px 16px 48px', display: 'grid', gap: 20, color: '#fff' }}>{children}</main>
      <Rodape />
    </>
  );
}

const PEDIDO = 'Quero criar um tema para o Saimo TV. Leia o guia anexado, me pergunte cada ponto (nome, cores, fundo, textos, ícones, efeitos, imagens) e no final me entregue o arquivo .saimo.';

/** Testa um .saimo do aparelho aqui no site, sem enviar nada. */
function TestarArquivo() {
  const [aviso, setAviso] = useState('');
  return (
    <section style={cartao}>
      <h2>Testar um tema baixado</h2>
      <p>Escolha um arquivo <b>.saimo</b> do seu computador: o tema vale neste site na hora, sem enviar nada. Para voltar ao normal, use Ajustes › Temas.</p>
      <label className="ajustes-botao destaque" style={{ justifySelf: 'start', cursor: 'pointer' }}>
        Escolher arquivo .saimo
        <input type="file" accept=".saimo" style={{ display: 'none' }} onChange={(e) => {
          const f = e.target.files?.[0]; e.target.value = '';
          if (f) abrirArquivoDeTema(f).then(() => setAviso('Tema aplicado.')).catch((x) => setAviso((x as Error).message));
        }} />
      </label>
      <p style={{ opacity: 0.85 }}>Sem um tema à mão? Baixe o <b>Aurora Neon</b>, o tema oficial que usa quase tudo o que o formato permite (vídeo de aurora, cometa, vidro líquido, sons): <a href="/temas/aurora-neon.saimo" download="aurora-neon.saimo" style={{ color: '#4FE3D0', fontWeight: 700 }}>aurora-neon.saimo</a></p>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}

/** Passo a passo de quem vai criar um tema, com tudo para baixar. */
function ComoFazer() {
  const [copiado, setCopiado] = useState(false);
  return (
    <section style={cartao}>
      <h2>Como fazer um tema</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', background: 'rgba(79,227,208,.12)', border: '2px solid #4FE3D0', borderRadius: 14, padding: 16 }}>
        <div style={{ flex: '1 1 240px' }}>
          <b style={{ fontSize: 18 }}>Guia completo para a IA seguir</b><br />
          <span style={{ opacity: 0.85 }}>Tudo o que um tema pode mudar, em cada aparelho. Entregue este arquivo à sua IA.</span>
        </div>
        <a href="/temas/guia.md" download="saimo-temas-guia.md" style={{ background: '#4FE3D0', color: '#0B0E14', fontWeight: 700, padding: '12px 20px', borderRadius: 10, textDecoration: 'none' }}>Baixar o guia (.md)</a>
        <a href="/temas/guia.md" target="_blank" rel="noreferrer" style={{ border: '2px solid #4FE3D0', color: '#4FE3D0', fontWeight: 700, padding: '10px 18px', borderRadius: 10, textDecoration: 'none' }}>Ler no navegador</a>
      </div>
      <ol style={{ display: 'grid', gap: 10, paddingLeft: 20, lineHeight: 1.5 }}>
        <li><b>Baixe o guia</b> no destaque acima: ele ensina a IA tudo o que um tema pode mudar, em cada aparelho.</li>
        <li><b>Entregue o guia a uma IA</b> (Claude, ChatGPT, Gemini…) junto com este pedido:<br />
          <em>“{PEDIDO}”</em><br />
          <button className="ajustes-botao" onClick={() => navigator.clipboard.writeText(PEDIDO).then(() => setCopiado(true))}>{copiado ? 'Copiado' : 'Copiar pedido'}</button></li>
        <li><b>Responda às perguntas</b> e mande as imagens que quiser usar. Use só o que é seu ou tem uso livre.</li>
        <li><b>Receba o arquivo .saimo.</b> Se a IA não conseguir gerar o arquivo, peça a ela o <code>tema.json</code> e a lista de imagens, junte tudo numa pasta, compacte em ZIP (o <code>tema.json</code> na raiz) e troque o final do nome para <code>.saimo</code>.</li>
        <li><b>Teste no seu aparelho:</b> abra o arquivo no Saimo (TV Box, celular ou iPhone) ou envie para a TV pelo Saimo Connect.</li>
        <li><b>Envie abaixo.</b> Depois da revisão ele aparece na galeria para todos.</li>
      </ol>
      <p>Quer ver um pronto? <a href="/temas/exemplo-natal.saimo" download="Natal-Saimo.saimo">Baixar o tema de Natal</a> (é um ZIP: renomeie para .zip para olhar por dentro).</p>
    </section>
  );
}

export default function Temas() {
  const conta = useConta();
  const [temas, setTemas] = useState<Tema[]>([]);
  const [meus, setMeus] = useState<Tema[]>([]);
  const [admin, setAdmin] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [declaro, setDeclaro] = useState(false);
  const [aviso, setAviso] = useState('');

  const carregar = useCallback(() => {
    api('/v1/temas').then((r) => r.json()).then((j) => setTemas(j.temas)).catch(() => {});
    if (conta.token) api('/v1/temas/meus').then((r) => r.json()).then((j) => { setMeus(j.temas); setAdmin(j.admin); }).catch(() => {});
  }, [conta.token]);
  useEffect(carregar, [carregar]);

  const enviar = async () => {
    if (!arquivo) return;
    setAviso('Enviando…');
    const f = new FormData();
    f.set('tema', arquivo);
    f.set('declaro', declaro ? 'sim' : 'nao');
    try {
      await api('/v1/temas', { method: 'POST', body: f });
      setAviso('Enviado! Ele aparece na galeria depois da revisão.');
      carregar();
    } catch (e) { setAviso((e as Error).message); }
  };

  return (
    <Moldura>
      <h1>Temas do Saimo TV</h1>
      <p>Um tema muda cores, fundo, textos, ícones e efeitos do Saimo. Não precisa saber programar: uma IA monta o arquivo <b>.saimo</b> com você.</p>
      <ComoFazer />
      <TestarArquivo />
      {admin && <p><a href="/temas/admin">Revisar temas enviados</a></p>}
      <section style={cartao}>
        <h2>Enviar meu tema</h2>
        {!conta.token ? <EntrarComEmail texto="Entre com o seu e-mail para enviar." /> : (
          <>
            <input type="file" accept=".saimo" onChange={(e) => setArquivo(e.target.files?.[0] ?? null)} />
            <label><input type="checkbox" checked={declaro} onChange={(e) => setDeclaro(e.target.checked)} /> Este tema é meu, ou posso usar todas as imagens, fontes e sons.</label>
            <button className="ajustes-botao" disabled={!arquivo || !declaro} onClick={enviar}>Enviar para revisão</button>
          </>
        )}
        {aviso && <p style={{ whiteSpace: 'pre-line' }}>{aviso}</p>}
      </section>
      {meus.length > 0 && (
        <section>
          <h2>Meus envios</h2>
          {meus.map((t) => <p key={t.chave}>{t.nome} {t.versao}: <b>{t.estado}</b>{t.motivo ? ` (${t.motivo})` : ''}</p>)}
        </section>
      )}
      <h2>Galeria</h2>
      <div style={grade}>
        {temas.map((t) => (
          <article key={t.id} style={cartao}>
            <Capa chave={t.id} />
            <b>{t.nome}</b>
            <span>por {t.autor} · ★ {t.estrelas || '—'} ({t.votos}) · {Math.round(t.bytes / 1024)} KB</span>
            <span>{t.descricao}</span>
            <button className="ajustes-botao" onClick={() => baixar(t.id)}>Baixar .saimo</button>
          </article>
        ))}
        {!temas.length && <p>Ainda não há temas publicados.</p>}
      </div>
    </Moldura>
  );
}

export function TemasAdmin() {
  const conta = useConta();
  const [estado, setEstado] = useState('revisao');
  const [temas, setTemas] = useState<Tema[]>([]);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    if (!conta.token) return;
    api(`/v1/admin/temas?estado=${estado}`).then((r) => r.json()).then((j) => { setTemas(j.temas); setErro(''); })
      .catch((e) => { setTemas([]); setErro(e.message); });
  }, [conta.token, estado]);
  useEffect(carregar, [carregar]);

  const decidir = async (t: Tema, acao: string) => {
    const motivo = acao === 'aprovar' ? '' : prompt('Motivo (quem enviou vai ler):') ?? '';
    if (acao !== 'aprovar' && !motivo.trim()) return;
    try {
      await api(`/v1/admin/temas/${t.chave}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao, motivo }) });
      carregar();
    } catch (e) { alert((e as Error).message); }
  };

  return (
    <Moldura>
      <h1>Revisão de temas</h1>
      {!conta.token && <EntrarComEmail texto="Entre com o e-mail de administrador." />}
      <p>
        {['revisao', 'publicado', 'recusado', 'removido'].map((e) => (
          <button key={e} className="ajustes-botao" style={{ marginRight: 8, opacity: e === estado ? 1 : 0.6 }} onClick={() => setEstado(e)}>{e}</button>
        ))}
      </p>
      {erro && <p>{erro}</p>}
      <div style={grade}>
        {temas.map((t) => (
          <article key={t.chave} style={cartao}>
            <Capa chave={t.chave!} />
            <b>{t.nome} {t.versao}</b>
            <span>por {t.autor}{t.de ? ` · ${t.de}` : ''} · {Math.round(t.bytes / 1024)} KB</span>
            <span>{t.descricao}</span>
            {t.avisos?.map((a) => <small key={a}>⚠ {a}</small>)}
            <button className="ajustes-botao" onClick={() => baixar(t.chave!)}>Baixar para testar</button>
            {estado === 'revisao' && <button className="ajustes-botao" onClick={() => decidir(t, 'aprovar')}>Aprovar</button>}
            {estado === 'revisao' && <button className="ajustes-botao" onClick={() => decidir(t, 'recusar')}>Recusar</button>}
            {estado === 'publicado' && <button className="ajustes-botao" onClick={() => decidir(t, 'remover')}>Tirar do ar</button>}
          </article>
        ))}
        {!temas.length && !erro && <p>Nada aqui.</p>}
      </div>
    </Moldura>
  );
}
