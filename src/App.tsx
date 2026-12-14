import { useCallback, useEffect, useState } from 'react';
import { BuscaGlobalModal } from './components/BuscaGlobalModal';
import { Layout } from './components/Layout';
import { ReferenciaDrawer } from './components/ReferenciaDrawer';
import { type EntradaReferencia, resolverAncora } from './lib/ancoras';
import { PAGINAS_VALIDAS, type PaginaId } from './lib/relacoes';
import { AssentamentosPage } from './pages/AssentamentosPage';
import { AtividadesPage } from './pages/AtividadesPage';
import { CriacaoEvolucaoPage } from './pages/CriacaoEvolucaoPage';
import { EstruturasPage } from './pages/EstruturasPage';
import { EventosPage } from './pages/EventosPage';
import { LiderancaPage } from './pages/LiderancaPage';
import { RegrasGeraisPage } from './pages/RegrasGeraisPage';
import { TabelasPage } from './pages/TabelasPage';
import { TalentosPage } from './pages/TalentosPage';
import { TurnoPage } from './pages/TurnoPage';

function lerPaginaDoHash(): PaginaId {
  const limpo = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
  if ((PAGINAS_VALIDAS as readonly string[]).includes(limpo)) {
    return limpo as PaginaId;
  }
  return 'inicio';
}

export default function App() {
  const [pagina, setPagina] = useState<PaginaId>(() => lerPaginaDoHash());
  const [temaEscuro, setTemaEscuro] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark'),
  );
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [historicoDrawer, setHistoricoDrawer] = useState<EntradaReferencia[]>([]);
  const [periciaPreset, setPericiaPreset] = useState<string | null>(null);

  // Sincroniza navegação com hash da URL (100% compatível com GitHub Pages)
  useEffect(() => {
    const onHashChange = () => setPagina(lerPaginaDoHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navegarPara = useCallback((destino: PaginaId, ancoraScroll?: string) => {
    setPagina(destino);
    const novoHash = `#/${destino}`;
    if (window.location.hash !== novoHash) {
      window.location.hash = novoHash;
    }
    if (ancoraScroll) {
      setTimeout(() => {
        const el = document.getElementById(ancoraScroll);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const alternarTema = useCallback(() => {
    setTemaEscuro((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('vk-tema', next ? 'dark' : 'light');
      } catch {}
      return next;
    });
  }, []);

  // Atalho global Ctrl+K / Cmd+K (e Esc para fechar drawer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setBuscaAberta((v) => !v);
      } else if (e.key === 'Escape' && historicoDrawer.length > 0 && !buscaAberta) {
        setHistoricoDrawer([]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [historicoDrawer.length, buscaAberta]);

  const abrirAncora = useCallback(
    (ancora: string) => {
      const resolvida = resolverAncora(ancora);
      if (resolvida) {
        setHistoricoDrawer((prev) => {
          const topo = prev[prev.length - 1];
          if (topo && topo.titulo === resolvida.titulo && topo.tipo === resolvida.tipo) {
            return prev;
          }
          return [...prev, resolvida];
        });
      }
    },
    [],
  );

  const irParaAtividadesPericia = useCallback(
    (pericia: string) => {
      setPericiaPreset(pericia);
      navegarPara('atividades');
    },
    [navegarPara],
  );

  const renderPagina = () => {
    switch (pagina) {
      case 'inicio':
        return <CriacaoEvolucaoPage onAbrirAncora={abrirAncora} />;
      case 'lideranca':
        return (
          <LiderancaPage
            onAbrirAncora={abrirAncora}
            onIrParaAtividadesPericia={irParaAtividadesPericia}
          />
        );
      case 'atividades':
        return (
          <AtividadesPage
            onAbrirAncora={abrirAncora}
            periciaInicial={periciaPreset}
            onConsumirPericiaInicial={() => setPericiaPreset(null)}
          />
        );
      case 'talentos':
        return <TalentosPage onAbrirAncora={abrirAncora} />;
      case 'estruturas':
        return <EstruturasPage onAbrirAncora={abrirAncora} />;
      case 'turno':
        return <TurnoPage onAbrirAncora={abrirAncora} />;
      case 'regras':
        return <RegrasGeraisPage onAbrirAncora={abrirAncora} />;
      case 'assentamentos':
        return <AssentamentosPage onAbrirAncora={abrirAncora} />;
      case 'eventos':
        return <EventosPage onAbrirAncora={abrirAncora} />;
      case 'tabelas':
        return <TabelasPage onAbrirAncora={abrirAncora} />;
    }
  };

  return (
    <>
      <Layout
        paginaAtual={pagina}
        onNavegar={(p) => navegarPara(p)}
        temaEscuro={temaEscuro}
        onAlternarTema={alternarTema}
        onAbrirBusca={() => setBuscaAberta(true)}
      >
        {renderPagina()}
      </Layout>

      <BuscaGlobalModal
        aberto={buscaAberta}
        onFechar={() => setBuscaAberta(false)}
        onAbrirAncora={abrirAncora}
        onIrParaPagina={navegarPara}
      />

      <ReferenciaDrawer
        historico={historicoDrawer}
        onFechar={() => setHistoricoDrawer([])}
        onVoltar={() => setHistoricoDrawer((prev) => prev.slice(0, -1))}
        onAbrirAncora={abrirAncora}
        onIrParaPagina={(dest) => navegarPara(dest)}
      />
    </>
  );
}
