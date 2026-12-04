import type { ContractModuleConfig, ContractModuleId, ContractStage } from '../types/contract'

export const CONTRACT_MODULES: ContractModuleConfig[] = [
  {
    id: 'jugadores',
    number: 1,
    name: 'Jugadores',
    shortName: 'Jugadores',
    description: 'Contratos laborales deportivos, préstamos de pase, renovaciones y derechos federativos FIFA/FEF.',
    accentHex: '#FFD100',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-900',
    borderClass: 'border-amber-300',
    ownerArea: 'Dirección Deportiva & Legal',
    fields: [
      { key: 'posicion', label: 'Posición', type: 'select', options: ['Arquero', 'Defensa', 'Mediocampista', 'Delantero', 'Cuerpo Técnico'] },
      { key: 'dorsal', label: 'Dorsal / Categoría', type: 'text', placeholder: 'Ej. #9 - Primer Equipo' },
      { key: 'derechosFederativos', label: 'Derechos Federativos / Pase', type: 'text', placeholder: 'Ej. 100% BSC / Préstamo con opción' },
      { key: 'clausulaRescision', label: 'Cláusula de Rescisión (USD)', type: 'text', placeholder: 'Ej. $2,500,000' },
      { key: 'representante', label: 'Agente / Representante', type: 'text', placeholder: 'Nombre del agente FIFA' },
    ],
    standardClauses: [
      'Registro ante FEF y LigaPro',
      'Derechos de imagen deportiva',
      'Cláusula de rescisión anticipada',
      'Reglamento disciplinario interno BSC',
    ],
  },
  {
    id: 'auspicios',
    number: 2,
    name: 'Auspicios',
    shortName: 'Auspicios',
    description: 'Patrocinios oficiales, presencia en camiseta, vallas del Estadio Monumental y activaciones comerciales.',
    accentHex: '#C8102E',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-900',
    borderClass: 'border-red-200',
    ownerArea: 'Gerencia Comercial & Marketing',
    fields: [
      { key: 'categoriaMarca', label: 'Categoría Comercial', type: 'text', placeholder: 'Ej. Banca, Bebidas, Telecomunicaciones' },
      { key: 'ubicacion', label: 'Ubicación / Activo', type: 'text', placeholder: 'Ej. Pecho Camiseta + Vallas LED' },
      { key: 'exclusividad', label: 'Exclusividad de Rubro', type: 'select', options: ['Exclusivo en categoría', 'Co-auspicio', 'No exclusivo'] },
      { key: 'entregables', label: 'Entregables / Activaciones', type: 'text', placeholder: 'Ej. 4 activaciones en estadio, redes sociales' },
    ],
    standardClauses: [
      'Uso de marca e insignias Barcelona SC',
      'Exclusividad sectorial del patrocinador',
      'Bonos por títulos nacionales o Libertadores',
      'Calendario de desembolsos trimestrales',
    ],
  },
  {
    id: 'administrativos',
    number: 3,
    name: 'Administrativos',
    shortName: 'Administrativos',
    description: 'Contratos laborales administrativos, mandatos, arrendamientos de sedes y convenios operativos internos.',
    accentHex: '#0A2E5C',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-900',
    borderClass: 'border-blue-200',
    ownerArea: 'Talento Humano & Administración',
    fields: [
      { key: 'departamento', label: 'Área / Departamento', type: 'text', placeholder: 'Ej. Finanzas, Socios, Operaciones' },
      { key: 'cargoObjeto', label: 'Cargo u Objeto Administrativo', type: 'text', placeholder: 'Ej. Analista / Arrendamiento oficina' },
      { key: 'modalidad', label: 'Modalidad', type: 'select', options: ['Indefinido', 'Plazo Fijo', 'Servicios Profesionales', 'Arrendamiento'] },
      { key: 'sede', label: 'Sede / Lugar de Ejecución', type: 'text', placeholder: 'Ej. Estadio Monumental / Complejo' },
    ],
    standardClauses: [
      'Confidencialidad y reserva institucional',
      'Obligaciones patronales e IESS',
      'Horario y cumplimiento de políticas internas',
      'Terminación y preaviso legal',
    ],
  },
  {
    id: 'creditos',
    number: 4,
    name: 'Créditos',
    shortName: 'Créditos',
    description: 'Préstamos bancarios, líneas de crédito, pagarés, fideicomisos financieros y operaciones de financiamiento.',
    accentHex: '#1F2937',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-900',
    borderClass: 'border-slate-300',
    ownerArea: 'Dirección Financiera & Tesorería',
    fields: [
      { key: 'entidadFinanciera', label: 'Entidad Financiera / Acreedor', type: 'text', placeholder: 'Ej. Banco Pichincha / Produbanco' },
      { key: 'tasaInteres', label: 'Tasa de Interés Anual', type: 'text', placeholder: 'Ej. 9.25% nominal' },
      { key: 'plazoMeses', label: 'Plazo (Meses)', type: 'text', placeholder: 'Ej. 36 meses' },
      { key: 'garantia', label: 'Garantía / Colateral', type: 'text', placeholder: 'Ej. Fideicomiso flujos taquilla / derechos TV' },
    ],
    standardClauses: [
      'Tabla de amortización y capital',
      'Covenants financieros y reportes',
      'Garantías reales o cesión de flujos',
      'Causales de aceleración de deuda',
    ],
  },
  {
    id: 'licencias',
    number: 5,
    name: 'Licencias',
    shortName: 'Licencias',
    description: 'Licenciamiento de marca B.S.C., merchandising oficial, derechos audiovisuales y licencias de software.',
    accentHex: '#6D28D9',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-900',
    borderClass: 'border-violet-200',
    ownerArea: 'Propiedad Intelectual & TI',
    fields: [
      { key: 'tipoLicencia', label: 'Tipo de Licencia', type: 'select', options: ['Marca / Merchandising', 'Software / SaaS', 'Derechos Audiovisuales', 'Videojuegos / Digital'] },
      { key: 'territorio', label: 'Territorio Autorizado', type: 'text', placeholder: 'Ej. Ecuador / Global' },
      { key: 'regalias', label: 'Regalías o Canon', type: 'text', placeholder: 'Ej. 12% sobre ventas netas / Fee fijo' },
      { key: 'propiedadIntelectual', label: 'Activo Protegido (SENADI)', type: 'text', placeholder: 'Ej. Escudo BSC, denominación Ídolo' },
    ],
    standardClauses: [
      'Titularidad exclusiva de propiedad intelectual',
      'Control de calidad de productos licenciados',
      'Auditoría de reportes de regalías',
      'Restricciones de sublicenciamiento',
    ],
  },
  {
    id: 'acuerdos_pago',
    number: 6,
    name: 'Acuerdos de Pago',
    shortName: 'Acuerdos de Pago',
    description: 'Convenios de pago, actas transaccionales, refinanciamientos y cronogramas de cuotas con exjugadores o acreedores.',
    accentHex: '#0F766E',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-900',
    borderClass: 'border-teal-200',
    ownerArea: 'Legal Contencioso & Tesorería',
    fields: [
      { key: 'deudaOriginal', label: 'Deuda Original Reconocida', type: 'text', placeholder: 'Ej. $120,000' },
      { key: 'numeroCuotas', label: 'Número de Cuotas', type: 'text', placeholder: 'Ej. 12 cuotas mensuales' },
      { key: 'proximoVencimiento', label: 'Próxima Cuota / Día de Pago', type: 'text', placeholder: 'Ej. Día 5 de cada mes' },
      { key: 'instrumento', label: 'Respaldo / Acta', type: 'text', placeholder: 'Ej. Acta Transaccional / Mediación FEF' },
    ],
    standardClauses: [
      'Reconocimiento expreso de obligación y saldo',
      'Desistimiento de acciones ante FEF / FIFA / Juzgados',
      'Cronograma irrevocable de cuotas',
      'Cláusula de aceleración por mora',
    ],
  },
  {
    id: 'proveedores',
    number: 7,
    name: 'Proveedores',
    shortName: 'Proveedores',
    description: 'Suministro de bienes, equipamiento deportivo, mantenimiento del Estadio Monumental, seguridad y logística.',
    accentHex: '#B45309',
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-900',
    borderClass: 'border-orange-200',
    ownerArea: 'Compras & Operaciones Estadio',
    fields: [
      { key: 'categoriaServicio', label: 'Rubro / Servicio', type: 'text', placeholder: 'Ej. Seguridad, Mantenimiento Cancha, Logística' },
      { key: 'slaEntregables', label: 'SLA / Entregables Clave', type: 'text', placeholder: 'Ej. Cobertura días de partido + 24/7' },
      { key: 'formaPago', label: 'Condición de Pago', type: 'text', placeholder: 'Ej. 30 días contra factura' },
      { key: 'centroCosto', label: 'Centro de Costo', type: 'text', placeholder: 'Ej. Estadio Monumental / Concentración' },
    ],
    standardClauses: [
      'Acuerdos de nivel de servicio (SLA) y multas',
      'Pólizas de cumplimiento y responsabilidad civil',
      'Facturación electrónica SRI y retenciones',
      'Ausencia de relación laboral con personal tercero',
    ],
  },
]

export const MODULE_MAP: Record<ContractModuleId, ContractModuleConfig> = CONTRACT_MODULES.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<ContractModuleId, ContractModuleConfig>,
)

export interface StageConfig {
  id: ContractStage
  label: string
  shortLabel: string
  dotColor: string
  pillBg: string
  pillText: string
  order: number
}

export const CONTRACT_STAGES: StageConfig[] = [
  { id: 'borrador', label: 'Borrador / Ingreso', shortLabel: 'Borrador', dotColor: 'bg-slate-400', pillBg: 'bg-slate-100', pillText: 'text-slate-700', order: 1 },
  { id: 'revision_legal', label: 'Revisión Legal', shortLabel: 'Revisión', dotColor: 'bg-blue-500', pillBg: 'bg-blue-50', pillText: 'text-blue-800', order: 2 },
  { id: 'aprobacion', label: 'Aprobación Financiera', shortLabel: 'Aprobación', dotColor: 'bg-amber-500', pillBg: 'bg-amber-50', pillText: 'text-amber-800', order: 3 },
  { id: 'firma', label: 'Pendiente de Firma', shortLabel: 'Firma', dotColor: 'bg-violet-500', pillBg: 'bg-violet-50', pillText: 'text-violet-800', order: 4 },
  { id: 'vigente', label: 'Vigente / Activo', shortLabel: 'Vigente', dotColor: 'bg-emerald-500', pillBg: 'bg-emerald-50', pillText: 'text-emerald-800', order: 5 },
  { id: 'por_vencer', label: 'Por Vencer / Renovar', shortLabel: 'Por Vencer', dotColor: 'bg-red-500', pillBg: 'bg-red-50', pillText: 'text-red-800', order: 6 },
  { id: 'archivado', label: 'Archivado / Cerrado', shortLabel: 'Archivado', dotColor: 'bg-zinc-400', pillBg: 'bg-zinc-100', pillText: 'text-zinc-600', order: 7 },
]

export const STAGE_MAP: Record<ContractStage, StageConfig> = CONTRACT_STAGES.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<ContractStage, StageConfig>,
)
