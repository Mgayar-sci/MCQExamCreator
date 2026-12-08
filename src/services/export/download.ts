export function downloadTextFile(filename: string, content: string, mimeType: string): { method: 'browser'; message: string } {
  if (typeof document === 'undefined') {
    throw new Error('Download is unavailable in this environment.')
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)

  return { method: 'browser', message: 'Browser download started.' }
}

export function safeDownloadFilename(value: string, fallback = 'exam'): string {
  const cleaned = String(value || '')
    .replace(/[^\w\-\u0600-\u06FF]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return cleaned || fallback
}
