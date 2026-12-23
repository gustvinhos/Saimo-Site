import { useState, useMemo, useRef, useEffect, useCallback, useSyncExternalStore, memo } from 'react';
import { aoMudarPaineis, paineisAoVivo } from '../temas/aovivo';
import { useElementoEmTelaCheia } from '../hooks/useTelaCheia';
import type { Channel } from '../types/channel';
import { categoryOrder } from '../data/categorias';
import { ChannelIcon } from './ChannelIcon';
import { getCurrentProgram, onEPGUpdate } from '../services/epgService';
import { escolherLista, type OpcaoDeLista } from '../utils/filtroDeLista';
import './PainelDeCanais.css';

interface PainelDeCanaisProps {
  channels: Channel[];
  /** Listas que a pessoa pode escolher; vazio quando só há uma. */
  seletorDeLista?: { opcoes: OpcaoDeLista[]; escolha: string };
  activeChannelId: string | null;
  favorites: string[];
  isOpen: boolean;
  onClose: () => void;
  onSelectChannel: (channel: Channel) => void;
  onToggleFavorite: (channelId: string) => void;
  onSelectVariant?: (channel: Channel, variantIndex: number) => void;
  onOpenOtherScreen?: (channel: Channel) => void;
  isMultiScreen?: boolean;
  isMobileInline?: boolean;
  activeSide?: 'primary' | 'secondary';
  onSelectSide?: (side: 'primary' | 'secondary') => void;
  hasSecondChannel?: boolean;
}

interface LinhaDeCanalProps {
  channel: Channel;
  numero: number;
  noAr: boolean;
  isFav: boolean;
  onSelect: () => void;
  onToggleFav: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent, channel: Channel) => void;
}

const LinhaDeCanal = memo(function LinhaDeCanal({
  channel,
  numero,
  noAr,
  isFav,
  onSelect,
  onToggleFav,
  onContextMenu,
}: LinhaDeCanalProps) {
  const [prog, setProg] = useState(() => getCurrentProgram(channel.id));

  useEffect(() => {
    const atualizar = () => setProg(getCurrentProgram(channel.id));
    const unsub = onEPGUpdate(atualizar);
    return () => unsub();
  }, [channel.id]);

  const current = prog?.current;
  const progress = prog?.progress ?? 0;

  return (
    <div
      className={`painel-linha-canal ${noAr ? 'no-ar' : ''}`}
      onClick={onSelect}
      onContextMenu={(e) => onContextMenu(e, channel)}
      role="button"
      tabIndex={0}
      data-channel-id={channel.id}
    >
      <span className={`painel-canal-numero ${noAr ? 'no-ar' : ''}`}>
        {numero}
      </span>

      <span className="canal-icone-do-painel"><ChannelIcon channel={channel} size={46} /></span>

      <div className="painel-canal-info">
        <span className="painel-canal-grupo">{channel.category}</span>
        <span className="painel-canal-nome" title={channel.name}>
          {channel.name}
        </span>
        {current && (
          <>
            <span className="painel-canal-programa" title={current.title}>
              {current.title}
            </span>
            <div className="painel-canal-progresso-trilho">
              <div
                className="painel-canal-progresso-barra"
                style={{ width: `${Math.min(100, Math.max(0, Math.round(progress)))}%` }}
              />
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        className={`painel-btn-estrela ${isFav ? 'favorito' : ''}`}
        onClick={onToggleFav}
        title={isFav ? 'Remover dos favoritos' : 'Favoritar'}
        aria-label="Favorito"
      >
        <svg viewBox="0 0 24 24" fill={isFav ? '#facc15' : 'none'} stroke={isFav ? '#facc15' : 'currentColor'} strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </button>
    </div>
  );
});

/**
 * O tema só monta painéis em janela larga; estreita, fica a lista de sempre. Em
 * tela cheia também: o vídeo ocupa tudo, sem a moldura que os painéis esperam.
 */
function usePaineis() {
  const tema = useSyncExternalStore(aoMudarPaineis, paineisAoVivo);
  const larga = useSyncExternalStore((f) => { window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, () => window.innerWidth > 768);
  const emTelaCheia = !!useElementoEmTelaCheia();
  return larga && !emTelaCheia ? tema : null;
}

const hora = (d: Date) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Painel da programação do canal no ar. */
function Programacao({ channel, numero }: { channel?: Channel; numero: number | null }) {
  const [ms, setMs] = useState(() => Date.now());
  useEffect(() => {
    const f = () => setMs(Date.now());
    const tirar = onEPGUpdate(f);
    const relogio = window.setInterval(f, 30_000);
    return () => { tirar(); window.clearInterval(relogio); };
  }, []);
  if (!channel) return <div className="pav-programa"><div className="p">Selecione um canal</div></div>;
  const p = getCurrentProgram(channel.id);
  const agora = p?.current;
  return (
    <div className="pav-programa">
      <div className="c">{numero}  {channel.name}</div>
      <div className="p">{agora ? agora.title : 'Sem programação disponível'}</div>
      {agora && (
        <>
          <div className="u"><div style={{ width: `${Math.min(100, Math.max(0, Math.round(p?.progress ?? 0)))}%` }} /></div>
          <div className="h">{hora(agora.startTime)} – {hora(agora.endTime)}{`  ·  faltam ${Math.max(0, Math.ceil((agora.endTime.getTime() - ms) / 60000))} min`}</div>
        </>
      )}
      {p?.next && <div className="h">A seguir: {p.next.title}</div>}
      <div className="pav-pe"><b>GUIA DE PROGRAMAÇÃO · EPG</b><div className="pav-dica">Clique num canal para assistir · Esc tela cheia</div></div>
    </div>
  );
}

export const PainelDeCanais = memo(function PainelDeCanais({
  channels,
  seletorDeLista,
  activeChannelId,
  favorites,
  isOpen,
  onClose,
  onSelectChannel,
  onToggleFavorite,
  onSelectVariant,
  onOpenOtherScreen,
  isMultiScreen = false,
  isMobileInline = false,
  activeSide = 'primary',
  onSelectSide,
  hasSecondChannel = true,
}: PainelDeCanaisProps) {
  const paineis = usePaineis();
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todos');
  const [menuContexto, setMenuContexto] = useState<{ x: number; y: number; channel: Channel } | null>(null);

  const listaRef = useRef<HTMLDivElement>(null);
  const buscaRef = useRef<HTMLInputElement>(null);

  // Mapeamento de números 1-indexed dos canais
  const numeros = useMemo(() => {
    const mapa = new Map<string, number>();
    channels.forEach((c, idx) => {
      mapa.set(c.id, idx + 1);
    });
    return mapa;
  }, [channels]);

  const activeChannelIndex = useMemo(() => {
    if (!activeChannelId) return null;
    return numeros.get(activeChannelId) ?? null;
  }, [activeChannelId, numeros]);

  // O menu e o vídeo mudam de lugar enquanto os painéis estão abertos.
  const emPaineis = !!paineis && isOpen && !isMobileInline;
  useEffect(() => {
    if (!emPaineis) return;
    document.body.classList.add('com-paineis');
    return () => document.body.classList.remove('com-paineis');
  }, [emPaineis]);

  // Fecha no Esc
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isMobileInline) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isMobileInline, onClose]);

  // Scroll até o canal ativo ao abrir
  useEffect(() => {
    if ((isOpen || isMobileInline) && activeChannelId && listaRef.current) {
      setTimeout(() => {
        const el = listaRef.current?.querySelector(`[data-channel-id="${activeChannelId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  }, [isOpen, isMobileInline, activeChannelId]);

  // Fecha menu de contexto ao clicar fora
  useEffect(() => {
    const handleOutsideClick = () => setMenuContexto(null);
    if (menuContexto) {
      window.addEventListener('click', handleOutsideClick);
      return () => window.removeEventListener('click', handleOutsideClick);
    }
  }, [menuContexto]);

  const handleContextMenu = useCallback((e: React.MouseEvent, channel: Channel) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuContexto({
      x: Math.min(e.clientX, window.innerWidth - 240),
      y: Math.min(e.clientY, window.innerHeight - 200),
      channel,
    });
  }, []);

  // Categorias disponíveis
  const categorias = useMemo(() => {
    const set = new Set<string>();
    channels.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    const ordenadas = categoryOrder.filter((cat) => set.has(cat));
    const extras = [...set].filter((cat) => !categoryOrder.includes(cat)).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return ['Todos', 'Favoritos', ...ordenadas, ...extras];
  }, [channels]);

  // Canais filtrados e agrupados
  const canaisFiltrados = useMemo(() => {
    let result = channels;

    if (categoriaAtiva === 'Favoritos') {
      result = result.filter((ch) => favorites.includes(ch.id));
    } else if (categoriaAtiva !== 'Todos') {
      result = result.filter((ch) => ch.category === categoriaAtiva);
    }

    if (busca.trim()) {
      const q = busca.toLowerCase();
      result = result.filter(
        (ch) => ch.name.toLowerCase().includes(q) || ch.category?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [channels, categoriaAtiva, busca, favorites]);

  const CHUNK_SIZE = 40;

  // Lazy Loading / Renderização progressiva para não travar Smart TVs fracas
  const [renderLimit, setRenderLimit] = useState<number>(() => {
    if (activeChannelId) {
      const idx = channels.findIndex((c) => c.id === activeChannelId);
      if (idx >= 0) return Math.min(channels.length, Math.max(CHUNK_SIZE, idx + 15));
    }
    return CHUNK_SIZE;
  });

  // Reseta ou ajusta limite ao mudar categoria ou busca
  useEffect(() => {
    if (activeChannelId && categoriaAtiva === 'Todos' && !busca.trim()) {
      const idx = channels.findIndex((c) => c.id === activeChannelId);
      if (idx >= 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- volta ao começo quando a lista muda
        setRenderLimit(Math.min(channels.length, Math.max(CHUNK_SIZE, idx + 15)));
        return;
      }
    }
    setRenderLimit(CHUNK_SIZE);
  }, [categoriaAtiva, busca, activeChannelId, channels]);

  const carregarMais = useCallback(() => {
    setRenderLimit((prev) => {
      if (prev >= canaisFiltrados.length) return prev;
      return Math.min(canaisFiltrados.length, prev + CHUNK_SIZE);
    });
  }, [canaisFiltrados.length]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      if (el.scrollHeight - (el.scrollTop + el.clientHeight) < 450) {
        carregarMais();
      }
    },
    [carregarMais]
  );

  const sentinelaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinela = sentinelaRef.current;
    if (!sentinela || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          carregarMais();
        }
      },
      { root: listaRef.current, rootMargin: '350px' }
    );

    observer.observe(sentinela);
    return () => observer.disconnect();
  }, [carregarMais, canaisFiltrados.length, renderLimit]);

  // Canais realmente desenhados no DOM nesta rodada
  const canaisVisiveis = useMemo(() => {
    if (canaisFiltrados.length <= renderLimit) return canaisFiltrados;
    return canaisFiltrados.slice(0, renderLimit);
  }, [canaisFiltrados, renderLimit]);

  const grupos = useMemo(() => {
    if (categoriaAtiva !== 'Todos' && categoriaAtiva !== 'Favoritos') {
      return [{ categoria: categoriaAtiva, canais: canaisVisiveis }];
    }
    const mapa = new Map<string, Channel[]>();
    canaisVisiveis.forEach((c) => {
      const cat = c.category || 'Outros';
      const arr = mapa.get(cat) || [];
      arr.push(c);
      mapa.set(cat, arr);
    });

    const out: { categoria: string; canais: Channel[] }[] = [];
    categoryOrder.forEach((cat) => {
      const list = mapa.get(cat);
      if (list && list.length > 0) {
        out.push({ categoria: cat, canais: list });
        mapa.delete(cat);
      }
    });

    const restantes = [...mapa.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    restantes.forEach((cat) => {
      const list = mapa.get(cat);
      if (list && list.length > 0) out.push({ categoria: cat, canais: list });
    });

    return out;
  }, [canaisVisiveis, categoriaAtiva]);

  const handleCategoryClick = (cat: string) => {
    setCategoriaAtiva(cat);
    if (cat === 'Todos' || cat === 'Favoritos') {
      listaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const header = listaRef.current?.querySelector(`[data-cat-header="${cat}"]`);
        if (header) {
          header.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
    }
  };

  if (!isOpen && !isMobileInline) return null;

  // Topo do painel
  const topo = (
      <div className="painel-topo">
        <h2 className="painel-titulo">{paineis && !isMobileInline ? 'Todos os canais' : 'Canais'}</h2>
        <div className="painel-topo-direita">
          {(activeChannelIndex !== null || (paineis && !isMobileInline)) && (
            <span className="painel-numero-ativo">{paineis && !isMobileInline ? canaisFiltrados.length : activeChannelIndex}</span>
          )}
          <span className="painel-contagem-total">{channels.length}</span>
          {!isMobileInline && (
            <button
              type="button"
              className="painel-btn-fechar"
              onClick={onClose}
              title="Fechar a lista (Esc)"
              aria-label="Fechar"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
  );
  // Seletor de Tela quando em Multi-Tela
  const telas = isMultiScreen && onSelectSide && (
        <div className="painel-seletor-tela" role="tablist" aria-label="Escolher tela para o canal">
          <button
            type="button"
            className={`painel-btn-tela ${activeSide === 'primary' ? 'ativo' : ''}`}
            onClick={() => onSelectSide('primary')}
            title="Escolher canal para a Tela 1"
          >
            <span className="painel-tela-ponto" />
            <span>Tela 1</span>
          </button>
          <button
            type="button"
            className={`painel-btn-tela ${activeSide === 'secondary' ? 'ativo' : ''}`}
            onClick={() => onSelectSide('secondary')}
            title="Escolher canal para a Tela 2"
          >
            <span className="painel-tela-ponto" />
            <span>Tela 2</span>
            {!hasSecondChannel && <span className="painel-tela-aviso">escolha</span>}
          </button>
        </div>
      );
  // Caixa de Busca
  const caixaDeBusca = (
      <div className="painel-busca-box">
        <svg className="painel-busca-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          ref={buscaRef}
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar canal"
          className="painel-busca-input"
        />
        {busca && (
          <button
            type="button"
            className="painel-busca-limpar"
            onClick={() => { setBusca(''); buscaRef.current?.focus(); }}
            title="Limpar busca"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" opacity="0.3" />
              <path d="m15 9-6 6M9 9l6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
  );
  // Pílulas de Categoria horizontais
  const pilulas = (
      <div className="painel-pilulas-scroll">
        {seletorDeLista && seletorDeLista.opcoes.length > 0 && (
          <select
            className="painel-pilula painel-lista-select"
            aria-label="Canais de qual lista"
            value={seletorDeLista.escolha}
            onChange={(e) => escolherLista(e.target.value)}
          >
            <option value="">Lista: Todas</option>
            {seletorDeLista.opcoes.map((o) => <option key={o.id} value={o.id}>Lista: {o.nome}</option>)}
          </select>
        )}
        {categorias.map((cat) => {
          const ativa = categoriaAtiva === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`painel-pilula ${ativa ? 'ativa' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </button>
          );
        })}
      </div>
  );
  // Lista de Canais com grupos
  const lista = (
      <div className="painel-lista-rolagem" ref={listaRef} onScroll={handleScroll}>
        {grupos.length === 0 ? (
          <div className="painel-vazio">Nenhum canal encontrado</div>
        ) : (
          grupos.map((grupo) => (
            <div key={grupo.categoria} className="painel-grupo-secao">
              <div className="painel-grupo-titulo" data-cat-header={grupo.categoria}>
                {grupo.categoria.toUpperCase()}
              </div>
              <div className="painel-grupo-linhas">
                {grupo.canais.map((c) => (
                  <LinhaDeCanal
                    key={c.id}
                    channel={c}
                    numero={numeros.get(c.id) || 0}
                    noAr={c.id === activeChannelId}
                    isFav={favorites.includes(c.id)}
                    onSelect={() => onSelectChannel(c)}
                    onToggleFav={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(c.id);
                    }}
                    onContextMenu={handleContextMenu}
                  />
                ))}
              </div>
            </div>
          ))
        )}
        {canaisVisiveis.length < canaisFiltrados.length && (
          <div ref={sentinelaRef} className="painel-carregando-mais">
            <span>Carregando mais canais…</span>
          </div>
        )}
      </div>
  );
  // Rodapé explicativo
  const rodape = (
      <div className="painel-rodape">
        Clique assiste · botão direito: fontes e favoritos · ⌘↑ ⌘↓ trocam de canal
      </div>
  );
  // Menu de Contexto (botão direito)
  const contexto = menuContexto && (
        <div
          className="painel-menu-contexto"
          style={{ top: menuContexto.y, left: menuContexto.x }}
          onClick={(e) => e.stopPropagation()}
        >
          {menuContexto.channel.sources && menuContexto.channel.sources.length > 1 && (
            <div className="painel-menu-item-com-submenu">
              <div className="painel-menu-item">
                <span>Escolher Fonte</span>
                <span className="painel-menu-seta">›</span>
              </div>
              <div className="painel-submenu">
                {menuContexto.channel.sources.map((src, sIdx) => {
                  // Sem o servidor: só o nome/número e a qualidade.
                  const rotulo = [
                    src.name || `Fonte ${sIdx + 1}`,
                    src.quality && src.quality !== 'Qualidade não informada' ? src.quality : null,
                  ].filter(Boolean).join(' · ');

                  return (
                    <button
                      key={src.url + sIdx}
                      className="painel-submenu-item"
                      onClick={() => {
                        onSelectVariant?.(menuContexto.channel, sIdx);
                        setMenuContexto(null);
                      }}
                    >
                      {rotulo}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            className="painel-menu-item"
            onClick={() => {
              onToggleFavorite(menuContexto.channel.id);
              setMenuContexto(null);
            }}
          >
            {favorites.includes(menuContexto.channel.id) ? 'Remover dos favoritos' : 'Favoritar'}
          </button>

          {isMultiScreen && onOpenOtherScreen && (
            <button
              className="painel-menu-item"
              onClick={() => {
                onOpenOtherScreen(menuContexto.channel);
                setMenuContexto(null);
              }}
            >
              {activeSide === 'secondary' ? 'Abrir na Tela 1' : 'Abrir na Tela 2'}
            </button>
          )}
        </div>
      );

  // Tema com o Ao vivo em painéis: categorias, canais e programação em caixas separadas.
  if (paineis && !isMobileInline) {
    return (
      <aside className="painel-de-canais-container em-paineis" aria-label="Painel de Canais" onClick={(e) => e.stopPropagation()}>
        {paineis.paineis.categorias && (
          <div className="pav-categorias">
            <div className="pav-tit">TV AO VIVO</div>
            <div className="pav-sub">Categorias</div>
            {pilulas}
            <div className="pav-dica">Clique escolhe · Esc fecha</div>
          </div>
        )}
        <div className="pav-canais">{topo}{telas}{caixaDeBusca}{lista}{rodape}</div>
        {paineis.paineis.programa && <Programacao channel={channels.find((c) => c.id === activeChannelId)} numero={activeChannelIndex} />}
        {contexto}
      </aside>
    );
  }

  return (
    <aside
      className={`painel-de-canais-container ${isMobileInline ? 'mobile-inline' : ''}`}
      aria-label="Painel de Canais"
      onClick={(e) => e.stopPropagation()}
    >
      {topo}
      {telas}
      {caixaDeBusca}
      {pilulas}
      {lista}
      {rodape}
      {contexto}
    </aside>
  );
});
