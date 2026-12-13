// Downloads a table as a CSV file that opens in Excel or Google Sheets
export function downloadCsv(filename, rows) {
  const cell = (v) => {
    const s = String(v ?? '')
    const safe = /^[=+\-@]/.test(s) ? "'" + s : s // stops spreadsheet programs from running text that starts like a formula
    return /[",\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe
  }
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}
