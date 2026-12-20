/**
 * Verificar conexão (contrato: SaimoPlayer/docs/verificar-conexao.md), do site e
 * das TVs Samsung/LG. No navegador não dá para saber de proxy/VPN, e a hora vem
 * do corpo do `cdn-cgi/trace` (o cabeçalho Date não é exposto).
 */
export interface LinhaConexao { ok: boolean | null; texto: string; }
export interface RelatorioConexao { veredito: string; linhas: LinhaConexao[]; }

type Pedir = (url: string, bases: string[], init?: RequestInit) => Promise<{ ok: boolean; status: number }>;

function comLimite<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((ok, falha) => {
    const t = setTimeout(() => falha(new Error('tempo')), ms);
    p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); falha(e); });
  });
}

async function nomeExiste(host: string): Promise<boolean> {
  try {
    const r = await comLimite(fetch(`https://1.1.1.1/dns-query?name=${host}&type=A`, { headers: { accept: 'application/dns-json' } }), 8000);
    const j = await r.json();
    return Array.isArray(j.Answer) && j.Answer.length > 0;
  } catch { return false; }
}

export async function verificarConexao(
  canais: string, filmes: string, pedirLista: Pedir, andamento: (texto: string) => void,
): Promise<RelatorioConexao> {
  const linhas: LinhaConexao[] = [];
  let problemas = 0;
  const ok = (texto: string) => linhas.push({ ok: true, texto });
  const falha = (texto: string) => { problemas++; linhas.push({ ok: false, texto }); };

  andamento('Testando a internet…');
  let hora = 0;
  try {
    const r = await comLimite(fetch(`https://cloudflare.com/cdn-cgi/trace?${Date.now()}`, { cache: 'no-store' }), 10000);
    hora = Number((/^ts=(\d+)/m.exec(await r.text()) || [])[1] || 0) * 1000;
  } catch { /* sem a hora: segue pelo teste simples */ }
  let temInternet = hora > 0;
  if (!temInternet) {
    try {
      await comLimite(fetch('https://cp.cloudflare.com/generate_204', { mode: 'no-cors', cache: 'no-store' }), 10000);
      temInternet = true;
    } catch { temInternet = false; }
  }
  if (temInternet) ok('Internet: funcionando');
  else falha('Internet: sem resposta. Confira o Wi-Fi, o roteador e a data do aparelho.');
  if (hora) {
    if (Math.abs(hora - Date.now()) > 5 * 60000) falha('Data e hora: o relógio do aparelho está errado. Ligue data e hora automáticas.');
    else ok('Data e hora');
  }

  andamento('Testando o servidor do Saimo…');
  let servidor = true;
  try {
    await comLimite(fetch('https://conta.saimo-tv.com.br/', { mode: 'no-cors', cache: 'no-store' }), 12000);
    ok('Servidor do Saimo (login e sincronia)');
  } catch {
    servidor = false;
    falha('Servidor do Saimo: sem resposta. Pode ser bloqueio do provedor ou do roteador.');
  }

  for (const [nome, base, arquivo] of [['Lista de canais', canais, 'catalogo.txt'], ['Lista de filmes e séries', filmes, 'indice.txt']]) {
    if (!base) { linhas.push({ ok: null, texto: `${nome}: não configurada` }); continue; }
    andamento(`Testando: ${nome.toLowerCase()}…`);
    const raiz = base.endsWith('/') ? base : base + '/';
    try {
      let r = await comLimite(pedirLista(raiz + arquivo, [raiz], { cache: 'no-store' }), 15000);
      if (!r.ok) r = await comLimite(pedirLista(raiz + 'c/k', [raiz], { cache: 'no-store' }), 15000);
      if (r.ok) ok(nome);
      else if (r.status === 404) falha(`${nome}: endereço errado (nada encontrado nele).`);
      else if (r.status === 403 || r.status === 451) falha(`${nome}: acesso bloqueado (código ${r.status}).`);
      else falha(`${nome}: o servidor respondeu com erro ${r.status}.`);
    } catch {
      falha(`${nome}: sem resposta (endereço errado ou bloqueio na rede).`);
    }
  }

  andamento('Testando o DNS…');
  if (servidor) ok('DNS da rede');
  else if (temInternet && await nomeExiste('conta.saimo-tv.com.br'))
    falha('DNS ou rede: o provedor ou o roteador está bloqueando. Use o DNS 1.1.1.1 ou 8.8.8.8, ou teste outra internet.');

  andamento('Medindo a velocidade…');
  try {
    const inicio = Date.now();
    const r = await comLimite(fetch('https://speed.cloudflare.com/__down?bytes=2000000', { cache: 'no-store' }), 30000);
    const bytes = (await comLimite(r.arrayBuffer(), 30000)).byteLength;
    const mbps = Math.round(bytes * 8 / Math.max(1, Date.now() - inicio) / 100) / 10;
    if (mbps >= 8) ok(`Velocidade: ${mbps} Mbps`);
    else if (mbps >= 3) falha(`Velocidade: ${mbps} Mbps. Vídeos em HD podem travar.`);
    else falha(`Velocidade: ${mbps} Mbps. Os vídeos vão travar.`);
  } catch { falha('Velocidade: não consegui medir'); }

  const veredito = problemas === 0 ? 'Tudo certo: o app pode ser usado 100%'
    : problemas === 1 ? '1 problema encontrado' : `${problemas} problemas encontrados`;
  return { veredito, linhas };
}
