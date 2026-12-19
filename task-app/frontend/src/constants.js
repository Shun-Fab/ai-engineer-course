export const COLUMNS = [
  { id: 'backlog', label: '予定' },
  { id: 'todo', label: '今週やる' },
  { id: 'in-progress', label: '進行中' },
  { id: 'review', label: 'もうすぐ' },
  { id: 'done', label: '完了' },
]

export const COLUMN_IDS = COLUMNS.map(c => c.id)

export const PRIORITIES = [
  { key: 'high', label: '🔴 高' },
  { key: 'medium', label: '🟡 中' },
  { key: 'low', label: '🟢 低' },
]

export const PRIORITY_LABEL = Object.fromEntries(
  PRIORITIES.map(p => [p.key, p.label])
)
