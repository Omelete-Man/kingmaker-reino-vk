import { useState, type ReactNode } from 'react';
import {
  BookOpen,
  Building2,
  Castle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Dices,
  ListChecks,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import type { PaginaId } from '../lib/relacoes';

interface NavItem {
  id: PaginaId;
  rotulo: string;
  curto: string;
  icon: typeof Castle;
  grupo: 'principal' | 'referencia';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', rotulo: 'Criação & Evolução', curto: 'Início', icon: Compass, grupo: 'principal' },
  { id: 'lideranca', rotulo: 'Funções de Liderança', curto: 'Liderança', icon: Crown, grupo: 'principal' },
  { id: 'atividades', rotulo: 'Atividades de Reino', curto: 'Atividades', icon: Dices, grupo: 'principal' },
  { id: 'talentos', rotulo: 'Talentos de Reino', curto: 'Talentos', icon: Sparkles, grupo: 'principal' },
  { id: 'estruturas', rotulo: 'Estruturas', curto: 'Estruturas', icon: Building2, grupo: 'principal' },
  { id: 'turno', rotulo: 'Turno Interativo', curto: 'Turno', icon: ListChecks, grupo: 'principal' },
  { id: 'regras', rotulo: 'Regras Gerais & XP', curto: 'Regras', icon: BookOpen, grupo: 'referencia' },
  { id: 'assentamentos', rotulo: 'Assentamentos', curto: 'Assentam.', icon: Castle, grupo: 'referencia' },
  { id: 'eventos', rotulo: 'Eventos de Reino', curto: 'Eventos', icon: ShieldAlert, grupo: 'referencia' },
  { id: 'tabelas', rotulo: 'Apêndice de Tabelas', curto: 'Tabelas', icon: Table2, grupo: 'referencia' },
];

const MOBILE_TABS: PaginaId[] = ['inicio', 'atividades', 'estruturas', 'turno'];

interface LayoutProps {
  paginaAtual: PaginaId;
  onNavegar: (pagina: PaginaId) => void;
  temaEscuro: boolean;
  onAlternarTema: () => void;
  onAbrirBusca: () => void;
  children: ReactNode;
}

export function Layout({
  paginaAtual,
  onNavegar,
  temaEscuro,
  onAlternarTema,
  onAbrirBusca,
  children,
}: LayoutProps) {
  const [sidebarRecolhida, setSidebarRecolhida] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vk-sidebar') === 'collapsed';
    } catch {
      return false;
    }
  });
  const [drawerMobileAberto, setDrawerMobileAberto] = useState(false);

  const alternarSidebar = () => {
    setSidebarRecolhida((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vk-sidebar', next ? 'collapsed' : 'expanded');
      } catch {}
      return next;
    });
  };

  const selecionarPagina = (id: PaginaId) => {
    onNavegar(id);
    setDrawerMobileAberto(false);
  };

  const renderNavLinks = (collapsed: boolean) => {
    const principais = NAV_ITEMS.filter((i) => i.grupo === 'principal');
    const referencias = NAV_ITEMS.filter((i) => i.grupo === 'referencia');

    const renderGroup = (titulo: string, items: NavItem[]) => (
      <div className="space-y-1">
        {!collapsed && (
          <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            {titulo}
          </p>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const ativo = paginaAtual === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selecionarPagina(item.id)}
              title={collapsed ? item.rotulo : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                ativo
                  ? 'bg-[var(--accent)] text-white shadow-xs'
                  : 'text-ink-secondary hover:bg-[var(--bg-subtle)] hover:text-ink'
              } ${collapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.rotulo}</span>}
            </button>
          );
        })}
      </div>
    );

    return (
      <nav aria-label="Navegação principal" className="flex-1 space-y-3 overflow-y-auto px-2 py-3">
        {renderGroup('Gestão do Reino', principais)}
        <div className="border-t border-parchment pt-1">
          {renderGroup('Referência & Apêndices', referencias)}
        </div>
      </nav>
    );
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Barra Lateral Desktop */}
      <aside
        className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0 border-r border-parchment bg-[var(--bg-surface)] transition-[width] duration-200 ${
          sidebarRecolhida ? 'md:w-16' : 'md:w-64'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-parchment px-3">
          {!sidebarRecolhida && (
            <button
              type="button"
              onClick={() => selecionarPagina('inicio')}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              <Castle className="h-5 w-5 text-crimson shrink-0" />
              <div className="leading-tight">
                <div className="font-display text-sm font-bold text-ink">Reino V&amp;K</div>
                <div className="text-[10px] text-ink-muted">Pathfinder 2e • v1.2</div>
              </div>
            </button>
          )}
          <button
            type="button"
            onClick={alternarSidebar}
            aria-label={sidebarRecolhida ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[var(--bg-subtle)] hover:text-ink cursor-pointer mx-auto md:mx-0"
          >
            {sidebarRecolhida ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(sidebarRecolhida)}

        <div className="border-t border-parchment p-2">
          <button
            type="button"
            onClick={onAlternarTema}
            title={temaEscuro ? 'Mudar para tema pergaminho (claro)' : 'Mudar para tema escuro'}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-[var(--bg-subtle)] hover:text-ink cursor-pointer ${
              sidebarRecolhida ? 'justify-center px-2' : ''
            }`}
          >
            {temaEscuro ? (
              <Sun className="h-4 w-4 shrink-0 text-gold" />
            ) : (
              <Moon className="h-4 w-4 shrink-0 text-crimson" />
            )}
            {!sidebarRecolhida && (
              <span>{temaEscuro ? 'Tema Claro (Pergaminho)' : 'Tema Escuro'}</span>
            )}
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra Superior Fixa */}
        <header className="sticky top-0 z-30 flex h-14 w-full min-w-0 items-center justify-between gap-2 border-b border-parchment bg-[var(--bg-surface)]/95 px-3 sm:px-6 backdrop-blur-xs">
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setDrawerMobileAberto(true)}
              aria-label="Abrir menu de navegação"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-parchment text-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-sm font-bold whitespace-nowrap text-ink">
              Reino V&amp;K
            </span>
          </div>

          <button
            type="button"
            onClick={onAbrirBusca}
            className="flex min-w-0 flex-1 max-w-xl items-center justify-between gap-2 overflow-hidden rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm text-ink-muted hover:border-[var(--border-strong)] hover:text-ink cursor-pointer transition-colors"
          >
            <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              <Search className="h-4 w-4 shrink-0 text-gold" />
              <span className="truncate">
                Buscar atividades, estruturas, talentos, tabelas…
              </span>
            </span>
            <kbd className="hidden sm:inline-flex shrink-0 items-center gap-0.5 rounded border border-parchment bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onAlternarTema}
            aria-label={temaEscuro ? 'Ativar tema claro' : 'Ativar tema escuro'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-parchment bg-[var(--bg-elevated)] text-ink hover:border-[var(--border-strong)] cursor-pointer md:hidden"
          >
            {temaEscuro ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4 text-crimson" />}
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 pb-24 sm:px-6 md:pb-10">
          {children}
        </main>
      </div>

      {/* Menu Inferior Mobile */}
      <nav
        aria-label="Navegação rápida móvel"
        className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-parchment bg-[var(--bg-surface)]/98 backdrop-blur-xs md:hidden"
      >
        {MOBILE_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const ativo = paginaAtual === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selecionarPagina(id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold cursor-pointer ${
                ativo ? 'text-crimson' : 'text-ink-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.curto}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerMobileAberto(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold text-ink-muted cursor-pointer"
        >
          <Menu className="h-4 w-4" />
          <span>Mais</span>
        </button>
      </nav>

      {/* Drawer Mobile Completo */}
      {drawerMobileAberto && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerMobileAberto(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-parchment bg-[var(--bg-surface)] shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-parchment px-4">
              <div className="flex items-center gap-2">
                <Castle className="h-5 w-5 text-crimson" />
                <span className="font-display text-sm font-bold text-ink">
                  Compêndio Reino V&amp;K
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerMobileAberto(false)}
                aria-label="Fechar menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavLinks(false)}
          </div>
        </div>
      )}
    </div>
  );
}
