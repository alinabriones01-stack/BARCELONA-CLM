import { useEffect, useState } from 'react'
import { Menu, Search, Sparkles, UploadCloud } from 'lucide-react'
import { ContractDetailDrawer } from './components/ContractDetailDrawer'
import { DashboardView } from './components/DashboardView'
import { ModuleRepositoryView } from './components/ModuleRepositoryView'
import { Sidebar, type ActiveNav } from './components/Sidebar'
import { UploadClassifierModal } from './components/UploadClassifierModal'
import { WorkflowsAndAlertsView } from './components/WorkflowsAndAlertsView'
import { MODULE_MAP, STAGE_MAP } from './data/modulesConfig'
import type { ContractModuleId, ContractRecord, ContractStage } from './types/contract'
import {
  exportContractsJson,
  loadContracts,
  resetSeedContracts,
  saveContracts,
} from './utils/storage'

export function App() {
  const [contracts, setContracts] = useState<ContractRecord[]>(() => loadContracts())
  const [activeNav, setActiveNav] = useState<ActiveNav>({ type: 'dashboard' })
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadModuleHint, setUploadModuleHint] = useState<ContractModuleId | undefined>(undefined)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [quickSearch, setQuickSearch] = useState('')

  useEffect(() => {
    saveContracts(contracts)
  }, [contracts])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 4200)
  }

  const selectedContract = contracts.find((c) => c.id === selectedContractId) ?? null

  const handleOpenUpload = (moduleHint?: ContractModuleId) => {
    setUploadModuleHint(moduleHint)
    setUploadOpen(true)
  }

  const handleSaveNewContracts = (newItems: ContractRecord[]) => {
    setContracts((prev) => [...newItems, ...prev])
    if (newItems.length === 1) {
      const item = newItems[0]
      showToast(
        `Contrato clasificado y guardado en ${MODULE_MAP[item.moduleId].number}. ${MODULE_MAP[item.moduleId].name}`,
      )
      setActiveNav({ type: 'module', moduleId: item.moduleId })
      setSelectedContractId(item.id)
    } else {
      showToast(`${newItems.length} contratos clasificados y organizados en sus módulos.`)
      setActiveNav({ type: 'all' })
    }
  }

  const handleUpdateContract = (updated: ContractRecord) => {
    setContracts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  const handleDeleteContract = (id: string) => {
    setContracts((prev) => prev.filter((c) => c.id !== id))
    showToast('Contrato eliminado del repositorio local.')
  }

  const handleAdvanceStage = (contract: ContractRecord, nextStage: ContractStage) => {
    const now = new Date().toISOString()
    handleUpdateContract({
      ...contract,
      stage: nextStage,
      updatedAt: now,
      auditTrail: [
        {
          id: `aud-${Date.now()}`,
          timestamp: now,
          actor: 'Equipo Legal BSC',
          action: 'Avance de Flujo',
          detail: `Etapa actualizada a ${STAGE_MAP[nextStage].label}.`,
        },
        ...contract.auditTrail,
      ],
    })
    showToast(`${contract.code} avanzado a "${STAGE_MAP[nextStage].label}".`)
  }

  const handleResetDemo = () => {
    const reset = resetSeedContracts()
    setContracts(reset)
    setSelectedContractId(null)
    showToast('Datos de demostración de Barcelona SC restaurados.')
  }

  const quickResults =
    quickSearch.trim().length >= 2
      ? contracts
          .filter((c) => {
            const q = quickSearch.toLowerCase()
            return (
              c.code.toLowerCase().includes(q) ||
              c.title.toLowerCase().includes(q) ||
              c.counterparty.toLowerCase().includes(q)
            )
          })
          .slice(0, 5)
      : []

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F6F7F9]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onOpenUpload={() => handleOpenUpload()}
        contracts={contracts}
        onExportBackup={() => exportContractsJson(contracts)}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Ironclad-inspired Utility Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Quick Search */}
            <div className="relative w-64 sm:w-80 md:w-96">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Búsqueda rápida de contratos o contrapartes..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-[#111318] placeholder:text-slate-400 focus:border-[#111318] focus:bg-white focus:outline-none"
              />
              {quickResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  {quickResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        setSelectedContractId(res.id)
                        setQuickSearch('')
                      }}
                      className="flex w-full cursor-pointer items-center justify-between border-b border-slate-100 px-3.5 py-2.5 text-left text-xs last:border-0 hover:bg-[#FFFDF2]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#111318]">{res.title}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {res.code} · {res.counterparty}
                        </p>
                      </div>
                      <span className="ml-2 shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#111318]">
                        {MODULE_MAP[res.moduleId].shortName}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFF8D6] px-3 py-1 text-[11px] font-semibold text-[#111318] sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>Clasificador Local Activo</span>
            </div>
            <button
              type="button"
              onClick={() => handleOpenUpload()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111318] px-3.5 py-2 text-xs font-bold text-[#FFD100] transition hover:bg-slate-800"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Nuevo Contrato</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            {activeNav.type === 'dashboard' && (
              <DashboardView
                contracts={contracts}
                onOpenModule={(moduleId) => setActiveNav({ type: 'module', moduleId })}
                onOpenContract={(c) => setSelectedContractId(c.id)}
                onOpenUpload={() => handleOpenUpload()}
                onOpenAlerts={() => setActiveNav({ type: 'alerts' })}
              />
            )}

            {(activeNav.type === 'all' || activeNav.type === 'module') && (
              <ModuleRepositoryView
                moduleId={activeNav.type === 'all' ? 'all' : activeNav.moduleId}
                contracts={contracts}
                onSelectContract={(c) => setSelectedContractId(c.id)}
                onOpenUpload={handleOpenUpload}
              />
            )}

            {(activeNav.type === 'workflows' || activeNav.type === 'alerts') && (
              <WorkflowsAndAlertsView
                mode={activeNav.type}
                contracts={contracts}
                onSelectContract={(c) => setSelectedContractId(c.id)}
                onAdvanceStage={handleAdvanceStage}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals & Drawers */}
      <UploadClassifierModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        existingContracts={contracts}
        defaultModuleHint={uploadModuleHint}
        onSaveContracts={handleSaveNewContracts}
      />

      <ContractDetailDrawer
        contract={selectedContract}
        onClose={() => setSelectedContractId(null)}
        onUpdateContract={handleUpdateContract}
        onDeleteContract={handleDeleteContract}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#FFD100]/40 bg-[#111318] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <Sparkles className="h-4 w-4 text-[#FFD100]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}

export default App
