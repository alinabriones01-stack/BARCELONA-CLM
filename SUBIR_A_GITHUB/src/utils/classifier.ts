import type {
  ClassificationResult,
  ContractModuleId,
  ModuleScore,
  RiskFlag,
  RiskLevel,
} from '../types/contract'
import { MODULE_MAP } from '../data/modulesConfig'

interface WeightedPattern {
  term: string
  weight: number
  label: string
}

const MODULE_PATTERNS: Record<ContractModuleId, WeightedPattern[]> = {
  jugadores: [
    { term: 'futbolista profesional', weight: 16, label: 'futbolista profesional' },
    { term: 'derechos federativos', weight: 15, label: 'derechos federativos' },
    { term: 'derechos economicos', weight: 12, label: 'derechos económicos' },
    { term: 'clausula de rescision', weight: 15, label: 'cláusula de rescisión' },
    { term: 'transferencia temporal', weight: 13, label: 'transferencia temporal' },
    { term: 'prestamo de jugador', weight: 15, label: 'préstamo de jugador' },
    { term: 'federacion ecuatoriana de futbol', weight: 11, label: 'FEF' },
    { term: 'fef', weight: 8, label: 'FEF' },
    { term: 'ligapro', weight: 10, label: 'LigaPro' },
    { term: 'fifa', weight: 10, label: 'FIFA' },
    { term: 'primer equipo', weight: 9, label: 'primer equipo' },
    { term: 'entrenamiento', weight: 6, label: 'entrenamiento' },
    { term: 'convocatoria', weight: 7, label: 'convocatoria' },
    { term: 'agente intermediario', weight: 9, label: 'agente intermediario' },
    { term: 'jugador', weight: 8, label: 'jugador' },
    { term: 'pase', weight: 6, label: 'pase' },
    { term: 'dorsal', weight: 8, label: 'dorsal' },
    { term: 'prima de fichaje', weight: 12, label: 'prima de fichaje' },
    { term: 'camiseta oficial de juego', weight: 6, label: 'juego' },
    { term: 'cuerpo tecnico', weight: 8, label: 'cuerpo técnico' },
    { term: 'delantero', weight: 7, label: 'delantero' },
    { term: 'mediocampista', weight: 7, label: 'mediocampista' },
    { term: 'defensa central', weight: 7, label: 'defensa' },
    { term: 'arquero', weight: 7, label: 'arquero' },
  ],
  auspicios: [
    { term: 'auspicio', weight: 16, label: 'auspicio' },
    { term: 'auspiciante', weight: 16, label: 'auspiciante' },
    { term: 'patrocinio', weight: 16, label: 'patrocinio' },
    { term: 'patrocinador', weight: 15, label: 'patrocinador' },
    { term: 'sponsor', weight: 15, label: 'sponsor' },
    { term: 'main sponsor', weight: 16, label: 'main sponsor' },
    { term: 'camiseta oficial', weight: 12, label: 'camiseta oficial' },
    { term: 'vallas publicitarias', weight: 13, label: 'vallas publicitarias' },
    { term: 'estadio monumental', weight: 7, label: 'Estadio Monumental' },
    { term: 'activacion de marca', weight: 13, label: 'activación de marca' },
    { term: 'presencia de marca', weight: 12, label: 'presencia de marca' },
    { term: 'exclusividad comercial', weight: 11, label: 'exclusividad comercial' },
    { term: 'indumentaria oficial', weight: 10, label: 'indumentaria oficial' },
    { term: 'hospitality', weight: 9, label: 'hospitality' },
    { term: 'palco vip', weight: 8, label: 'palco VIP' },
    { term: 'canje publicitario', weight: 11, label: 'canje publicitario' },
    { term: 'branding', weight: 9, label: 'branding' },
    { term: 'pauta digital', weight: 9, label: 'pauta digital' },
  ],
  administrativos: [
    { term: 'contrato administrativo', weight: 15, label: 'contrato administrativo' },
    { term: 'talento humano', weight: 13, label: 'talento humano' },
    { term: 'codigo del trabajo', weight: 12, label: 'Código del Trabajo' },
    { term: 'relacion de dependencia', weight: 12, label: 'relación de dependencia' },
    { term: 'iess', weight: 10, label: 'IESS' },
    { term: 'arrendamiento de oficina', weight: 13, label: 'arrendamiento' },
    { term: 'arrendatario', weight: 11, label: 'arrendatario' },
    { term: 'canon de arrendamiento', weight: 12, label: 'canon de arrendamiento' },
    { term: 'gerencia administrativa', weight: 12, label: 'gerencia administrativa' },
    { term: 'horario laboral', weight: 11, label: 'horario laboral' },
    { term: 'teletrabajo', weight: 10, label: 'teletrabajo' },
    { term: 'jornada ordinaria', weight: 11, label: 'jornada ordinaria' },
    { term: 'beneficios de ley', weight: 10, label: 'beneficios de ley' },
    { term: 'decimo tercer', weight: 10, label: 'décimo tercer sueldo' },
    { term: 'asesoria administrativa', weight: 11, label: 'asesoría administrativa' },
    { term: 'gestion interna', weight: 9, label: 'gestión interna' },
    { term: 'mandato administrativo', weight: 12, label: 'mandato administrativo' },
  ],
  creditos: [
    { term: 'linea de credito', weight: 16, label: 'línea de crédito' },
    { term: 'contrato de mutuo', weight: 16, label: 'contrato de mutuo' },
    { term: 'prestamo bancario', weight: 16, label: 'préstamo bancario' },
    { term: 'entidad financiera', weight: 14, label: 'entidad financiera' },
    { term: 'tasa de interes', weight: 14, label: 'tasa de interés' },
    { term: 'tasa efectiva', weight: 14, label: 'tasa efectiva' },
    { term: 'capital principal', weight: 13, label: 'capital principal' },
    { term: 'tabla de amortizacion', weight: 14, label: 'tabla de amortización' },
    { term: 'pagare a la orden', weight: 14, label: 'pagaré a la orden' },
    { term: 'fideicomiso mercantil', weight: 12, label: 'fideicomiso mercantil' },
    { term: 'garantia prendaria', weight: 12, label: 'garantía prendaria' },
    { term: 'credito', weight: 10, label: 'crédito' },
    { term: 'financiamiento', weight: 11, label: 'financiamiento' },
    { term: 'desembolso bancario', weight: 13, label: 'desembolso bancario' },
    { term: 'covenant', weight: 12, label: 'covenant' },
    { term: 'banco', weight: 7, label: 'banco' },
  ],
  licencias: [
    { term: 'contrato de licencia', weight: 16, label: 'contrato de licencia' },
    { term: 'licenciatario', weight: 15, label: 'licenciatario' },
    { term: 'licenciante', weight: 15, label: 'licenciante' },
    { term: 'regalias', weight: 15, label: 'regalías' },
    { term: 'royalties', weight: 15, label: 'royalties' },
    { term: 'propiedad intelectual', weight: 15, label: 'propiedad intelectual' },
    { term: 'senadi', weight: 14, label: 'SENADI' },
    { term: 'marca registrada', weight: 13, label: 'marca registrada' },
    { term: 'merchandising', weight: 13, label: 'merchandising' },
    { term: 'licencia de uso', weight: 14, label: 'licencia de uso' },
    { term: 'licencia de software', weight: 15, label: 'licencia de software' },
    { term: 'saas', weight: 12, label: 'SaaS' },
    { term: 'derechos de transmision', weight: 14, label: 'derechos de transmisión' },
    { term: 'derechos audiovisuales', weight: 14, label: 'derechos audiovisuales' },
    { term: 'sublicenciamiento', weight: 13, label: 'sublicenciamiento' },
    { term: 'territorio autorizado', weight: 11, label: 'territorio autorizado' },
  ],
  acuerdos_pago: [
    { term: 'acuerdo de pago', weight: 18, label: 'acuerdo de pago' },
    { term: 'convenio de pago', weight: 18, label: 'convenio de pago' },
    { term: 'acta transaccional', weight: 16, label: 'acta transaccional' },
    { term: 'reestructuracion de deuda', weight: 16, label: 'reestructuración de deuda' },
    { term: 'reconocimiento de deuda', weight: 15, label: 'reconocimiento de deuda' },
    { term: 'cronograma de cuotas', weight: 14, label: 'cronograma de cuotas' },
    { term: 'saldo adeudado', weight: 13, label: 'saldo adeudado' },
    { term: 'valores pendientes', weight: 12, label: 'valores pendientes' },
    { term: 'haberes pendientes', weight: 13, label: 'haberes pendientes' },
    { term: 'desistimiento de demanda', weight: 13, label: 'desistimiento de demanda' },
    { term: 'mediacion', weight: 10, label: 'mediación' },
    { term: 'cuotas mensuales', weight: 9, label: 'cuotas mensuales' },
    { term: 'aceleracion por incumplimiento', weight: 11, label: 'aceleración por mora' },
    { term: 'finiquito', weight: 11, label: 'finiquito' },
    { term: 'liquidacion de haberes', weight: 12, label: 'liquidación de haberes' },
  ],
  proveedores: [
    { term: 'contrato de provision', weight: 16, label: 'provisión' },
    { term: 'prestacion de servicios', weight: 13, label: 'prestación de servicios' },
    { term: 'proveedor', weight: 14, label: 'proveedor' },
    { term: 'orden de compra', weight: 14, label: 'orden de compra' },
    { term: 'suministro', weight: 14, label: 'suministro' },
    { term: 'nivel de servicio', weight: 13, label: 'nivel de servicio (SLA)' },
    { term: 'sla', weight: 12, label: 'SLA' },
    { term: 'mantenimiento preventivo', weight: 13, label: 'mantenimiento preventivo' },
    { term: 'seguridad privada', weight: 13, label: 'seguridad privada' },
    { term: 'logistica', weight: 10, label: 'logística' },
    { term: 'facturacion electronica', weight: 10, label: 'facturación electrónica' },
    { term: 'garantia tecnica', weight: 11, label: 'garantía técnica' },
    { term: 'entrega de bienes', weight: 12, label: 'entrega de bienes' },
    { term: 'contratista', weight: 11, label: 'contratista' },
    { term: 'insumos', weight: 10, label: 'insumos' },
    { term: 'equipamiento', weight: 9, label: 'equipamiento' },
  ],
}

export function normalizeSpanish(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function extractAmountUsd(rawText: string): number | null {
  const matches: number[] = []
  const patterns = [
    /(?:USD|US\$|\$)\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{2})?|[0-9]+(?:[.,][0-9]{2})?)/gi,
    /([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{2})?)\s*(?:dolares|dólares|USD)/gi,
  ]

  for (const regex of patterns) {
    let m: RegExpExecArray | null
    while ((m = regex.exec(rawText)) !== null) {
      const cleaned = m[1].replace(/,/g, '')
      const parsed = Number.parseFloat(cleaned)
      if (!Number.isNaN(parsed) && parsed >= 100 && parsed < 100_000_000) {
        matches.push(parsed)
      }
    }
  }

  if (matches.length === 0) return null
  return Math.max(...matches)
}

function extractTaxId(rawText: string): string {
  const rucMatch = rawText.match(/(?:RUC|C\.I\.|Cédula|Cedula|Pasaporte)[:\s#]*([0-9A-Z-]{8,15})/i)
  if (rucMatch?.[1]) return rucMatch[1].trim()
  const thirteenDigit = rawText.match(/\b[0-9]{13}\b/)
  if (thirteenDigit) return thirteenDigit[0]
  const tenDigit = rawText.match(/\b[0-9]{10}\b/)
  if (tenDigit) return tenDigit[0]
  return 'Por verificar'
}

function extractDates(rawText: string): { startDate: string; endDate: string } {
  const isoDates = rawText.match(/\b20[2-3][0-9]-[01][0-9]-[0-3][0-9]\b/g) || []
  if (isoDates.length >= 2) {
    const sorted = [...new Set(isoDates)].sort()
    return { startDate: sorted[0], endDate: sorted[sorted.length - 1] }
  }

  const slashDates = rawText.match(/\b[0-3]?[0-9]\/[01]?[0-9]\/20[2-3][0-9]\b/g) || []
  const toIso = (d: string) => {
    const [day, month, year] = d.split('/')
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  if (slashDates.length >= 2) {
    const sorted = [...new Set(slashDates.map(toIso))].sort()
    return { startDate: sorted[0], endDate: sorted[sorted.length - 1] }
  }

  const today = new Date().toISOString().slice(0, 10)
  const nextYear = new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10)
  return {
    startDate: isoDates[0] || (slashDates[0] ? toIso(slashDates[0]) : today),
    endDate: nextYear,
  }
}

function extractCounterparty(rawText: string, fileName: string): string {
  const patterns = [
    /(?:EL JUGADOR|EL FUTBOLISTA|EL AUSPICIADO|EL AUSPICIADOR|EL PATROCINADOR|EL PROVEEDOR|EL CONTRATISTA|EL LICENCIATARIO|EL ACREEDOR|LA ENTIDAD FINANCIERA|EL TRABAJADOR|ARRENDADOR)[:\s,]+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9 .,&-]{3,55})/,
    /(?:por otra parte|y por otra)[,\s]+(?:la compañía|la empresa|el señor|la señora|el club|el banco)?\s*([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9 .,&-]{3,55})/i,
    /(?:celebrado entre|suscrito entre)\s+Barcelona\s+Sporting\s+Club\s+y\s+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9 .,&-]{3,55})/i,
  ]

  for (const regex of patterns) {
    const m = rawText.match(regex)
    if (m?.[1]) {
      return m[1].split(/[,;\n(]/)[0].trim().slice(0, 56)
    }
  }

  const cleanedName = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
  return cleanedName.length > 3 ? cleanedName.slice(0, 48) : 'Contraparte por definir'
}

function detectRiskFlags(normalizedText: string): { riskLevel: RiskLevel; riskFlags: RiskFlag[] } {
  const flags: RiskFlag[] = []

  const checks: { term: string; label: string; severity: RiskLevel; excerpt: string }[] = [
    {
      term: 'renovacion automatica',
      label: 'Renovación automática detectada',
      severity: 'medio',
      excerpt: 'Requiere aviso previo antes de fecha límite para evitar prórroga automática.',
    },
    {
      term: 'clausula penal',
      label: 'Cláusula penal / multa',
      severity: 'alto',
      excerpt: 'Se estipulan penalidades económicas por incumplimiento o retraso.',
    },
    {
      term: 'aceleracion',
      label: 'Aceleración de vencimiento',
      severity: 'alto',
      excerpt: 'El incumplimiento de una cuota puede volver exigible la totalidad del saldo.',
    },
    {
      term: 'exclusividad',
      label: 'Obligación de exclusividad',
      severity: 'medio',
      excerpt: 'Restringe acuerdos con competidores directos durante la vigencia.',
    },
    {
      term: 'terminacion unilateral',
      label: 'Terminación unilateral',
      severity: 'medio',
      excerpt: 'Una de las partes puede dar por terminado el contrato anticipadamente.',
    },
    {
      term: 'interes por mora',
      label: 'Interés por mora',
      severity: 'medio',
      excerpt: 'Genera recargos financieros en caso de retraso en pagos.',
    },
  ]

  for (const check of checks) {
    if (normalizedText.includes(check.term)) {
      flags.push({
        label: check.label,
        severity: check.severity,
        excerpt: check.excerpt,
      })
    }
  }

  const hasHigh = flags.some((f) => f.severity === 'alto')
  const riskLevel: RiskLevel = hasHigh || flags.length >= 3 ? 'alto' : flags.length >= 1 ? 'medio' : 'bajo'
  return { riskLevel, riskFlags: flags }
}

function buildModuleFields(
  moduleId: ContractModuleId,
  rawText: string,
  amountUsd: number | null,
  counterparty: string,
): Record<string, string> {
  const norm = normalizeSpanish(rawText)
  const fields: Record<string, string> = {}

  if (moduleId === 'jugadores') {
    if (norm.includes('delantero')) fields.posicion = 'Delantero'
    else if (norm.includes('mediocamp') || norm.includes('volante')) fields.posicion = 'Mediocampista'
    else if (norm.includes('defensa') || norm.includes('zaguero')) fields.posicion = 'Defensa'
    else if (norm.includes('arquero') || norm.includes('portero')) fields.posicion = 'Arquero'
    else fields.posicion = 'Primer Equipo'

    const dorsalMatch = rawText.match(/(?:dorsal|camiseta)\s*(?:#|No\.?|número)?\s*(\d{1,2})/i)
    fields.dorsal = dorsalMatch ? `#${dorsalMatch[1]} - Primer Equipo` : 'Primer Equipo'
    fields.derechosFederativos = norm.includes('prestamo') ? 'Préstamo temporal con opción' : '100% Derechos Federativos BSC'
    const rescMatch = rawText.match(/rescisi[oó]n[^$\n]{0,40}(\$[0-9,.]+)/i)
    fields.clausulaRescision = rescMatch ? rescMatch[1] : amountUsd ? `$${Math.round(amountUsd * 2).toLocaleString('en-US')}` : 'Por definir'
  } else if (moduleId === 'auspicios') {
    fields.exclusividad = norm.includes('exclusiv') ? 'Exclusivo en categoría' : 'Co-auspicio'
    fields.ubicacion = norm.includes('camiseta') ? 'Indumentaria Oficial + Estadio' : 'Estadio Monumental y Digital'
    fields.categoriaMarca = 'Patrocinio Comercial'
  } else if (moduleId === 'creditos') {
    fields.entidadFinanciera = counterparty
    const rateMatch = rawText.match(/([0-9]{1,2}(?:[.,][0-9]{1,2})?)\s*%/)
    fields.tasaInteres = rateMatch ? `${rateMatch[1]}% anual` : 'Por confirmar'
    const plazoMatch = rawText.match(/(\d{1,3})\s*meses/i)
    fields.plazoMeses = plazoMatch ? `${plazoMatch[1]} meses` : '12 meses'
    const guarParts: string[] = []
    if (norm.includes('pagare')) guarParts.push('Pagaré a la orden')
    if (norm.includes('fideicomiso')) guarParts.push('Fideicomiso mercantil')
    if (norm.includes('prendaria')) guarParts.push('Garantía prendaria')
    if (guarParts.length > 0) fields.garantia = guarParts.join(' + ')
  } else if (moduleId === 'licencias') {
    fields.tipoLicencia = norm.includes('software') || norm.includes('saas') ? 'Software / SaaS' : norm.includes('audiovisual') ? 'Derechos Audiovisuales' : 'Marca / Merchandising'
    const regMatch = rawText.match(/([0-9]{1,2}(?:[.,][0-9]{1,2})?)\s*%/)
    fields.regalias = regMatch ? `${regMatch[1]}% sobre ventas netas` : 'Fee anual fijo'
    fields.territorio = norm.includes('global') || norm.includes('mundial') ? 'Global' : 'Ecuador'
  } else if (moduleId === 'acuerdos_pago') {
    const cuotasMatch = rawText.match(/(\d{1,2})\s*cuotas/i)
    fields.numeroCuotas = cuotasMatch ? `${cuotasMatch[1]} cuotas` : 'Por definir'
    fields.deudaOriginal = amountUsd ? `$${amountUsd.toLocaleString('en-US')}` : 'Por confirmar'
    fields.instrumento = norm.includes('mediacion') ? 'Acta de Mediación' : 'Convenio Transaccional'
  } else if (moduleId === 'proveedores') {
    fields.categoriaServicio = norm.includes('seguridad') ? 'Seguridad Privada' : norm.includes('mantenimiento') ? 'Mantenimiento e Infraestructura' : 'Suministro y Servicios'
    fields.formaPago = norm.includes('30 dias') ? '30 días contra factura' : 'Según entrega / factura SRI'
    fields.centroCosto = norm.includes('monumental') ? 'Estadio Monumental' : 'Operaciones BSC'
  } else if (moduleId === 'administrativos') {
    fields.modalidad = norm.includes('arrend') ? 'Arrendamiento' : norm.includes('indefinido') ? 'Indefinido' : 'Plazo Fijo'
    fields.sede = 'Estadio Monumental Banco Pichincha'
  }

  return fields
}

export function classifyContract(rawText: string, fileName = 'documento.txt'): ClassificationResult {
  const combinedSource = `${fileName.replace(/[_.-]/g, ' ')} \n ${rawText}`
  const normalized = normalizeSpanish(combinedSource)
  const normalizedTitle = normalizeSpanish(fileName)

  const rawScores: ModuleScore[] = (Object.keys(MODULE_PATTERNS) as ContractModuleId[]).map((moduleId) => {
    const patterns = MODULE_PATTERNS[moduleId]
    let score = 0
    const matchedKeywords: string[] = []

    for (const p of patterns) {
      const regex = new RegExp(`\\b${escapeRegex(p.term)}\\b`, 'g')
      const bodyMatches = normalized.match(regex)
      if (bodyMatches && bodyMatches.length > 0) {
        const cappedCount = Math.min(bodyMatches.length, 3)
        score += p.weight * (1 + (cappedCount - 1) * 0.35)
        matchedKeywords.push(p.label)
      }
      if (normalizedTitle.includes(p.term)) {
        score += p.weight * 0.75
        if (!matchedKeywords.includes(p.label)) matchedKeywords.push(p.label)
      }
    }

    // Disambiguation boost for settlement agreements vs bank loans
    if (moduleId === 'acuerdos_pago' && (normalized.includes('convenio de pago') || normalized.includes('acuerdo de pago'))) {
      score += 20
    }
    if (moduleId === 'jugadores' && normalized.includes('futbolista') && normalized.includes('federativ')) {
      score += 18
    }

    return {
      moduleId,
      score: Math.round(score * 10) / 10,
      probability: 0,
      matchedKeywords: matchedKeywords.slice(0, 6),
    }
  })

  rawScores.sort((a, b) => b.score - a.score)
  const totalScore = rawScores.reduce((sum, s) => sum + s.score, 0)

  const scoresWithProb = rawScores.map((s) => ({
    ...s,
    probability: totalScore > 0 ? Math.round((s.score / totalScore) * 100) : s.moduleId === 'administrativos' ? 100 : 0,
  }))

  const winner = scoresWithProb[0]
  const runnerUp = scoresWithProb[1]
  const margin = winner.score - (runnerUp?.score ?? 0)

  let confidence = 42
  if (winner.score > 0) {
    confidence = Math.min(98, Math.max(58, Math.round(55 + Math.min(25, winner.score * 0.45) + Math.min(18, margin * 0.6))))
  }

  const moduleMeta = MODULE_MAP[winner.moduleId]
  const amountUsd = extractAmountUsd(rawText)
  const taxId = extractTaxId(rawText)
  const { startDate, endDate } = extractDates(rawText)
  const counterparty = extractCounterparty(rawText, fileName)
  const { riskLevel, riskFlags } = detectRiskFlags(normalized)

  const firstMeaningfulLine =
    rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 10 && l.length < 110) || ''

  const cleanFileTitle = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
  const title =
    firstMeaningfulLine.length > 12 && firstMeaningfulLine.length < 85 && /contrato|convenio|acuerdo|licencia|auspicio|credito/i.test(firstMeaningfulLine)
      ? firstMeaningfulLine
      : cleanFileTitle || `${moduleMeta.name} — ${counterparty}`

  const reasoning =
    winner.matchedKeywords.length > 0
      ? `Clasificado automáticamente en ${moduleMeta.name} (${confidence}% de confianza) por coincidencia en cláusulas y términos clave: ${winner.matchedKeywords.join(', ')}.`
      : `Sin términos dominantes explícitos; asignado tentativamente a ${moduleMeta.name}. Se recomienda validar manualmente.`

  const summary =
    rawText.trim().slice(0, 220).replace(/\s+/g, ' ') + (rawText.trim().length > 220 ? '…' : '')

  return {
    detectedModule: winner.moduleId,
    confidence,
    scores: scoresWithProb,
    matchedKeywords: winner.matchedKeywords,
    reasoning,
    extracted: {
      title,
      counterparty,
      taxId,
      amountUsd,
      startDate,
      endDate,
      summary: summary || `Documento cargado en módulo ${moduleMeta.name}.`,
      riskLevel,
      riskFlags,
      moduleFields: buildModuleFields(winner.moduleId, rawText, amountUsd, counterparty),
    },
  }
}
