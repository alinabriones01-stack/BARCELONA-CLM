import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import mammoth from 'mammoth'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export interface ExtractedFileContent {
  text: string
  format: string
  warning?: string
}

export async function extractTextFromFile(file: File): Promise<ExtractedFileContent> {
  const lower = file.name.toLowerCase()

  if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.csv') || lower.endsWith('.json')) {
    const text = await file.text()
    return { text, format: lower.split('.').pop()?.toUpperCase() || 'TXT' }
  }

  if (lower.endsWith('.docx')) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer })
      const text = result.value.trim()
      if (!text) {
        return {
          text: '',
          format: 'DOCX',
          warning: 'El archivo DOCX no contiene texto extraíble. Puedes pegar un extracto manualmente.',
        }
      }
      return { text, format: 'DOCX' }
    } catch {
      return {
        text: '',
        format: 'DOCX',
        warning: 'No se pudo leer el archivo DOCX localmente. Pega el contenido del contrato para clasificarlo.',
      }
    }
  }

  if (lower.endsWith('.pdf')) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise
      const pagesText: string[] = []
      const maxPages = Math.min(pdf.numPages, 25)

      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        const line = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ')
        pagesText.push(line)
      }

      const text = pagesText.join('\n').trim()
      if (!text) {
        return {
          text: '',
          format: 'PDF',
          warning: 'Este PDF parece ser un documento escaneado (sin capa de texto). Pega el texto o resumen para clasificarlo automáticamente.',
        }
      }
      return { text, format: 'PDF' }
    } catch {
      return {
        text: '',
        format: 'PDF',
        warning: 'No se pudo extraer texto del PDF. Puedes pegar el contenido manualmente abajo.',
      }
    }
  }

  // Fallback for other text-readable files
  try {
    const text = await file.text()
    return { text, format: lower.split('.').pop()?.toUpperCase() || 'ARCHIVO' }
  } catch {
    return {
      text: '',
      format: 'ARCHIVO',
      warning: 'Formato no legible directamente. Pega el texto del contrato para su clasificación.',
    }
  }
}
