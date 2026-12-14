import { useEffect, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Dices,
  Hammer,
  ListChecks,
  RotateCcw,
  Sparkles,
  Wheat,
} from 'lucide-react';
import { regrasGerais } from '../data';
import {
  mapaNivelCdBase,
  obterFaixaTamanho,
  obterTaxaPrXp,
  prConstrucaoBase,
  prConstrucaoCanteiro,
} from '../lib/relacoes';
import { RichBlocks } from '../components/RichText';
import { DataTable, MathBox, PageHeader, RulesBox } from '../components/UiBlocks';

const CHECKLIST_STORAGE_KEY = 'vk-turno-checklist-v1';

export function TurnoPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const admin = regrasGerais.administrandoUmReino;

  // Checklist de etapas persistido em localStorage
  const todasEtapasIds = admin.fases.flatMap((f) => f.etapas.map((e) => `${f.id}:${e.id}`));
  const [concluidas, setConcluidas] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [etapaExpandida, setEtapaExpandida] = useState<string | null>(todasEtapasIds[0] || null);
  const [mostrarResumoEstrutura, setMostrarResumoEstrutura] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(concluidas));
    } catch {}
  }, [concluidas]);

  const alternarEtapa = (key: string) => {
    setConcluidas((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const progressoPct = Math.round((concluidas.length / Math.max(1, todasEtapasIds.length)) * 100);

  // Calculadora 1: Dados de Recursos & CD de Controle
  const [nivelReino, setNivelReino] = useState(1);
  const [hexagonos, setHexagonos] = useState(1);
  const [dadosAssentamento, setDadosAssentamento] = useState(0);
  const [dadosBonus, setDadosBonus] = useState(0);
  const [dadosPenalidade, setDadosPenalidade] = useState(0);
  const [rolagemResultado, setRolagemResultado] = useState<{
    dados: number[];
    total: number;
  } | null>(null);

  const faixaTamanho = obterFaixaTamanho(hexagonos);
  const totalDadosRecursos = Math.max(
    0,
    nivelReino + 4 + dadosAssentamento + dadosBonus - dadosPenalidade,
  );
  const cdBase = mapaNivelCdBase.get(nivelReino) ?? 14;
  const cdControleTotal = cdBase + faixaTamanho.modCd;

  const rolarDadosRecursos = () => {
    const dados: number[] = [];
    for (let i = 0; i < totalDadosRecursos; i++) {
      dados.push(Math.floor(Math.random() * faixaTamanho.dadoLados) + 1);
    }
    setRolagemResultado({
      dados,
      total: dados.reduce((acc, v) => acc + v, 0),
    });
  };

  // Calculadora 2: Consumo de Reino
  const [consumoAssentamentos, setConsumoAssentamentos] = useState(1);
  const [consumoExercitos, setConsumoExercitos] = useState(0);
  const [terrasAgricolas, setTerrasAgricolas] = useState(0);
  const [modEventoConsumo, setModEventoConsumo] = useState(0);

  const consumoTotal = Math.max(
    0,
    consumoAssentamentos + consumoExercitos - terrasAgricolas + modEventoConsumo,
  );

  // Calculadora 3: PR Máximo de Construção por Turno
  const [dadoConstrucao, setDadoConstrucao] = useState('d4');
  const [comCanteiro, setComCanteiro] = useState(false);
  const [custoEstruturaPr, setCustoEstruturaPr] = useState(22);

  const linhaPr =
    (comCanteiro ? prConstrucaoCanteiro : prConstrucaoBase).find(
      (r) => r.dado === dadoConstrucao,
    ) || prConstrucaoBase[0];

  // Calculadora 4: Conversão de PR Excedente em XP
  const [nivelXp, setNivelXp] = useState(1);
  const [prExcedente, setPrExcedente] = useState(0);
  const faixaXp = obterTaxaPrXp(nivelXp);
  const xpBruto = prExcedente * faixaXp.taxa;
  const xpFinal = Math.min(120, Math.max(0, xpBruto));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assistente de Mesa"
        titulo="Turno de Reino Interativo"
        descricao="Checklist das 4 fases oficiais do turno de Reino acompanhado de calculadoras instantâneas de Dados de Recursos, Consumo, PR máximo de construção e conversão de PR excedente em XP."
      />

      {/* QUADRO DE CALCULADORAS RÁPIDAS */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-crimson" />
          <h2 className="font-display text-xl font-bold text-ink">Calculadoras Rápidas de Turno</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* 1. Dados de Recursos & CD de Controle */}
          <div className="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-parchment pb-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-crimson">
                  <Dices className="h-4 w-4 text-gold" />
                  Dados de Recursos &amp; CD de Controle
                </h3>
                <span className="rounded bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-gold">
                  {faixaTamanho.tipoNacao} ({faixaTamanho.dado})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Nível do Reino</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={nivelReino}
                    onChange={(e) => setNivelReino(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Tamanho (Hex.)</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={hexagonos}
                    onChange={(e) => setHexagonos(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Dados Assentam.</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={dadosAssentamento}
                    onChange={(e) => setDadosAssentamento(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Dados de Bônus</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={dadosBonus}
                    onChange={(e) => setDadosBonus(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Dados Penalidade</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={dadosPenalidade}
                    onChange={(e) => setDadosPenalidade(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-parchment bg-[var(--bg-elevated)] p-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-ink-muted">
                    Dados de Recursos
                  </p>
                  <p className="font-mono text-lg font-bold text-crimson">
                    {totalDadosRecursos}
                    {faixaTamanho.dado}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-ink-muted">
                    CD de Controle
                  </p>
                  <p className="font-mono text-lg font-bold text-ink">
                    {cdControleTotal}{' '}
                    <span className="text-[11px] font-normal text-ink-muted">
                      ({cdBase}+{faixaTamanho.modCd})
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-ink-muted">
                    Armazenamento
                  </p>
                  <p className="font-mono text-lg font-bold text-gold">
                    {faixaTamanho.armazenamento}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-parchment pt-2">
                <button
                  type="button"
                  onClick={rolarDadosRecursos}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Dices className="h-3.5 w-3.5" /> Rolar {totalDadosRecursos}
                  {faixaTamanho.dado}
                </button>
                {rolagemResultado && (
                  <div className="text-xs text-ink-secondary">
                    Total:{' '}
                    <strong className="font-mono text-sm text-crimson">
                      {rolagemResultado.total} PR
                    </strong>{' '}
                    <span className="text-[11px] text-ink-muted">
                      [{rolagemResultado.dados.join(' + ')}]
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2. Consumo de Reino */}
          <div className="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-parchment pb-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-crimson">
                  <Wheat className="h-4 w-4 text-gold" />
                  Consumo de Reino (Etapa 4)
                </h3>
                <span className="text-xs text-ink-muted">Mínimo 0</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Consumo Assentamentos</span>
                  <input
                    type="number"
                    min={0}
                    value={consumoAssentamentos}
                    onChange={(e) => setConsumoAssentamentos(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Consumo Exércitos</span>
                  <input
                    type="number"
                    min={0}
                    value={consumoExercitos}
                    onChange={(e) => setConsumoExercitos(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Terras Agrícolas (−)</span>
                  <input
                    type="number"
                    min={0}
                    value={terrasAgricolas}
                    onChange={(e) => setTerrasAgricolas(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Mod. de Eventos (±)</span>
                  <input
                    type="number"
                    value={modEventoConsumo}
                    onChange={(e) => setModEventoConsumo(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-parchment bg-[var(--bg-elevated)] p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase text-ink-muted">
                  Alimentos Necessários
                </p>
                <p className="font-mono text-2xl font-bold text-crimson">
                  {consumoTotal} <span className="text-sm font-normal text-ink-muted">Alimentos</span>
                </p>
              </div>
              <div className="text-right text-xs text-ink-secondary">
                <p>Alternativa se faltar Alimentos:</p>
                <p className="font-semibold text-ink">
                  {consumoTotal * 5} PR <span className="font-normal text-ink-muted">(5 PR/ponto)</span> ou +1d4 Desordem
                </p>
              </div>
            </div>
          </div>

          {/* 3. PR Máximo de Construção por Turno */}
          <div className="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-parchment pb-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-crimson">
                  <Hammer className="h-4 w-4 text-gold" />
                  PR Máximo de Construção / Turno
                </h3>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={comCanteiro}
                    onChange={(e) => setComCanteiro(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Com Canteiro de Obras
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-ink-muted">Dado de Recursos:</span>
                {prConstrucaoBase.map((r) => (
                  <button
                    key={r.dado}
                    type="button"
                    onClick={() => setDadoConstrucao(r.dado)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
                      dadoConstrucao === r.dado
                        ? 'bg-[var(--accent)] text-white'
                        : 'border border-parchment bg-[var(--bg-elevated)] text-ink hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {r.dado}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center">
                {[
                  ['Normal', linhaPr.normal],
                  ['Residencial', linhaPr.residencial],
                  ['Infraestrutura', linhaPr.infraestrutura],
                  ['Edifício', linhaPr.edificio],
                ].map(([label, val]) => (
                  <div
                    key={label as string}
                    className="rounded-xl border border-parchment bg-[var(--bg-elevated)] p-2.5"
                  >
                    <p className="text-[10px] font-semibold uppercase text-ink-muted">{label}</p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-ink">{val} PR</p>
                    <p className="text-[10px] text-ink-muted">
                      {Math.max(1, Math.ceil(custoEstruturaPr / Number(val)))} turno(s)
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-parchment bg-[var(--bg-subtle)] px-3 py-2 text-xs">
              <span className="font-semibold text-ink-secondary">
                Simular turnos para estrutura de (PR):
              </span>
              <input
                type="number"
                min={1}
                max={300}
                value={custoEstruturaPr}
                onChange={(e) => setCustoEstruturaPr(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-parchment bg-[var(--bg-surface)] px-2 py-1 text-right font-mono font-bold text-ink"
              />
            </label>
          </div>

          {/* 4. Conversão de PR Excedente em XP */}
          <div className="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-parchment pb-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-crimson">
                  <Sparkles className="h-4 w-4 text-gold" />
                  PR Excedente → XP de Reino
                </h3>
                <span className="rounded bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-gold">
                  Máx. 120 XP/turno
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">Nível do Reino (1–20)</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={nivelXp}
                    onChange={(e) => setNivelXp(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-ink-muted">PR Restante no Turno</span>
                  <input
                    type="number"
                    min={0}
                    value={prExcedente}
                    onChange={(e) => setPrExcedente(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-parchment bg-[var(--bg-elevated)] p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase text-ink-muted">
                  Taxa (Nível {faixaXp.rotulo}): ×{faixaXp.taxa} XP/PR
                </p>
                <p className="font-mono text-2xl font-bold text-crimson">
                  {xpFinal} <span className="text-sm font-normal text-ink-muted">XP de Reino</span>
                </p>
              </div>
              {xpBruto > 120 && (
                <span className="rounded-lg border border-amber-700/35 bg-amber-900/10 px-2.5 py-1 text-xs font-semibold text-gold">
                  Limitado ao teto de 120 XP (bruto: {xpBruto})
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CHECKLIST DAS 4 FASES */}
      <section className="space-y-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-crimson" />
              <h2 className="font-display text-lg font-bold text-ink">
                Checklist das 4 Fases do Turno
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-ink-muted">
                {concluidas.length}/{todasEtapasIds.length} etapas ({progressoPct}%)
              </span>
              <button
                type="button"
                onClick={() => setConcluidas([])}
                className="inline-flex items-center gap-1 rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-crimson hover:border-[var(--accent)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Novo Turno
              </button>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progressoPct}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setMostrarResumoEstrutura((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline cursor-pointer"
          >
            {mostrarResumoEstrutura ? 'Ocultar' : 'Mostrar'} quadro oficial &ldquo;Estrutura do Turno de Reino&rdquo;
          </button>

          {mostrarResumoEstrutura && (
            <div className="space-y-3 pt-1">
              <RichBlocks blocos={admin.introducao} onAbrirAncora={onAbrirAncora} />
              <RulesBox bloco={admin.estruturaTurno} onAbrirAncora={onAbrirAncora} />
            </div>
          )}
        </div>

        <div className="space-y-4">
          {admin.fases.map((fase, idxFase) => {
            const etapasFaseKeys = fase.etapas.map((e) => `${fase.id}:${e.id}`);
            const feitasFase = etapasFaseKeys.filter((k) => concluidas.includes(k)).length;
            return (
              <div key={fase.id} className="surface-card overflow-hidden rounded-2xl shadow-xs">
                <div className="border-b border-parchment bg-[var(--bg-elevated)] px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gold">
                        Fase {idxFase + 1} de 4
                      </span>
                      <h3 className="font-display text-lg font-bold text-ink">{fase.titulo}</h3>
                    </div>
                    <span className="rounded-full border border-parchment bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
                      {feitasFase}/{fase.etapas.length} concluídas
                    </span>
                  </div>
                  <div className="mt-2">
                    <RichBlocks blocos={fase.introducao} onAbrirAncora={onAbrirAncora} />
                  </div>
                </div>

                {fase.tabelas.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 border-b border-parchment p-4 md:grid-cols-2">
                    {fase.tabelas.map((t) => (
                      <DataTable key={t.id} tabela={t} onAbrirAncora={onAbrirAncora} />
                    ))}
                  </div>
                )}

                <div className="divide-y divide-[var(--border-color)]">
                  {fase.etapas.map((etapa) => {
                    const key = `${fase.id}:${etapa.id}`;
                    const marcada = concluidas.includes(key);
                    const aberta = etapaExpandida === key;
                    return (
                      <div key={key} className="px-4 py-3 sm:px-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => alternarEtapa(key)}
                              aria-label={`Marcar ${etapa.titulo} como ${marcada ? 'pendente' : 'concluída'}`}
                              className="shrink-0 text-crimson cursor-pointer"
                            >
                              {marcada ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                              ) : (
                                <Circle className="h-5 w-5 text-ink-muted hover:text-crimson" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEtapaExpandida(aberta ? null : key)}
                              className={`text-left font-display text-sm sm:text-base font-bold cursor-pointer ${
                                marcada ? 'line-through text-ink-muted' : 'text-ink'
                              }`}
                            >
                              {etapa.titulo}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEtapaExpandida(aberta ? null : key)}
                            aria-label={aberta ? 'Recolher detalhes da etapa' : 'Expandir detalhes da etapa'}
                            className="shrink-0 rounded-lg p-1 text-ink-muted hover:bg-[var(--bg-subtle)] cursor-pointer"
                          >
                            {aberta ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        {aberta && (
                          <div className="mt-3 space-y-3 pl-8">
                            <RichBlocks blocos={etapa.conteudo} onAbrirAncora={onAbrirAncora} />
                            {etapa.formulas.map((f) => (
                              <MathBox key={f.id} formula={f} />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
