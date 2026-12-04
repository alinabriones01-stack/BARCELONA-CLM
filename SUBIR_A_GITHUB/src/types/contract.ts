export type ContractModuleId =
  | 'jugadores'
  | 'auspicios'
  | 'administrativos'
  | 'creditos'
  | 'licencias'
  | 'acuerdos_pago'
  | 'proveedores'

export type ContractStage =
  | 'borrador'
  | 'revision_legal'
  | 'aprobacion'
  | 'firma'
  | 'vigente'
  | 'por_vencer'
  | 'archivado'

export type RiskLevel = 'bajo' | 'medio' | 'alto'

export interface ModuleFieldDef {
  key: string
  label: string
  type: 'text' | 'number' | 'date' | 'select'
  placeholder?: string
  options?: string[]
}

export interface ContractModuleConfig {
  id: ContractModuleId
  number: number
  name: string
  shortName: string
  description: string
  accentHex: string
  badgeBg: string
  badgeText: string
  borderClass: string
  ownerArea: string
  fields: ModuleFieldDef[]
  standardClauses: string[]
}

export interface ModuleScore {
  moduleId: ContractModuleId
  score: number
  probability: number
  matchedKeywords: string[]
}

export interface RiskFlag {
  label: string
  severity: RiskLevel
  excerpt: string
}

export interface ClassificationResult {
  detectedModule: ContractModuleId
  confidence: number
  scores: ModuleScore[]
  matchedKeywords: string[]
  reasoning: string
  extracted: {
    title: string
    counterparty: string
    taxId: string
    amountUsd: number | null
    startDate: string
    endDate: string
    summary: string
    riskLevel: RiskLevel
    riskFlags: RiskFlag[]
    moduleFields: Record<string, string>
  }
}

export interface AuditEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  detail: string
}

export interface ReviewNote {
  id: string
  timestamp: string
  author: string
  role: string
  text: string
}

export interface ApprovalChecklist {
  legalReview: boolean
  financeReview: boolean
  boardSignature: boolean
}

export interface ContractRecord {
  id: string
  code: string
  moduleId: ContractModuleId
  wasAutoClassified: boolean
  classificationConfidence: number
  classificationKeywords: string[]
  classificationReasoning: string
  title: string
  counterparty: string
  taxId: string
  stage: ContractStage
  riskLevel: RiskLevel
  riskFlags: RiskFlag[]
  amountUsd: number
  currency: 'USD'
  startDate: string
  endDate: string
  autoRenew: boolean
  ownerName: string
  fileName: string
  fileFormat: string
  fileSizeBytes: number
  uploadedAt: string
  updatedAt: string
  summary: string
  rawText: string
  moduleFields: Record<string, string>
  approvals: ApprovalChecklist
  notes: ReviewNote[]
  auditTrail: AuditEntry[]
}
