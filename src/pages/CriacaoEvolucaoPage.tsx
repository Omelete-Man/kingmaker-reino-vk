import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  RotateCcw,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { criacao, evolucao } from '../data';
import { RichBlocks, RichText } from '../components/RichText';
import { DataTable, MathBox, NoteBox, PageHeader } from '../components/UiBlocks';

type AbaInicio = 'criacao' | 'evolucao' | 'visao';

export function CriacaoEvolucaoPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [aba, setAba] = useState<AbaInicio>('criacao');
  const [passoAtivo, setPassoAtivo] = useState(1);
  const [mostrarAgradecimentos, setMostrarAgradecimentos] = useState(false);

  // Simulador opcional de resumo de escolhas (Passos 2, 3 e 4)
  const [licencaId, setLicencaId] = useState<string>('');
  const [regiaoId, setRegiaoId] = useState<string>('');
  const [governoId, setGovernoId] = useState<string>('');

  // Destaque de nível na Evolução
  const [nivelDestaque, setNivelDestaque] = useState<number | 'todos'>('todos');

  const licencaSel = criacao.licencas.find((l) => l.id === licencaId);
  const regiaoSel = criacao.regioesCentrais.find((r) => r.id === regiaoId);
  const governoSel = criacao.governos.find((g) => g.id === governoId);

  const passoObj = criacao.passos.find((p) => p.numero === passoAtivo) || criacao.passos[0];

  const habilidadesFiltradas =
    nivelDestaque === 'todos'
      ? evolucao.subindoDeNivel.habilidades
      : evolucao.subindoDeNivel.habilidades.filter((h) => h.nivelObtencao <= nivelDestaque);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={criacao.metadados.watermark}
        titulo={criacao.metadados.titulo}
        descricao={
          <RichText
            texto={criacao.visaoGeral.cabecalho.subtitulos[0]}
            onAbrirAncora={onAbrirAncora}
          />
        }
        acoes={
          <div className="flex flex-wrap rounded-xl border border-parchment bg-[var(--bg-elevated)] p-1">
            {(
              [
                ['criacao', 'Criação (Passos 1–10)', Compass],
                ['evolucao', 'Evolução (1º–20º)', TrendingUp],
                ['visao', 'Visão Geral & Atributos', Shield],
              ] as const
            ).map(([id, rotulo, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  aba === id
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{rotulo}</span>
              </button>
            ))}
          </div>
        }
      />

      {/* ABA 1: CRIAÇÃO PASSO A PASSO */}
      {aba === 'criacao' && (
        <div className="space-y-5">
          {/* Resumo interativo das escolhas */}
          {(licencaSel || regiaoSel || governoSel) && (
            <section className="rounded-xl border border-[#9a6b2f]/40 bg-[var(--gold-soft)]/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-parchment">
                <h2 className="font-display text-sm font-bold text-ink">
                  Resumo das Escolhas de Criação
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setLicencaId('');
                    setRegiaoId('');
                    setGovernoId('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-crimson hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Limpar escolhas
                </button>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <div className="surface-card rounded-lg p-3">
                  <p className="font-semibold uppercase text-[10px] text-ink-muted">Licença</p>
                  <p className="mt-0.5 font-display text-sm font-bold text-ink">
                    {licencaSel ? licencaSel.nome : 'Não selecionada'}
                  </p>
                  {licencaSel && (
                    <div className="mt-1 space-y-0.5 text-ink-secondary">
                      <p>
                        <strong>Melhorias:</strong> {licencaSel.melhoriasAtributo}
                      </p>
                      <p>
                        <strong>Defeito:</strong> {licencaSel.defeitoAtributo}
                      </p>
                      <p>
                        <strong>Perícias:</strong> {licencaSel.periciasConcedidas}
                      </p>
                    </div>
                  )}
                </div>

                <div className="surface-card rounded-lg p-3">
                  <p className="font-semibold uppercase text-[10px] text-ink-muted">
                    Região Central
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-ink">
                    {regiaoSel ? regiaoSel.nome : 'Não selecionada'}
                  </p>
                  {regiaoSel && (
                    <div className="mt-1 space-y-0.5 text-ink-secondary">
                      <p>
                        <strong>Melhoria:</strong> {regiaoSel.melhoriaAtributo}
                      </p>
                      <p>
                        <strong>Perícias:</strong> {regiaoSel.periciasConcedidas}
                      </p>
                    </div>
                  )}
                </div>

                <div className="surface-card rounded-lg p-3">
                  <p className="font-semibold uppercase text-[10px] text-ink-muted">Governo</p>
                  <p className="mt-0.5 font-display text-sm font-bold text-ink">
                    {governoSel ? governoSel.nome : 'Não selecionado'}
                  </p>
                  {governoSel && (
                    <div className="mt-1 space-y-0.5 text-ink-secondary">
                      <p>
                        <strong>Melhorias:</strong> {governoSel.melhoriasAtributo}
                      </p>
                      <p>
                        <strong>Perícias:</strong> {governoSel.proficienciasPericia}
                      </p>
                      <p>
                        <strong>Talento Bônus:</strong> {governoSel.talentoBonus}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Barra de passos 1..10 */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {criacao.passos.map((p) => {
              const ativo = p.numero === passoAtivo;
              const tituloCurto = p.titulo.replace(/^Passo\s+\d+:\s*/, '');
              return (
                <button
                  key={p.numero}
                  type="button"
                  onClick={() => setPassoAtivo(p.numero)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    ativo
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-xs'
                      : 'border-parchment bg-[var(--bg-surface)] text-ink-secondary hover:border-[var(--border-strong)] hover:text-ink'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      ativo ? 'bg-white/20 text-white' : 'bg-[var(--bg-subtle)] text-ink'
                    }`}
                  >
                    {p.numero}
                  </span>
                  <span>{tituloCurto}</span>
                </button>
              );
            })}
          </div>

          {/* Conteúdo do passo selecionado */}
          <article className="surface-card space-y-4 rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-parchment pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Passo {passoObj.numero} de {criacao.passos.length}
                </p>
                <h2 className="font-display text-xl font-bold text-ink">{passoObj.titulo}</h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={passoAtivo <= 1}
                  onClick={() => setPassoAtivo((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-parchment px-2.5 py-1.5 text-xs font-semibold text-ink disabled:opacity-40 hover:bg-[var(--bg-subtle)] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                </button>
                <button
                  type="button"
                  disabled={passoAtivo >= criacao.passos.length}
                  onClick={() => setPassoAtivo((p) => Math.min(criacao.passos.length, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-parchment px-2.5 py-1.5 text-xs font-semibold text-ink disabled:opacity-40 hover:bg-[var(--bg-subtle)] cursor-pointer disabled:cursor-not-allowed"
                >
                  Próximo <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <RichBlocks blocos={passoObj.conteudo} onAbrirAncora={onAbrirAncora} />

            {passoObj.formulas.map((f) => (
              <MathBox key={f.id} formula={f} />
            ))}

            {/* Cards das 5 Licenças no Passo 2 */}
            {passoObj.numero === 2 && (
              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                {criacao.licencas.map((lic) => {
                  const escolhida = licencaId === lic.id;
                  return (
                    <div
                      key={lic.id}
                      className={`flex flex-col justify-between rounded-sm border p-4 transition-all ${
                        escolhida
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 ring-1 ring-[var(--accent)]'
                          : 'surface-card'
                      }`}
                    >
                      <div>
                        <div className="pf-item-header">
                          <h3 className="pf-item-title text-base">{lic.nome}</h3>
                          <div className="flex items-center gap-2">
                            <span className="pf-item-type text-xs">{lic.subtitulo}</span>
                            <button
                              type="button"
                              onClick={() => setLicencaId(escolhida ? '' : lic.id)}
                              className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                                escolhida
                                  ? 'bg-[var(--secondary)] text-white'
                                  : 'border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-ink hover:border-[var(--accent)]'
                              }`}
                            >
                              {escolhida && <Check className="h-3 w-3" />}
                              {escolhida ? 'Escolhida' : 'Escolher'}
                            </button>
                          </div>
                        </div>
                        <p className="mt-2.5 font-body text-[15px] leading-relaxed text-ink-secondary">
                          <RichText texto={lic.descricao} onAbrirAncora={onAbrirAncora} />
                        </p>
                      </div>
                      <dl className="mt-3 space-y-1 border-t border-parchment pt-2.5 font-body text-[14.5px] text-ink-secondary">
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Melhorias de Atributo </dt>
                          <dd className="inline">{lic.melhoriasAtributo}</dd>
                        </div>
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Defeito de Atributo </dt>
                          <dd className="inline">{lic.defeitoAtributo}</dd>
                        </div>
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Perícias Concedidas </dt>
                          <dd className="inline">{lic.periciasConcedidas}</dd>
                        </div>
                      </dl>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Cards das 4 Regiões Centrais no Passo 3 */}
            {passoObj.numero === 3 && (
              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                {criacao.regioesCentrais.map((reg) => {
                  const escolhida = regiaoId === reg.id;
                  return (
                    <div
                      key={reg.id}
                      className={`flex flex-col justify-between rounded-sm border p-4 transition-all ${
                        escolhida
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 ring-1 ring-[var(--accent)]'
                          : 'surface-card'
                      }`}
                    >
                      <div>
                        <div className="pf-item-header">
                          <h3 className="pf-item-title text-base">{reg.nome}</h3>
                          <div className="flex items-center gap-2">
                            <span className="pf-item-type text-xs">{reg.subtitulo}</span>
                            <button
                              type="button"
                              onClick={() => setRegiaoId(escolhida ? '' : reg.id)}
                              className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                                escolhida
                                  ? 'bg-[var(--secondary)] text-white'
                                  : 'border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-ink hover:border-[var(--accent)]'
                              }`}
                            >
                              {escolhida && <Check className="h-3 w-3" />}
                              {escolhida ? 'Escolhida' : 'Escolher'}
                            </button>
                          </div>
                        </div>
                        <p className="mt-2.5 font-body text-[15px] leading-relaxed text-ink-secondary">
                          <RichText texto={reg.descricao} onAbrirAncora={onAbrirAncora} />
                        </p>
                      </div>
                      <dl className="mt-3 space-y-1 border-t border-parchment pt-2.5 font-body text-[14.5px] text-ink-secondary">
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Melhoria de Atributo </dt>
                          <dd className="inline">{reg.melhoriaAtributo}</dd>
                        </div>
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Perícias Concedidas </dt>
                          <dd className="inline">{reg.periciasConcedidas}</dd>
                        </div>
                      </dl>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Cards dos 6 Governos no Passo 4 */}
            {passoObj.numero === 4 && (
              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                {criacao.governos.map((gov) => {
                  const escolhido = governoId === gov.id;
                  return (
                    <div
                      key={gov.id}
                      className={`flex flex-col justify-between rounded-sm border p-4 transition-all ${
                        escolhido
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 ring-1 ring-[var(--accent)]'
                          : 'surface-card'
                      }`}
                    >
                      <div>
                        <div className="pf-item-header">
                          <h3 className="pf-item-title text-base">{gov.nome}</h3>
                          <div className="flex items-center gap-2">
                            <span className="pf-item-type text-xs">{gov.subtitulo}</span>
                            <button
                              type="button"
                              onClick={() => setGovernoId(escolhido ? '' : gov.id)}
                              className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                                escolhido
                                  ? 'bg-[var(--secondary)] text-white'
                                  : 'border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-ink hover:border-[var(--accent)]'
                              }`}
                            >
                              {escolhido && <Check className="h-3 w-3" />}
                              {escolhido ? 'Escolhido' : 'Escolher'}
                            </button>
                          </div>
                        </div>
                        <p className="mt-2.5 font-body text-[15px] leading-relaxed text-ink-secondary">
                          <RichText texto={gov.descricao} onAbrirAncora={onAbrirAncora} />
                        </p>
                      </div>
                      <dl className="mt-3 space-y-1 border-t border-parchment pt-2.5 font-body text-[14.5px] text-ink-secondary">
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Melhorias de Atributo </dt>
                          <dd className="inline">{gov.melhoriasAtributo}</dd>
                        </div>
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">
                            Proficiências de Perícia{' '}
                          </dt>
                          <dd className="inline">{gov.proficienciasPericia}</dd>
                        </div>
                        <div className="pf-hanging">
                          <dt className="inline font-bold text-ink">Talento Bônus </dt>
                          <dd className="inline">
                            <button
                              type="button"
                              onClick={() => onAbrirAncora(gov.talentoBonus)}
                              className="font-body font-semibold text-crimson underline decoration-dotted hover:decoration-solid cursor-pointer"
                            >
                              {gov.talentoBonus}
                            </button>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  );
                })}
              </div>
            )}

            {passoObj.notas.map((n) => (
              <NoteBox key={n.id} nota={n} onAbrirAncora={onAbrirAncora} />
            ))}
          </article>
        </div>
      )}

      {/* ABA 2: EVOLUÇÃO DO REINO */}
      {aba === 'evolucao' && (
        <div className="space-y-6">
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                Filtro / Destaque por Nível do Reino
              </p>
              <p className="text-xs text-ink-muted">
                Destaque um nível na tabela e filtre as habilidades disponíveis até esse nível.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={nivelDestaque}
                onChange={(e) =>
                  setNivelDestaque(e.target.value === 'todos' ? 'todos' : Number(e.target.value))
                }
                aria-label="Filtrar por nível do reino"
                className="rounded-lg border border-parchment bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-semibold text-ink"
              >
                <option value="todos">Todos os níveis (1º–20º)</option>
                {evolucao.niveis.map((n) => (
                  <option key={n.nivel} value={n.nivel}>
                    Nível {n.nivel} (CD Base {n.cdControle})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DataTable
            tabela={evolucao.tabelaEvolucao}
            onAbrirAncora={onAbrirAncora}
            destaqueLinha={(row) => nivelDestaque !== 'todos' && Number(row[0]) === nivelDestaque}
          />

          <section className="space-y-4">
            <h2 className="border-b border-parchment pb-1.5 font-display text-xl font-bold text-crimson">
              {evolucao.subindoDeNivel.titulo}
            </h2>
            <RichBlocks blocos={evolucao.subindoDeNivel.introducao} onAbrirAncora={onAbrirAncora} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {habilidadesFiltradas.map((hab) => (
                <article key={hab.id} className="surface-card rounded-xl p-4 shadow-xs space-y-2">
                  <div className="flex items-start justify-between gap-2 border-b border-parchment pb-2">
                    <h3 className="font-display text-base font-bold text-ink">{hab.nome}</h3>
                    <span className="shrink-0 rounded-md bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-gold">
                      {hab.nivelObtencao}º Nível
                    </span>
                  </div>
                  <RichBlocks blocos={hab.conteudo} onAbrirAncora={onAbrirAncora} />
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ABA 3: VISÃO GERAL & ATRIBUTOS */}
      {aba === 'visao' && (
        <div className="space-y-6">
          <section className="surface-card space-y-3 rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-xl font-bold text-crimson">
              {criacao.visaoGeral.cabecalho.titulo}
            </h2>
            <RichBlocks blocos={criacao.visaoGeral.conteudo} onAbrirAncora={onAbrirAncora} />
          </section>

          <section className="surface-card space-y-3 rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-xl font-bold text-crimson">
              {criacao.introducaoCriacao.titulo}
            </h2>
            <RichBlocks
              blocos={criacao.introducaoCriacao.conteudo}
              onAbrirAncora={onAbrirAncora}
            />
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-crimson">
                {criacao.atributos.titulo}
              </h2>
              <div className="mt-2">
                <RichBlocks
                  blocos={criacao.atributos.introducao}
                  onAbrirAncora={onAbrirAncora}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {criacao.atributos.lista.map((attr) => (
                <article key={attr.id} className="surface-card rounded-xl p-4 sm:p-5 space-y-2">
                  <h3 className="font-display text-lg font-bold text-ink border-b border-parchment pb-1.5">
                    {attr.nome}
                  </h3>
                  <RichBlocks blocos={attr.descricao} onAbrirAncora={onAbrirAncora} />
                </article>
              ))}
            </div>

            <div className="surface-elevated rounded-xl p-4 sm:p-5 space-y-2">
              <h3 className="font-display text-base font-bold text-ink">
                {criacao.atributos.visaoGeralModificadores.titulo}
              </h3>
              <RichBlocks
                blocos={criacao.atributos.visaoGeralModificadores.conteudo}
                onAbrirAncora={onAbrirAncora}
              />
            </div>
          </section>

          {/* Agradecimentos recolhíveis */}
          <section className="surface-card rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setMostrarAgradecimentos((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left font-display text-sm font-bold text-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <span>
                {criacao.agradecimentos.titulo} &amp; Créditos do Documento ({criacao.metadados.cabecalho.subtitulos.join(' — ')})
              </span>
              {mostrarAgradecimentos ? (
                <ChevronUp className="h-4 w-4 text-ink-muted" />
              ) : (
                <ChevronDown className="h-4 w-4 text-ink-muted" />
              )}
            </button>
            {mostrarAgradecimentos && (
              <div className="border-t border-parchment p-4 sm:p-5">
                <RichBlocks
                  blocos={criacao.agradecimentos.conteudo}
                  onAbrirAncora={onAbrirAncora}
                />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
