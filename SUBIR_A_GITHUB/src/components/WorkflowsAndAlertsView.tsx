import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import { MODULE_MAP, STAGE_MAP } from '../data/modulesConfig'
import type { ContractRecord, ContractStage } from '../types/contract'
import { daysUntil, formatUsd } from '../utils/storage'
import { ModuleIcon } from './ModuleIcon'
import { RiskPill } from './ModuleRepositoryView'

interface WorkflowsAndAlertsViewProps {
  mode: 'workflows' | 'alerts'
  contracts: ContractRecord[]
  onSelectContract: (contract: ContractRecord) => void
  onAdvanceStage: (contract: ContractRecord, nextStage: ContractStage) => void
}

const NEXT_STAGE: Partial<Record<ContractStage, ContractStage>> = {
  borrador: 'revision_legal',
  revision_legal: 'aprobacion',
  aprobacion: 'firma',
  firma: 'vigente',
}

export function WorkflowsAndAlertsView({
  mode,
  contracts,
  onSelectContract,
  onAdvanceStage,
}: WorkflowsAndAlertsViewProps) {
  if (mode === 'workflows') {
    const inFlow = contracts.filter((c) =>
      ['borrador', 'revision_legal', 'aprobacion', 'firma'].includes(c.stage),
    )

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111318] text-[#FFD100]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#111318]">
                Flujos de Aprobación y Firma
              </h1>
              <p className="text-xs text-slate-500">
                Bandeja unificada de contratos en revisión legal, visto bueno financiero o firma presidencial.
              </p>
            </div>
          </div>
        </div>

        {inFlow.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-3 font-display text-base font-bold text-[#111318]">
              Todo al día
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              No hay contratos pendientes de revisión o firma en este momento.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {inFlow.map((c) => {
              const mod = MODULE_MAP[c.moduleId]
              const stage = STAGE_MAP[c.stage]
              const next = NEXT_STAGE[c.stage]
              return (
                <div
                  key={c.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#FFD100]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${mod.badgeBg} ${mod.badgeText}`}>
                        <ModuleIcon moduleId={c.moduleId} className="h-3 w-3" />
                        {mod.name}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stage.pillBg} ${stage.pillText}`}>
                        {stage.label}
                      </span>
                    </div>
                    <h3
                      onClick={() => onSelectContract(c)}
                      className="mt-2.5 cursor-pointer font-display text-sm font-bold text-[#111318] hover:text-[#0A2E5C]"
                    >
                      {c.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {c.counterparty} · {formatUsd(c.amountUsd)} · Responsable: {c.ownerName}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      <ApprovalChip label="Legal" ok={c.approvals.legalReview} />
                      <ApprovalChip label="Finanzas" ok={c.approvals.financeReview} />
                      <ApprovalChip label="Presidencia" ok={c.approvals.boardSignature} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectContract(c)}
                      className="cursor-pointer text-xs font-semibold text-slate-600 hover:text-[#111318]"
                    >
                      Abrir inspector completo
                    </button>
                    {next && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStage(c, next)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD100] px-3.5 py-1.5 text-xs font-bold text-[#111318] transition hover:bg-[#F2C400]"
                      >
                        <span>Avanzar a {STAGE_MAP[next].shortLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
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

  // Alerts mode
  const alerts = contracts.filter(
    (c) =>
      c.stage === 'por_vencer' ||
      c.riskLevel === 'alto' ||
      (c.stage !== 'archivado' && daysUntil(c.endDate) <= 60),
  )

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8102E] text-white">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#111318]">
              Alertas de Vencimiento y Riesgo Legal
            </h1>
            <p className="text-xs text-slate-500">
              Contratos próximos a vencer (≤ 60 días), renovaciones automáticas o cláusulas de riesgo alto.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((c) => {
          const mod = MODULE_MAP[c.moduleId]
          const days = daysUntil(c.endDate)
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectContract(c)}
              className="flex w-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-[#C8102E]/40 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500">{c.code}</span>
                  <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${mod.badgeBg} ${mod.badgeText}`}>
                    {mod.name}
                  </span>
                  <RiskPill level={c.riskLevel} />
                </div>
                <p className="font-display text-sm font-bold text-[#111318]">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.counterparty} · {formatUsd(c.amountUsd)}
                  {c.riskFlags[0] ? ` · Alerta: ${c.riskFlags[0].label}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#C8102E]">
                    {days <= 45 ? <AlertTriangle className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                    <span>{days < 0 ? `Vencido hace ${Math.abs(days)}d` : `Vence en ${days} días`}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Fecha fin: {c.endDate}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ApprovalChip({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
        ok ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'
      }`}
    >
      <CheckCircle2 className={`h-3 w-3 ${ok ? 'text-emerald-600' : 'text-slate-400'}`} />
      {label}
    </span>
  )
}
