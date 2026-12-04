import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { CONTRACT_MODULES, CONTRACT_STAGES, MODULE_MAP, STAGE_MAP } from '../data/modulesConfig'
import type { ContractModuleId, ContractRecord, ContractStage } from '../types/contract'
import { daysUntil, formatUsd } from '../utils/storage'
import { ModuleIcon } from './ModuleIcon'
import { RiskPill } from './ModuleRepositoryView'

interface ContractDetailDrawerProps {
  contract: ContractRecord | null
  onClose: () => void
  onUpdateContract: (updated: ContractRecord) => void
  onDeleteContract: (id: string) => void
}

export function ContractDetailDrawer({
  contract,
  onClose,
  onUpdateContract,
  onDeleteContract,
}: ContractDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<'resumen' | 'clasificacion' | 'documento' | 'bitacora'>('resumen')
  const [newNote, setNewNote] = useState('')

  if (!contract) return null

  const mod = MODULE_MAP[contract.moduleId]
  const stage = STAGE_MAP[contract.stage]
  const days = daysUntil(contract.endDate)

  const handleStageChange = (nextStage: ContractStage) => {
    if (nextStage === contract.stage) return
    const now = new Date().toISOString()
    onUpdateContract({
      ...contract,
      stage: nextStage,
      updatedAt: now,
      auditTrail: [
        {
          id: `aud-${Date.now()}`,
          timestamp: now,
          actor: 'Equipo Legal BSC',
          action: 'Cambio de Etapa',
          detail: `Movido de "${STAGE_MAP[contract.stage].label}" a "${STAGE_MAP[nextStage].label}".`,
        },
        ...contract.auditTrail,
      ],
    })
  }

  const handleModuleReassign = (nextModule: ContractModuleId) => {
    if (nextModule === contract.moduleId) return
    const now = new Date().toISOString()
    onUpdateContract({
      ...contract,
      moduleId: nextModule,
      updatedAt: now,
      auditTrail: [
        {
          id: `aud-${Date.now()}`,
          timestamp: now,
          actor: 'Equipo Legal BSC',
          action: 'Reclasificación Manual',
          detail: `Reasignado de ${MODULE_MAP[contract.moduleId].name} a ${MODULE_MAP[nextModule].name}.`,
        },
        ...contract.auditTrail,
      ],
    })
  }

  const handleFieldChange = (key: string, value: string) => {
    onUpdateContract({
      ...contract,
      updatedAt: new Date().toISOString(),
      moduleFields: {
        ...contract.moduleFields,
        [key]: value,
      },
    })
  }

  const handleApprovalToggle = (key: keyof ContractRecord['approvals']) => {
    const nextVal = !contract.approvals[key]
    const now = new Date().toISOString()
    onUpdateContract({
      ...contract,
      updatedAt: now,
      approvals: {
        ...contract.approvals,
        [key]: nextVal,
      },
      auditTrail: [
        {
          id: `aud-${Date.now()}`,
          timestamp: now,
          actor: 'Equipo Legal BSC',
          action: 'Control de Aprobación',
          detail: `${key === 'legalReview' ? 'Revisión Legal' : key === 'financeReview' ? 'Visto Bueno Financiero' : 'Firma Presidencia'}: ${nextVal ? 'Aprobado' : 'Pendiente'}.`,
        },
        ...contract.auditTrail,
      ],
    })
  }

  const handleAddNote = () => {
    if (!newNote.trim()) return
    const now = new Date().toISOString()
    onUpdateContract({
      ...contract,
      updatedAt: now,
      notes: [
        {
          id: `note-${Date.now()}`,
          timestamp: now,
          author: 'Abg. Equipo Legal BSC',
          role: 'Dirección Legal',
          text: newNote.trim(),
        },
        ...contract.notes,
      ],
      auditTrail: [
        {
          id: `aud-${Date.now()}`,
          timestamp: now,
          actor: 'Equipo Legal BSC',
          action: 'Nota Legal Añadida',
          detail: newNote.trim().slice(0, 80),
        },
        ...contract.auditTrail,
      ],
    })
    setNewNote('')
  }

  const currentStageIndex = CONTRACT_STAGES.findIndex((s) => s.id === contract.stage)
  const nextStage = CONTRACT_STAGES[currentStageIndex + 1]

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="border-b border-slate-200 bg-[#111318] px-6 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#FFD100] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#111318]">
                  {contract.code}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                  <ModuleIcon moduleId={contract.moduleId} className="h-3 w-3 text-[#FFD100]" />
                  {mod.number}. {mod.name}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${stage.pillBg} ${stage.pillText}`}>
                  {stage.label}
                </span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-white">
                {contract.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                {contract.counterparty} · {contract.taxId} · {formatUsd(contract.amountUsd)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Ironclad-inspired Lifecycle Stepper */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 p-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {CONTRACT_STAGES.filter((s) => s.id !== 'archivado').map((s) => {
                const active = s.id === contract.stage
                const passed = s.order < stage.order
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleStageChange(s.id)}
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-[#FFD100] text-[#111318]'
                        : passed
                          ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                          : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                )
              })}
            </div>
            {nextStage && nextStage.id !== 'archivado' && (
              <button
                type="button"
                onClick={() => handleStageChange(nextStage.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C8102E] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-red-700"
              >
                <span>Avanzar a {nextStage.shortLabel}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          {(
            [
              { id: 'resumen', label: 'Datos del Módulo' },
              { id: 'clasificacion', label: 'Clasificación y Riesgos' },
              { id: 'documento', label: 'Texto del Contrato' },
              { id: 'bitacora', label: `Notas y Bitácora (${contract.notes.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`cursor-pointer border-b-2 px-3 py-3 text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'border-[#111318] text-[#111318]'
                  : 'border-transparent text-slate-500 hover:text-[#111318]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'resumen' && (
            <>
              {/* Approvals Bar */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Matriz de Aprobación BSC
                  </h3>
                  <RiskPill level={contract.riskLevel} />
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { key: 'legalReview', label: 'Revisión Legal' },
                      { key: 'financeReview', label: 'Visto Bueno Financiero' },
                      { key: 'boardSignature', label: 'Firma Presidencia' },
                    ] as const
                  ).map((ap) => {
                    const checked = contract.approvals[ap.key]
                    return (
                      <button
                        key={ap.key}
                        type="button"
                        onClick={() => handleApprovalToggle(ap.key)}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}
                        />
                        <span>{ap.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Core Metadata + Module Reclassification */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    Módulo Asignado
                  </label>
                  <select
                    value={contract.moduleId}
                    onChange={(e) => handleModuleReassign(e.target.value as ContractModuleId)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#111318]"
                  >
                    {CONTRACT_MODULES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.number}. {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    Vigencia / Vencimiento
                  </label>
                  <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-[#111318]">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {contract.startDate} → {contract.endDate} (
                      {days >= 0 ? `${days}d` : `Vencido`})
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-400">
                    Resumen Ejecutivo
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {contract.summary}
                  </p>
                </div>
              </div>

              {/* Tailored Fields for This Module */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Campos Específicos · Módulo {mod.name}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {mod.fields.map((f) => (
                    <div key={f.key}>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        {f.label}
                      </label>
                      {f.type === 'select' && f.options ? (
                        <select
                          value={contract.moduleFields[f.key] || ''}
                          onChange={(e) => handleFieldChange(f.key, e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318]"
                        >
                          <option value="">Seleccionar…</option>
                          {f.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={contract.moduleFields[f.key] || ''}
                          placeholder={f.placeholder}
                          onChange={(e) => handleFieldChange(f.key, e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'clasificacion' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-[#FFFDF2] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111318]">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    Análisis del Clasificador Automático
                  </span>
                  <span className="rounded-full bg-[#111318] px-2.5 py-0.5 text-[11px] font-bold text-[#FFD100]">
                    {contract.classificationConfidence}% Confianza
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {contract.classificationReasoning}
                </p>
                {contract.classificationKeywords.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {contract.classificationKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#111318] border border-amber-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <AlertTriangle className="h-4 w-4 text-[#C8102E]" />
                  Riesgos y Cláusulas Sensibles Detectadas
                </h3>
                {contract.riskFlags.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    No se detectaron cláusulas de alto riesgo en la revisión automática.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {contract.riskFlags.map((flag) => (
                      <div
                        key={flag.label}
                        className="rounded-lg border border-red-100 bg-red-50/50 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#C8102E]">
                            {flag.label}
                          </span>
                          <RiskPill level={flag.severity} />
                        </div>
                        <p className="mt-1 text-xs text-slate-700">{flag.excerpt}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Checklist de Cláusulas Estándar ({mod.name})
                </h3>
                <ul className="mt-3 space-y-2">
                  {mod.standardClauses.map((cl) => (
                    <li key={cl} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{cl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'documento' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#111318]">
                  <FileText className="h-4 w-4" />
                  {contract.fileName} ({contract.fileFormat})
                </span>
                <span>{Math.max(1, Math.round(contract.fileSizeBytes / 1024))} KB</span>
              </div>
              <pre className="max-h-[460px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-800">
                {contract.rawText || 'No hay texto completo almacenado para este documento.'}
              </pre>
            </div>
          )}

          {activeTab === 'bitacora' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <label className="block text-xs font-bold text-[#111318]">
                  Agregar observación legal
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNote()
                    }}
                    placeholder="Ej. Pendiente adendum de bonos o verificación RUC..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#111318] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#111318] px-3 py-2 text-xs font-bold text-[#FFD100]"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    <span>Guardar</span>
                  </button>
                </div>
              </div>

              {contract.notes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Notas del Equipo Legal
                  </h4>
                  {contract.notes.map((n) => (
                    <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-semibold text-[#111318]">{n.author}</span>
                        <span>{new Date(n.timestamp).toLocaleString('es-EC')}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{n.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Historial de Auditoría CLM
                </h4>
                {contract.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400">Sin movimientos recientes registrados.</p>
                ) : (
                  contract.auditTrail.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#111318]">{a.action}</p>
                        <p className="text-slate-600">{a.detail}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {new Date(a.timestamp).toLocaleDateString('es-EC')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={() => {
              onDeleteContract(contract.id)
              onClose()
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Eliminar Contrato</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-[#111318] px-4 py-2 text-xs font-bold text-[#FFD100]"
          >
            Cerrar Inspector
          </button>
        </div>
      </div>
    </div>
  )
}
