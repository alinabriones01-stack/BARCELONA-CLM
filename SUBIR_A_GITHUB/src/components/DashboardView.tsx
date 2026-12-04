import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { CONTRACT_MODULES, CONTRACT_STAGES, MODULE_MAP, STAGE_MAP } from '../data/modulesConfig'
import type { ContractModuleId, ContractRecord } from '../types/contract'
import { daysUntil, formatUsd } from '../utils/storage'
import { ModuleIcon } from './ModuleIcon'

interface DashboardViewProps {
  contracts: ContractRecord[]
  onOpenModule: (moduleId: ContractModuleId) => void
  onOpenContract: (contract: ContractRecord) => void
  onOpenUpload: () => void
  onOpenAlerts: () => void
}

export function DashboardView({
  contracts,
  onOpenModule,
  onOpenContract,
  onOpenUpload,
  onOpenAlerts,
}: DashboardViewProps) {
  const totalValue = contracts
    .filter((c) => c.stage !== 'archivado')
    .reduce((sum, c) => sum + c.amountUsd, 0)

  const activeCount = contracts.filter((c) => c.stage === 'vigente').length
  const inReviewCount = contracts.filter((c) =>
    ['borrador', 'revision_legal', 'aprobacion', 'firma'].includes(c.stage),
  ).length
  const expiringOrHighRisk = contracts.filter(
    (c) => c.stage === 'por_vencer' || (c.stage === 'vigente' && daysUntil(c.endDate) <= 45) || c.riskLevel === 'alto',
  )

  return (
    <div className="space-y-6">
      {/* Hero Banner inspired by Ironclad + Barcelona SC identity */}
      <section className="relative overflow-hidden rounded-2xl border border-[#111318]/10 bg-[#111318] p-6 text-white shadow-sm">
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#FFD100]/15 blur-2xl" />
        <div className="absolute right-10 bottom-0 h-28 w-28 rounded-full bg-[#C8102E]/20 blur-xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD100]/30 bg-[#FFD100]/10 px-3 py-1 text-xs font-semibold text-[#FFD100]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Clasificación Automática Legal · 7 Módulos Especializados</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Centro de Gestión Contractual — Barcelona SC
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Sube cualquier contrato en PDF, Word o texto y el sistema identificará automáticamente a cuál de los{' '}
              <span className="font-semibold text-[#FFD100]">7 módulos</span> pertenece, extraerá sus cláusulas clave y controlará su ciclo de vida completo hasta la firma y renovación.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FFD100] px-5 py-3 text-sm font-bold text-[#111318] shadow-sm transition hover:bg-[#F2C400]"
            >
              <UploadCloud className="h-4 w-4 stroke-[2.3]" />
              <span>Subir Contrato Ahora</span>
            </button>
          </div>
        </div>
      </section>

      {/* Executive KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Contratos en Repositorio"
          value={String(contracts.length)}
          subtitle={`${activeCount} vigentes en ejecución`}
          icon={<FileText className="h-5 w-5 text-[#111318]" />}
          accentClass="bg-[#FFD100]"
        />
        <KpiCard
          title="Valor Contractual Gestionado"
          value={formatUsd(totalValue)}
          subtitle="Suma de acuerdos activos y en curso"
          icon={<DollarSign className="h-5 w-5 text-white" />}
          accentClass="bg-[#0A2E5C]"
        />
        <KpiCard
          title="En Flujo de Aprobación"
          value={String(inReviewCount)}
          subtitle="Borrador, revisión legal o firma"
          icon={<Clock className="h-5 w-5 text-white" />}
          accentClass="bg-[#111318]"
        />
        <KpiCard
          title="Alertas y Riesgo Alto"
          value={String(expiringOrHighRisk.length)}
          subtitle="Requieren atención legal prioritaria"
          icon={<AlertTriangle className="h-5 w-5 text-white" />}
          accentClass="bg-[#C8102E]"
          onClick={onOpenAlerts}
        />
      </section>

      {/* 7 Modules Organized Directory */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111318]">
              Módulos de Contratos (7 Áreas)
            </h2>
            <p className="text-xs text-slate-500">
              Cada documento subido se organiza automáticamente en su módulo correspondiente.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {CONTRACT_MODULES.map((mod) => {
            const modContracts = contracts.filter((c) => c.moduleId === mod.id)
            const modValue = modContracts.reduce((s, c) => s + c.amountUsd, 0)
            const pending = modContracts.filter((c) =>
              ['borrador', 'revision_legal', 'aprobacion', 'firma'].includes(c.stage),
            ).length

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#FFD100] hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-[#111318]"
                      style={{ backgroundColor: `${mod.accentHex}22`, border: `1px solid ${mod.accentHex}55` }}
                    >
                      <ModuleIcon moduleId={mod.id} className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#111318]">
                      {modContracts.length} {modContracts.length === 1 ? 'contrato' : 'contratos'}
                    </span>
                  </div>

                  <div className="mt-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-400">0{mod.number}</span>
                      <h3 className="font-display text-base font-bold text-[#111318] group-hover:text-[#0A2E5C]">
                        {mod.name}
                      </h3>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {mod.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="block text-[11px] text-slate-400">Monto acumulado</span>
                    <span className="font-semibold text-[#111318]">{formatUsd(modValue)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pending > 0 && (
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        {pending} en trámite
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#111318]" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Lifecycle Funnel & Priority Alerts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Ironclad-inspired Lifecycle Pipeline Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318]">
                Ciclo de Vida Contractual (CLM)
              </h2>
              <p className="text-xs text-slate-500">
                Distribución actual de expedientes desde el borrador hasta su ejecución.
              </p>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="space-y-3">
            {CONTRACT_STAGES.filter((s) => s.id !== 'archivado').map((stage) => {
              const count = contracts.filter((c) => c.stage === stage.id).length
              const pct = contracts.length > 0 ? Math.round((count / contracts.length) * 100) : 0
              return (
                <div key={stage.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${stage.dotColor}`} />
                      {stage.label}
                    </span>
                    <span className="font-semibold text-[#111318]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#111318] transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, count > 0 ? 6 : 0)}%`,
                        backgroundColor: stage.id === 'vigente' ? '#10B981' : stage.id === 'por_vencer' ? '#C8102E' : '#FFD100',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Priority Alerts & Recent Contracts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318]">
                Atención Prioritaria
              </h2>
              <p className="text-xs text-slate-500">
                Contratos por vencer, riesgo alto o en etapa de firma.
              </p>
            </div>
            <ShieldAlert className="h-5 w-5 text-[#C8102E]" />
          </div>

          <div className="space-y-2.5">
            {contracts
              .filter((c) => c.stage === 'por_vencer' || c.stage === 'firma' || c.riskLevel === 'alto')
              .slice(0, 5)
              .map((contract) => {
                const mod = MODULE_MAP[contract.moduleId]
                const stage = STAGE_MAP[contract.stage]
                const days = daysUntil(contract.endDate)
                return (
                  <button
                    key={contract.id}
                    type="button"
                    onClick={() => onOpenContract(contract)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition hover:border-[#FFD100] hover:bg-[#FFFDF2]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${mod.badgeBg} ${mod.badgeText}`}>
                          {mod.name}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${stage.pillBg} ${stage.pillText}`}>
                          {stage.shortLabel}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-[#111318]">
                        {contract.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {contract.counterparty} · {days >= 0 ? `Vence en ${days} días` : `Vencido hace ${Math.abs(days)} días`}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                )
              })}
          </div>
        </div>
      </section>
    </div>
  )
}

interface KpiCardProps {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
  accentClass: string
  onClick?: () => void
}

function KpiCard({ title, value, subtitle, icon, accentClass, onClick }: KpiCardProps) {
  const Wrapper = onClick ? 'button' : 'div'
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs ${
        onClick ? 'cursor-pointer transition hover:border-[#C8102E]/40 hover:shadow-md' : ''
      }`}
    >
      <div>
        <p className="text-xs font-medium text-slate-500">{title}</p>
        <p className="mt-1.5 font-display text-2xl font-extrabold text-[#111318]">{value}</p>
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClass}`}>
        {icon}
      </div>
    </Wrapper>
  )
}
