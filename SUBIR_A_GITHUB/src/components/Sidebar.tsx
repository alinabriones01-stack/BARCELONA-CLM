import {
  BellRing,
  CheckCircle2,
  Download,
  FolderKanban,
  LayoutDashboard,
  RotateCcw,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { CONTRACT_MODULES } from '../data/modulesConfig'
import type { ContractModuleId, ContractRecord } from '../types/contract'
import { ModuleIcon } from './ModuleIcon'

export type ActiveNav =
  | { type: 'dashboard' }
  | { type: 'all' }
  | { type: 'module'; moduleId: ContractModuleId }
  | { type: 'workflows' }
  | { type: 'alerts' }

interface SidebarProps {
  activeNav: ActiveNav
  onSelectNav: (nav: ActiveNav) => void
  onOpenUpload: () => void
  contracts: ContractRecord[]
  onExportBackup: () => void
  onResetDemo: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  activeNav,
  onSelectNav,
  onOpenUpload,
  contracts,
  onExportBackup,
  onResetDemo,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pendingApprovalCount = contracts.filter(
    (c) => c.stage === 'borrador' || c.stage === 'revision_legal' || c.stage === 'aprobacion' || c.stage === 'firma',
  ).length

  const alertCount = contracts.filter((c) => c.stage === 'por_vencer' || c.riskLevel === 'alto').length

  const handleNav = (nav: ActiveNav) => {
    onSelectNav(nav)
    onCloseMobile()
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#111318] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top BSC Legal Branding */}
        <div className="border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/bsc-logo.png"
              alt="Escudo Barcelona SC"
              className="h-11 w-11 shrink-0 rounded-lg bg-white/5 p-0.5 object-contain"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-extrabold tracking-tight text-[#FFD100]">
                  BARCELONA SC
                </span>
                <span className="rounded bg-[#C8102E] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  LEGAL
                </span>
              </div>
              <p className="truncate text-xs text-slate-400">
                CLM · Gestión de Contratos
              </p>
            </div>
          </div>

          {/* Primary Ironclad-style Intake CTA */}
          <button
            type="button"
            onClick={() => {
              onCloseMobile()
              onOpenUpload()
            }}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFD100] px-4 py-2.5 text-sm font-bold text-[#111318] shadow-sm transition hover:bg-[#F2C400] active:scale-[0.99]"
          >
            <UploadCloud className="h-4 w-4 stroke-[2.4]" />
            <span>Subir y Clasificar</span>
            <Sparkles className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          <div>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Centro Legal
            </p>
            <div className="space-y-1">
              <SidebarButton
                active={activeNav.type === 'dashboard'}
                onClick={() => handleNav({ type: 'dashboard' })}
                icon={<LayoutDashboard className="h-4 w-4" />}
                label="Panel Ejecutivo"
              />
              <SidebarButton
                active={activeNav.type === 'all'}
                onClick={() => handleNav({ type: 'all' })}
                icon={<FolderKanban className="h-4 w-4" />}
                label="Repositorio General"
                badge={contracts.length}
              />
              <SidebarButton
                active={activeNav.type === 'workflows'}
                onClick={() => handleNav({ type: 'workflows' })}
                icon={<CheckCircle2 className="h-4 w-4" />}
                label="Flujos y Aprobaciones"
                badge={pendingApprovalCount}
                badgeTone="yellow"
              />
              <SidebarButton
                active={activeNav.type === 'alerts'}
                onClick={() => handleNav({ type: 'alerts' })}
                icon={<BellRing className="h-4 w-4" />}
                label="Alertas y Vencimientos"
                badge={alertCount}
                badgeTone={alertCount > 0 ? 'red' : 'default'}
              />
            </div>
          </div>

          {/* 7 Required Modules */}
          <div>
            <div className="mb-1.5 flex items-center justify-between px-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Módulos de Contratos (7)
              </p>
            </div>
            <div className="space-y-1">
              {CONTRACT_MODULES.map((mod) => {
                const count = contracts.filter((c) => c.moduleId === mod.id).length
                const isActive =
                  activeNav.type === 'module' && activeNav.moduleId === mod.id
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleNav({ type: 'module', moduleId: mod.id })}
                    className={`group flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      isActive
                        ? 'bg-white/10 font-semibold text-[#FFD100]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs ${
                          isActive
                            ? 'bg-[#FFD100] text-[#111318]'
                            : 'bg-white/5 text-slate-300 group-hover:bg-white/10'
                        }`}
                      >
                        <ModuleIcon moduleId={mod.id} className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate">
                        {mod.number}. {mod.name}
                      </span>
                    </div>
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-[#FFD100]/20 text-[#FFD100]'
                          : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </nav>

        {/* Footer Local Data Utilities */}
        <div className="border-t border-white/10 p-3 space-y-1.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#FFD100]" />
            <span>Exportar respaldo local (.JSON)</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar datos demo BSC</span>
          </button>
        </div>
      </aside>
    </>
  )
}

interface SidebarButtonProps {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  badge?: number
  badgeTone?: 'default' | 'yellow' | 'red'
}

function SidebarButton({
  active,
  onClick,
  icon,
  label,
  badge,
  badgeTone = 'default',
}: SidebarButtonProps) {
  const badgeClasses =
    badgeTone === 'red'
      ? 'bg-[#C8102E] text-white'
      : badgeTone === 'yellow'
        ? 'bg-[#FFD100]/20 text-[#FFD100]'
        : 'bg-white/10 text-slate-300'

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
        active
          ? 'bg-[#FFD100]/15 font-semibold text-[#FFD100]'
          : 'text-slate-300 hover:bg-white/5 hover:text-white'
      }`}
    >
      <span className="flex items-center gap-2.5 truncate">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      {typeof badge === 'number' && (
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClasses}`}>
          {badge}
        </span>
      )}
    </button>
  )
}
