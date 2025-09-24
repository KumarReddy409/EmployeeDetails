export function toCSV<T extends Record<string, any>>(rows: T[]): string {
  const headers = Array.from(new Set(rows.flatMap(r => Object.keys(r))))
  const escape = (val: any) => {
    if (val == null) return ''
    const s = String(val)
    if (s.includes('"') || s.includes(',') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"'
    }
    return s
  }
  const lines = [headers.join(',')]
  for (const row of rows) {
    lines.push(headers.map(h => escape(row[h])).join(','))
  }
  return lines.join('\n')
}
