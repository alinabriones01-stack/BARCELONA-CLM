import { useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileText,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react'
import { CONTRACT_MODULES, CONTRACT_STAGES, MODULE_MAP } from '../data/modulesConfig'
import { SAMPLE_TEST_CONTRACTS } from '../data/seedContracts'
import type {
  ClassificationResult,
  ContractModuleId,
  ContractRecord,
  ContractStage,
} from '../types/contract'
import { classifyContract } from '../utils/classifier'
import { extractTextFromFile } from '../utils/fileExtractor'
import { generateContractCode } from '../utils/storage'
import { ModuleIcon } from './ModuleIcon'

interface UploadClassifierModalProps {
  isOpen: boolean
  onClose: () => void
  existingContracts: ContractRecord[]
  defaultModuleHint?: ContractModuleId
  onSaveContracts: (newContracts: ContractRecord[]) => void
}

interface PendingIntakeItem {
  localId: string
  fileName: string
  fileFormat: string
  fileSizeBytes: number
  rawText: string
  warning?: string
  classification: ClassificationResult
  selectedModule: ContractModuleId
  stage: ContractStage
  title: string
  counterparty: string
  taxId: string
  amountUsd: string
  startDate: string
  endDate: string
  ownerName: string
  moduleFields: Record<string, string>
}

export function UploadClassifierModal({
  isOpen,
  onClose,
  existingContracts,
  onSaveContracts,
}: UploadClassifierModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [pasteFileName, setPasteFileName] = useState('Contrato_Nuevo_BSC.txt')
  const [pasteText, setPasteText] = useState('')
  const [pendingItems, setPendingItems] = useState<PendingIntakeItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)

  if (!isOpen) return null

  const activeItem = pendingItems[activeIndex] ?? null

  const createPendingItem = (
    fileName: string,
    fileFormat: string,
    fileSizeBytes: number,
    rawText: string,
    warning?: string,
  ): PendingIntakeItem => {
    const classification = classifyContract(rawText, fileName)
    return {
      localId: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fileName,
      fileFormat,
      fileSizeBytes,
      rawText,
      warning,
      classification,
      selectedModule: classification.detectedModule,
      stage: 'revision_legal',
      title: classification.extracted.title,
      counterparty: classification.extracted.counterparty,
      taxId: classification.extracted.taxId,
      amountUsd: classification.extracted.amountUsd ? String(classification.extracted.amountUsd) : '0',
      startDate: classification.extracted.startDate,
      endDate: classification.extracted.endDate,
      ownerName: 'Abg. Martín Vera',
      moduleFields: { ...classification.extracted.moduleFields },
    }
  }

  const handleFiles = async (files: FileList | File[]) => {
    const arr = Array.from(files)
    if (arr.length === 0) return
    setIsProcessing(true)
    const created: PendingIntakeItem[] = []

    for (const file of arr) {
      const extracted = await extractTextFromFile(file)
      const item = createPendingItem(
        file.name,
        extracted.format,
        file.size,
        extracted.text,
        extracted.warning,
      )
      created.push(item)
    }

    setPendingItems((prev) => {
      const next = [...prev, ...created]
      setActiveIndex(prev.length)
      return next
    })
    setIsProcessing(false)
  }

  const handleAnalyzePastedText = () => {
    if (!pasteText.trim()) return
    const item = createPendingItem(
      pasteFileName.trim() || 'Contrato_Pegado.txt',
      'TXT',
      new Blob([pasteText]).size,
      pasteText,
    )
    setPendingItems((prev) => {
      const next = [...prev, item]
      setActiveIndex(prev.length)
      return next
    })
    setPasteText('')
  }

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_TEST_CONTRACTS.find((s) => s.id === sampleId)
    if (!sample) return
    const item = createPendingItem(
      sample.fileName,
      'TXT',
      new Blob([sample.content]).size,
      sample.content,
    )
    setPendingItems((prev) => {
      const next = [...prev, item]
      setActiveIndex(prev.length)
      return next
    })
  }

  const updateActiveItem = (updater: (item: PendingIntakeItem) => PendingIntakeItem) => {
    setPendingItems((prev) =>
      prev.map((item, idx) => (idx === activeIndex ? updater(item) : item)),
    )
  }

  const handleReclassifyFromRawText = (newRawText: string) => {
    updateActiveItem((item) => {
      const nextClass = classifyContract(newRawText, item.fileName)
      return {
        ...item,
        rawText: newRawText,
        warning: undefined,
        classification: nextClass,
        selectedModule: nextClass.detectedModule,
        title: nextClass.extracted.title,
        counterparty: nextClass.extracted.counterparty,
        taxId: nextClass.extracted.taxId,
        amountUsd: nextClass.extracted.amountUsd ? String(nextClass.extracted.amountUsd) : item.amountUsd,
        startDate: nextClass.extracted.startDate,
        endDate: nextClass.extracted.endDate,
        moduleFields: { ...nextClass.extracted.moduleFields },
      }
    })
  }

  const handleSaveAll = () => {
    if (pendingItems.length === 0) return
    const now = new Date().toISOString()
    let rollingExisting = [...existingContracts]

    const createdRecords: ContractRecord[] = pendingItems.map((item) => {
      const code = generateContractCode(item.selectedModule, rollingExisting)
      const record: ContractRecord = {
        id: `ctr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        code,
        moduleId: item.selectedModule,
        wasAutoClassified: item.selectedModule === item.classification.detectedModule,
        classificationConfidence: item.classification.confidence,
        classificationKeywords: item.classification.matchedKeywords,
        classificationReasoning: item.classification.reasoning,
        title: item.title.trim() || item.fileName,
        counterparty: item.counterparty.trim() || 'Contraparte por definir',
        taxId: item.taxId.trim() || 'Por verificar',
        stage: item.stage,
        riskLevel: item.classification.extracted.riskLevel,
        riskFlags: item.classification.extracted.riskFlags,
        amountUsd: Number.parseFloat(item.amountUsd) || 0,
        currency: 'USD',
        startDate: item.startDate,
        endDate: item.endDate,
        autoRenew: item.classification.extracted.riskFlags.some((f) =>
          f.label.toLowerCase().includes('renovación'),
        ),
        ownerName: item.ownerName,
        fileName: item.fileName,
        fileFormat: item.fileFormat,
        fileSizeBytes: item.fileSizeBytes,
        uploadedAt: now,
        updatedAt: now,
        summary: item.classification.extracted.summary,
        rawText: item.rawText,
        moduleFields: item.moduleFields,
        approvals: {
          legalReview: item.stage !== 'borrador' && item.stage !== 'revision_legal',
          financeReview: item.stage === 'firma' || item.stage === 'vigente',
          boardSignature: item.stage === 'vigente',
        },
        notes: [],
        auditTrail: [
          {
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: now,
            actor: 'Motor Clasificador BSC',
            action: 'Clasificación e Ingreso',
            detail: `Detectado: ${MODULE_MAP[item.classification.detectedModule].name} (${item.classification.confidence}%). Guardado en ${MODULE_MAP[item.selectedModule].name}.`,
          },
        ],
      }
      rollingExisting = [record, ...rollingExisting]
      return record
    })

    onSaveContracts(createdRecords)
    setPendingItems([])
    setActiveIndex(0)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#111318] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFD100] text-[#111318]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Ingreso Inteligente y Clasificación Automática
              </h2>
              <p className="text-xs text-slate-300">
                Sube uno o varios contratos (PDF, DOCX, TXT) y el sistema determinará automáticamente su módulo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Dropzone + Paste + Sample Tester */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Dropzone */}
            <div className="lg:col-span-6 space-y-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  if (e.dataTransfer.files) {
                    void handleFiles(e.dataTransfer.files)
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  dragActive
                    ? 'border-[#FFD100] bg-[#FFF8D6]'
                    : 'border-slate-300 bg-slate-50/70 hover:border-[#111318] hover:bg-slate-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt,.md,.csv,.json"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      void handleFiles(e.target.files)
                      e.target.value = ''
                    }
                  }}
                />
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111318] text-[#FFD100]">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-[#111318]">
                  {isProcessing ? 'Extrayendo texto y clasificando…' : 'Arrastra tus contratos aquí o haz clic'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Soporta <span className="font-semibold">.PDF, .DOCX, .TXT, .MD</span> · Múltiples archivos a la vez
                </p>
              </div>

              {/* 1-Click Sample Tester */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Probar clasificador automático con ejemplos reales BSC:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAMPLE_TEST_CONTRACTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleLoadSample(s.id)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-[#FFD100] hover:bg-[#FFF8D6] hover:text-[#111318]"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Paste Text Directly */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#111318]">
                  O pega el texto / cláusulas del contrato
                </span>
                <input
                  type="text"
                  value={pasteFileName}
                  onChange={(e) => setPasteFileName(e.target.value)}
                  placeholder="Nombre de referencia"
                  className="w-44 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 focus:border-[#111318] focus:outline-none"
                />
              </div>
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={6}
                placeholder="Pega aquí el texto de un contrato de jugador, auspicio, crédito bancario, licencia, acuerdo de pago, proveedor o administrativo..."
                className="mt-2.5 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-[#111318] placeholder:text-slate-400 focus:border-[#111318] focus:bg-white focus:outline-none"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={!pasteText.trim()}
                  onClick={handleAnalyzePastedText}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111318] px-4 py-2 text-xs font-bold text-[#FFD100] transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Analizar y Clasificar Texto</span>
                </button>
              </div>
            </div>
          </div>

          {/* Pending Analyzed Items */}
          {pendingItems.length > 0 && activeItem && (
            <div className="rounded-2xl border border-[#FFD100] bg-[#FFFDF4] p-5 space-y-5">
              {/* Batch Tabs if multiple */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/70 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  {pendingItems.map((item, idx) => {
                    const mod = MODULE_MAP[item.selectedModule]
                    return (
                      <button
                        key={item.localId}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          idx === activeIndex
                            ? 'bg-[#111318] text-[#FFD100]'
                            : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span className="max-w-[160px] truncate">{item.fileName}</span>
                        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
                          {mod.shortName}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingItems((prev) => prev.filter((_, i) => i !== activeIndex))
                    setActiveIndex(0)
                  }}
                  className="cursor-pointer text-xs font-medium text-red-700 hover:underline"
                >
                  Quitar este archivo
                </button>
              </div>

              {activeItem.warning && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                    <span>{activeItem.warning}</span>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Pega aquí un extracto del documento para reclasificarlo al instante..."
                    onChange={(e) => handleReclassifyFromRawText(e.target.value)}
                    className="w-full rounded-lg border border-amber-200 bg-white p-2 text-xs text-[#111318]"
                  />
                </div>
              )}

              {/* Auto-Classification Diagnosis Banner */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Diagnóstico Automático
                      </span>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD100] text-[#111318]">
                          <ModuleIcon moduleId={activeItem.classification.detectedModule} className="h-4 w-4" />
                        </span>
                        <span className="font-display text-base font-extrabold text-[#111318]">
                          {MODULE_MAP[activeItem.classification.detectedModule].number}.{' '}
                          {MODULE_MAP[activeItem.classification.detectedModule].name}
                        </span>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      {activeItem.classification.confidence}% confianza
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600">
                    {activeItem.classification.reasoning}
                  </p>

                  {/* Top 4 Module Probabilities */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Afinidad por módulo:
                    </p>
                    {activeItem.classification.scores.slice(0, 4).map((sc) => (
                      <div key={sc.moduleId} className="space-y-0.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-medium text-slate-700">
                            {MODULE_MAP[sc.moduleId].name}
                          </span>
                          <span className="font-semibold text-slate-900">{sc.probability}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${sc.probability}%`,
                              backgroundColor:
                                sc.moduleId === activeItem.classification.detectedModule
                                  ? '#111318'
                                  : '#CBD5E1',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeItem.classification.extracted.riskFlags.length > 0 && (
                    <div className="rounded-lg bg-red-50/70 p-2.5 space-y-1">
                      <p className="text-[11px] font-bold text-[#C8102E]">
                        Alertas detectadas en el texto:
                      </p>
                      {activeItem.classification.extracted.riskFlags.map((rf) => (
                        <p key={rf.label} className="text-[11px] text-red-900">
                          • {rf.label}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Editable Metadata & Module Confirmation */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Módulo Destino (confirmar o ajustar)
                      </label>
                      <select
                        value={activeItem.selectedModule}
                        onChange={(e) => {
                          const nextMod = e.target.value as ContractModuleId
                          updateActiveItem((it) => ({ ...it, selectedModule: nextMod }))
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-[#FFF8D6]/50 px-2.5 py-2 text-xs font-bold text-[#111318] focus:border-[#111318] focus:outline-none"
                      >
                        {CONTRACT_MODULES.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.number}. {m.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Etapa Inicial CLM
                      </label>
                      <select
                        value={activeItem.stage}
                        onChange={(e) =>
                          updateActiveItem((it) => ({
                            ...it,
                            stage: e.target.value as ContractStage,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-[#111318] focus:border-[#111318] focus:outline-none"
                      >
                        {CONTRACT_STAGES.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Título del Contrato
                      </label>
                      <input
                        type="text"
                        value={activeItem.title}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, title: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#111318] focus:border-[#111318] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Contraparte
                      </label>
                      <input
                        type="text"
                        value={activeItem.counterparty}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, counterparty: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        RUC / Cédula
                      </label>
                      <input
                        type="text"
                        value={activeItem.taxId}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, taxId: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Monto Total (USD)
                      </label>
                      <input
                        type="number"
                        value={activeItem.amountUsd}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, amountUsd: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Abogado Responsable
                      </label>
                      <input
                        type="text"
                        value={activeItem.ownerName}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, ownerName: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Fecha Inicio
                      </label>
                      <input
                        type="date"
                        value={activeItem.startDate}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, startDate: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Fecha Vencimiento
                      </label>
                      <input
                        type="date"
                        value={activeItem.endDate}
                        onChange={(e) =>
                          updateActiveItem((it) => ({ ...it, endDate: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#111318]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              {pendingItems.length > 0
                ? `${pendingItems.length} contrato(s) listo(s) para archivar en sus módulos.`
                : 'Sube un archivo o selecciona un ejemplo para ver la clasificación automática.'}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={pendingItems.length === 0}
              onClick={handleSaveAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD100] px-5 py-2 text-xs font-bold text-[#111318] shadow-xs transition hover:bg-[#F2C400] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-4 w-4 stroke-[2.5]" />
              <span>Guardar en Módulo(s) ({pendingItems.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
