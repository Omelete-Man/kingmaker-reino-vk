import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search } from 'lucide-react';
import { estruturas } from '../data';
import {
  atividadesComBonusDeEstrutura,
  estruturaConcedeBonusPara,
  periciasConstrucaoEstruturas,
  tracosEstruturas,
} from '../lib/relacoes';
import { normalizarTexto } from '../lib/texto';
import { EstruturaCard } from '../components/Cards';
import { RichBlocks, RichText } from '../components/RichText';
import { EmptyState, PageHeader } from '../components/UiBlocks';

type OrdenacaoEstrutura = 'nivel' | 'nome' | 'pr-asc' | 'pr-desc' | 'lotes';

export function EstruturasPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [busca, setBusca] = useState('');
  const [nivelMax, setNivelMax] = useState<number | 'todos'>('todos');
  const [modoNivel, setModoNivel] = useState<'ate' | 'exato'>('ate');
  const [pericia, setPericia] = useState<string>('todas');
  const [tracosSel, setTracosSel] = useState<string[]>([]);
  const [bonusAtividade, setBonusAtividade] = useState<string>('todas');
  const [apenasRuina, setApenasRuina] = useState(false);
  const [ordenacao, setOrdenacao] = useState<OrdenacaoEstrutura>('nivel');
  const [mostrarModelo, setMostrarModelo] = useState(false);

  const alternarTraco = (t: string) => {
    setTracosSel((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const temFiltro =
    Boolean(busca) ||
    nivelMax !== 'todos' ||
    pericia !== 'todas' ||
    tracosSel.length > 0 ||
    bonusAtividade !== 'todas' ||
    apenasRuina;

  const limparFiltros = () => {
    setBusca('');
    setNivelMax('todos');
    setModoNivel('ate');
    setPericia('todas');
    setTracosSel([]);
    setBonusAtividade('todas');
    setApenasRuina(false);
  };

  const filtradas = useMemo(() => {
    const q = normalizarTexto(busca);
    const list = estruturas.estruturas.filter((e) => {
      if (nivelMax !== 'todos') {
        if (e.nivel === null) return false;
        if (modoNivel === 'ate' && e.nivel > nivelMax) return false;
        if (modoNivel === 'exato' && e.nivel !== nivelMax) return false;
      }
      if (pericia !== 'todas' && !e.construcao.pericias.includes(pericia)) return false;
      if (tracosSel.length > 0 && !tracosSel.every((t) => e.tracos.includes(t))) return false;
      if (bonusAtividade === '__qualquer__' && !e.bonusDeItem) return false;
      if (
        bonusAtividade !== 'todas' &&
        bonusAtividade !== '__qualquer__' &&
        !estruturaConcedeBonusPara(e, bonusAtividade)
      ) {
        return false;
      }
      if (apenasRuina && !e.ruina) return false;

      if (q) {
        const alvo = normalizarTexto(
          `${e.nome} ${e.tracos.join(' ')} ${e.descricao} ${e.custo.texto} ${e.construcao.texto} ${e.bonusDeItem || ''} ${e.efeitos || ''} ${e.ruina || ''} ${e.aprimoraDeTexto || ''} ${e.aprimoraParaTexto || ''}`,
        );
        if (!alvo.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (ordenacao === 'nome') return a.nome.localeCompare(b.nome, 'pt-BR');
      if (ordenacao === 'pr-asc') return (a.custo.pr ?? 9999) - (b.custo.pr ?? 9999);
      if (ordenacao === 'pr-desc') return (b.custo.pr ?? -1) - (a.custo.pr ?? -1);
      if (ordenacao === 'lotes') return (a.lotes ?? 0) - (b.lotes ?? 0);
      return (a.nivel ?? -1) - (b.nivel ?? -1) || a.nome.localeCompare(b.nome, 'pt-BR');
    });
  }, [busca, nivelMax, modoNivel, pericia, tracosSel, bonusAtividade, apenasRuina, ordenacao]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Níveis 0 a 15 + Detrito"
        titulo={estruturas.titulo}
        descricao="Filtre todas as 84 estruturas de assentamento por nível máximo do reino, perícia de construção, traços e bônus de item concedido."
      />

      {/* Guia recolhível do modelo de estrutura */}
      <section className="surface-card overflow-hidden rounded-xl">
        <button
          type="button"
          onClick={() => setMostrarModelo((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <span className="font-display text-sm font-bold text-ink">
            Descrição de Estruturas, Traços (Cívico, Edifício, Infraestrutura, Residencial…) e Aprimoramentos
          </span>
          {mostrarModelo ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          )}
        </button>

        {mostrarModelo && (
          <div className="space-y-3 border-t border-parchment p-4 sm:p-5 text-xs sm:text-sm text-ink-secondary">
            <RichBlocks blocos={estruturas.introducao} onAbrirAncora={onAbrirAncora} />
            <div className="surface-elevated space-y-2 rounded-xl p-4">
              <h3 className="font-display text-sm font-bold text-crimson">
                {estruturas.formatoEstrutura.titulo} ({estruturas.formatoEstrutura.subtitulo})
              </h3>
              <p>
                <RichText texto={estruturas.formatoEstrutura.descricao} onAbrirAncora={onAbrirAncora} />
              </p>
              <p>
                <strong className="text-ink">Lotes:</strong> {estruturas.formatoEstrutura.lotes}
              </p>
              <p>
                <strong className="text-ink">Custo:</strong> {estruturas.formatoEstrutura.custo}
              </p>
              <p>
                <strong className="text-ink">Construção:</strong>{' '}
                {estruturas.formatoEstrutura.construcao}
              </p>
              <p>
                <strong className="text-ink">Aprimora De/Para:</strong>{' '}
                {estruturas.formatoEstrutura.aprimora}
              </p>
              <p>
                <strong className="text-ink">Bônus de Item:</strong>{' '}
                <RichText
                  texto={estruturas.formatoEstrutura.bonusDeItem}
                  onAbrirAncora={onAbrirAncora}
                />
              </p>
              <p>
                <strong className="text-ink">Ruína:</strong> {estruturas.formatoEstrutura.ruina}
              </p>
              <p>
                <strong className="text-ink">Efeitos:</strong> {estruturas.formatoEstrutura.efeitos}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Painel de Filtros Combinados */}
      <section className="surface-card space-y-3.5 rounded-2xl p-4 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar estrutura por nome, efeito, bônus de item, material ou aprimoramento…"
            className="w-full rounded-xl border border-parchment bg-[var(--bg-elevated)] py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink-muted">Nível do Reino</span>
              {nivelMax !== 'todos' && (
                <button
                  type="button"
                  onClick={() => setModoNivel((m) => (m === 'ate' ? 'exato' : 'ate'))}
                  className="text-[11px] font-semibold text-crimson hover:underline cursor-pointer"
                >
                  {modoNivel === 'ate' ? 'Modo: Até Nível' : 'Modo: Exato'}
                </button>
              )}
            </div>
            <select
              value={nivelMax}
              onChange={(e) =>
                setNivelMax(e.target.value === 'todos' ? 'todos' : Number(e.target.value))
              }
              aria-label="Filtrar por nível máximo do reino"
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todos">Todos os níveis</option>
              {Array.from({ length: 16 }, (_, n) => (
                <option key={n} value={n}>
                  {modoNivel === 'ate' ? `Até Nível ${n}` : `Apenas Nível ${n}`}
                </option>
              ))}
            </select>
          </div>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Perícia de Construção</span>
            <select
              value={pericia}
              onChange={(e) => setPericia(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todas">Todas as perícias</option>
              {periciasConstrucaoEstruturas.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Bônus de Item Concedido</span>
            <select
              value={bonusAtividade}
              onChange={(e) => setBonusAtividade(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todas">Qualquer estrutura</option>
              <option value="__qualquer__">Com qualquer bônus de item</option>
              {atividadesComBonusDeEstrutura.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Ordenar por</span>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value as OrdenacaoEstrutura)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="nivel">Nível (crescente)</option>
              <option value="nome">Nome (A–Z)</option>
              <option value="pr-asc">Custo em PR (menor → maior)</option>
              <option value="pr-desc">Custo em PR (maior → menor)</option>
              <option value="lotes">Lotes</option>
            </select>
          </label>
        </div>

        {/* Chips de traços */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-ink-muted mr-1">Traços:</span>
            {tracosEstruturas.map((t) => {
              const ativo = tracosSel.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => alternarTraco(t)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    ativo
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-parchment bg-[var(--bg-elevated)] text-ink-secondary hover:border-[var(--border-strong)] hover:text-ink'
                  }`}
                >
                  {t}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setApenasRuina((v) => !v)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors cursor-pointer ${
                apenasRuina
                  ? 'border-rose-700 bg-rose-700 text-white'
                  : 'border-parchment bg-[var(--bg-elevated)] text-rose-800 dark:text-rose-300 hover:border-rose-600'
              }`}
            >
              Causa Ruína
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-parchment pt-2 text-xs text-ink-muted">
          <span>
            Exibindo <strong className="text-ink">{filtradas.length}</strong> de{' '}
            {estruturas.estruturas.length} estruturas
          </span>
          {temFiltro && (
            <button
              type="button"
              onClick={limparFiltros}
              className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          )}
        </div>
      </section>

      {filtradas.length === 0 ? (
        <EmptyState
          mensagem="Nenhuma estrutura corresponde à combinação de filtros selecionada."
          onLimpar={limparFiltros}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start">
          {filtradas.map((est) => (
            <EstruturaCard key={est.id} estrutura={est} onAbrirAncora={onAbrirAncora} />
          ))}
        </div>
      )}
    </div>
  );
}
