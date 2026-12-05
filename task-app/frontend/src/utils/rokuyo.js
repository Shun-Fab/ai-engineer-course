const NAMES = ['大安', '赤口', '先勝', '友引', '先負', '仏滅']

export function getRokuyo(date) {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  const a = Math.floor((14 - m) / 12)
  const yr = y + 4800 - a
  const mo = m + 12 * a - 3
  const jdn = d + Math.floor((153 * mo + 2) / 5) + 365 * yr
            + Math.floor(yr / 4) - Math.floor(yr / 100)
            + Math.floor(yr / 400) - 32045
  return NAMES[((jdn % 6) + 6) % 6]
}

export function formatToday() {
  const now = new Date()
  const days = ['日', '月', '火', '水', '木', '金', '土']
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const dow = days[now.getDay()]
  const rokuyo = getRokuyo(now)
  return `📅 ${y}-${m}-${d}（${dow}）${rokuyo}`
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
}
