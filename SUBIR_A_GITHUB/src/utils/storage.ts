import { INITIAL_SEED_CONTRACTS } from '../data/seedContracts'
import { MODULE_MAP } from '../data/modulesConfig'
import type { ContractModuleId, ContractRecord } from '../types/contract'

const STORAGE_KEY = 'bsc_clm_contracts_v1'

export function loadContracts(): ContractRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_CONTRACTS))
      return INITIAL_SEED_CONTRACTS
    }
    const parsed = JSON.parse(raw) as ContractRecord[]
    if (!Array.isArray(parsed)) return INITIAL_SEED_CONTRACTS
    return parsed
  } catch {
    return INITIAL_SEED_CONTRACTS
  }
}

export function saveContracts(contracts: ContractRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(contracts))
  } catch {
    // Ignore quota warnings gracefully in local session
  }
}

export function resetSeedContracts(): ContractRecord[] {
  saveContracts(INITIAL_SEED_CONTRACTS)
  return INITIAL_SEED_CONTRACTS
}

const MODULE_PREFIX: Record<ContractModuleId, string> = {
  jugadores: 'JUG',
  auspicios: 'AUS',
  administrativos: 'ADM',
  creditos: 'CRE',
  licencias: 'LIC',
  acuerdos_pago: 'ACP',
  proveedores: 'PRV',
}

export function generateContractCode(moduleId: ContractModuleId, existing: ContractRecord[]): string {
  const year = new Date().getFullYear()
  const prefix = `BSC-${MODULE_PREFIX[moduleId]}-${year}-`
  const maxSeq = existing
    .filter((c) => c.moduleId === moduleId)
    .reduce((max, c) => {
      const m = c.code.match(/(\d+)$/)
      const num = m ? Number.parseInt(m[1], 10) : 0
      return Math.max(max, num)
    }, 0)
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function daysUntil(dateIso: string): number {
  const target = new Date(`${dateIso}T00:00:00`).getTime()
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return Math.ceil((target - today) / 86400_000)
}

export function exportContractsJson(contracts: ContractRecord[]): void {
  const blob = new Blob([JSON.stringify(contracts, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `BarcelonaSC_CLM_Respaldo_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportModuleCsv(moduleId: ContractModuleId | 'all', contracts: ContractRecord[]): void {
  const filtered = moduleId === 'all' ? contracts : contracts.filter((c) => c.moduleId === moduleId)
  const headers = ['Código', 'Módulo', 'Título', 'Contraparte', 'RUC/CI', 'Etapa', 'Riesgo', 'Monto USD', 'Inicio', 'Vencimiento', 'Responsable']
  const rows = filtered.map((c) => [
    c.code,
    MODULE_MAP[c.moduleId].name,
    `"${c.title.replace(/"/g, '""')}"`,
    `"${c.counterparty.replace(/"/g, '""')}"`,
    c.taxId,
    c.stage,
    c.riskLevel,
    c.amountUsd,
    c.startDate,
    c.endDate,
    `"${c.ownerName}"`,
  ])
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `BSC_CLM_${moduleId}_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
