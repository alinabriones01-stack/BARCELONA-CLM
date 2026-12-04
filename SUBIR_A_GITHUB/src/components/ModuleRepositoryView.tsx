import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Download,
  FileText,
  Kanban,
  Search,
  Sparkles,
  Table2,
  UploadCloud,
} from 'lucide-react'
import { CONTRACT_STAGES, MODULE_MAP, STAGE_MAP } from '../data/modulesConfig'
import type { ContractModuleId, ContractRecord, ContractStage, RiskLevel } from '../types/contract'
import { daysUntil, exportModuleCsv, formatUsd } from '../utils/storage'
import { ModuleIcon } from './ModuleIcon'

interface ModuleRepositoryViewProps {
  moduleId: ContractModuleId | 'all'
  contracts: ContractRecord[]
  onSelectContract: (contract: ContractRecord) => void
  onOpenUpload: (defaultModule?: ContractModuleId) => void
}

export function ModuleRepositoryView({
  moduleId,
  contracts,
  onSelectContract,
  onOpenUpload,
}: ModuleRepositoryViewProps) {
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<ContractStage | 'all'>('all')
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all')
  const [viewMode, setViewMode] = useState<'table' | 'pipeline'>('table')

  const modConfig = moduleId === 'all' ? null : MODULE_MAP[moduleId]

  const scopedContracts = useMemo(() => {
    return contracts.filter((c) => {
      if (moduleId !== 'all' && c.moduleId !== moduleId) return false
      if (stageFilter !== 'all' && c.stage !== stageFilter) return false
      if (riskFilter !== 'all' && c.riskLevel !== riskFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const hay = `${c.code} ${c.title} ${c.counterparty} ${c.taxId} ${c.ownerName} ${Object.values(c.moduleFields).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [contracts, moduleId, stageFilter, riskFilter, search])

  const totalAmount = scopedContracts.reduce((sum, c) => sum + c.amountUsd, 0)

  return (
    <div className="space-y-5">
      {/* Module Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#111318] text-[#FFD100]"
            >
              {modConfig ? (
                <ModuleIcon moduleId={modConfig.id} className="h-6 w-6" />
              ) : (
                <FileText className="h-6 w-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {modConfig && (
                  <span className="rounded-md bg-[#FFD100] px-2 py-0.5 text-xs font-extrabold text-[#111318]">
                    MÓDULO 0{modConfig.number}
                  </span>
                )}
                <h1 className="font-display text-xl font-bold text-[#111318]">
                  {modConfig ? `Contratos de ${modConfig.name}` : 'Repositorio General de Contratos'}
                </h1>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {modConfig
                  ? `${modConfig.description} Responsable: ${modConfig.ownerArea}.`
                  : 'Vista unificada de los 7 módulos contractuales de Barcelona Sporting Club.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportModuleCsv(moduleId, scopedContracts)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUpload(moduleId === 'all' ? undefined : moduleId)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD100] px-4 py-2 text-xs font-bold text-[#111318] shadow-xs transition hover:bg-[#F2C400]"
            >
              <UploadCloud className="h-3.5 w-3.5 stroke-[2.3]" />
              <span>Subir Contrato</span>
            </button>
          </div>
        </div>

        {/* Module Summary Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-slate-500">
              Mostrando <strong className="text-[#111318]">{scopedContracts.length}</strong> contratos
            </span>
            <span className="text-slate-500">
              Valor filtrado: <strong className="text-[#111318]">{formatUsd(totalAmount)}</strong>
            </span>
            {modConfig && (
              <div className="hidden items-center gap-1.5 md:flex">
                <span className="text-slate-400">Cláusulas estándar:</span>
                {modConfig.standardClauses.slice(0, 2).map((cl) => (
                  <span key={cl} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                    {cl}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'table' ? 'bg-white text-[#111318] shadow-2xs' : 'text-slate-500'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Tabla</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pipeline')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'pipeline' ? 'bg-white text-[#111318] shadow-2xs' : 'text-slate-500'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Etapas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, contraparte, RUC/Cédula, jugador, sponsor o palabra clave..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-[#111318] placeholder:text-slate-400 focus:border-[#111318] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as ContractStage | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#111318] focus:outline-none"
          >
            <option value="all">Todas las etapas</option>
            {CONTRACT_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as RiskLevel | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#111318] focus:outline-none"
          >
            <option value="all">Todo nivel de riesgo</option>
            <option value="bajo">Riesgo Bajo</option>
            <option value="medio">Riesgo Medio</option>
            <option value="alto">Riesgo Alto</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {scopedContracts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF8D6] text-[#111318]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-display text-base font-bold text-[#111318]">
            No hay contratos que coincidan
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Ajusta los filtros de búsqueda o sube un nuevo documento para que el clasificador lo asigne automáticamente.
          </p>
          <button
            type="button"
            onClick={() => onOpenUpload(moduleId === 'all' ? undefined : moduleId)}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FFD100] px-4 py-2 text-xs font-bold text-[#111318]"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Subir Contrato</span>
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Ironclad-style Dynamic Repository Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-3">Contrato / Código</th>
                  {moduleId === 'all' && <th className="px-3 py-3">Módulo</th>}
                  <th className="px-3 py-3">Contraparte / RUC-CI</th>
                  <th className="hidden px-3 py-3 2xl:table-cell">Dato Clave</th>
                  <th className="px-3 py-3">Etapa CLM</th>
                  <th className="px-3 py-3">Riesgo</th>
                  <th className="px-3 py-3 text-right">Monto USD</th>
                  <th className="px-3 py-3">Vencimiento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedContracts.map((c) => {
                  const mod = MODULE_MAP[c.moduleId]
                  const stage = STAGE_MAP[c.stage]
                  const days = daysUntil(c.endDate)
                  const firstFieldVal = Object.values(c.moduleFields).find((v) => v && v.trim()) || c.ownerName

                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectContract(c)}
                      className="cursor-pointer transition hover:bg-[#FFFDF2]"
                    >
                      <td className="max-w-[240px] px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-500">
                            {c.code}
                          </span>
                          {c.wasAutoClassified && (
                            <span
                              title={`Clasificación automática: ${c.classificationConfidence}%`}
                              className="inline-flex items-center gap-0.5 rounded bg-[#FFF8D6] px-1.5 py-0.5 text-[10px] font-bold text-[#111318]"
                            >
                              <Sparkles className="h-2.5 w-2.5 text-amber-600" />
                              {c.classificationConfidence}%
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-semibold text-[#111318]">{c.title}</p>
                      </td>
                      {moduleId === 'all' && (
                        <td className="px-3 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${mod.badgeBg} ${mod.badgeText}`}>
                            <ModuleIcon moduleId={c.moduleId} className="h-3 w-3" />
                            {mod.name}
                          </span>
                        </td>
                      )}
                      <td className="max-w-[180px] px-3 py-3">
                        <p className="truncate font-medium text-slate-800">{c.counterparty}</p>
                        <p className="text-[11px] text-slate-400">{c.taxId}</p>
                      </td>
                      <td className="hidden max-w-[180px] truncate px-3 py-3 text-slate-600 2xl:table-cell">
                        {firstFieldVal}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${stage.pillBg} ${stage.pillText}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${stage.dotColor}`} />
                          {stage.shortLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <RiskPill level={c.riskLevel} />
                      </td>
                      <td className="px-3 py-3 text-right font-semibold whitespace-nowrap text-[#111318]">
                        {formatUsd(c.amountUsd)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <p className="font-medium text-slate-700">{c.endDate}</p>
                        <p
                          className={`text-[11px] ${
                            days < 0
                              ? 'font-semibold text-[#C8102E]'
                              : days <= 45
                                ? 'font-semibold text-amber-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {days < 0 ? `Vencido (${Math.abs(days)}d)` : `${days} días rest.`}
                        </p>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Ironclad-style Lifecycle Stage Pipeline View */
        <div className="flex gap-4 overflow-x-auto pb-2">
          {CONTRACT_STAGES.filter((s) => s.id !== 'archivado').map((stage) => {
            const items = scopedContracts.filter((c) => c.stage === stage.id)
            return (
              <div
                key={stage.id}
                className="flex w-72 shrink-0 flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${stage.dotColor}`} />
                    <h3 className="text-xs font-bold text-[#111318]">{stage.shortLabel}</h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 shadow-2xs">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {items.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-[11px] text-slate-400">
                      Sin contratos en esta etapa
                    </div>
                  ) : (
                    items.map((c) => {
                      const mod = MODULE_MAP[c.moduleId]
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectContract(c)}
                          className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-3 text-left shadow-2xs transition hover:border-[#FFD100] hover:shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${mod.badgeBg} ${mod.badgeText}`}>
                              {mod.name}
                            </span>
                            <RiskPill level={c.riskLevel} />
                          </div>
                          <p className="mt-2 line-clamp-2 text-xs font-bold text-[#111318]">
                            {c.title}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-slate-500">
                            {c.counterparty}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                            <span className="font-bold text-[#111318]">{formatUsd(c.amountUsd)}</span>
                            <span className="text-slate-400">{c.endDate}</span>
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function RiskPill({ level }: { level: RiskLevel }) {
  if (level === 'alto') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-[#C8102E]">
        <AlertCircle className="h-3 w-3" />
        Alto
      </span>
    )
  }
  if (level === 'medio') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
        Medio
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
      Bajo
    </span>
  )
}
