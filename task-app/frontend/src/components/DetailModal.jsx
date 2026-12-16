import { useState, useEffect, useRef } from 'react'
import { formatDate } from '../utils/rokuyo'
import styles from './DetailModal.module.css'

const COLUMNS = [
  { id: 'todo', label: '未着手' },
  { id: 'in-progress', label: '進行中' },
  { id: 'done', label: '完了' },
]

const PRIORITIES = [
  { key: 'high', label: '🔴 高' },
  { key: 'medium', label: '🟡 中' },
  { key: 'low', label: '🟢 低' },
]

export default function DetailModal({ task, onUpdate, onClose }) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState(task.priority || 'medium')
  const [columnName, setColumnName] = useState(task.columnName)
  const [deadline, setDeadline] = useState(task.deadline || '')
  const [saving, setSaving] = useState(false)
  const titleRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const hasChanges =
    title.trim() !== task.title ||
    description.trim() !== (task.description || '') ||
    priority !== (task.priority || 'medium') ||
    columnName !== task.columnName ||
    deadline !== (task.deadline || '')

  const handleSave = async () => {
    if (!title.trim()) {
      titleRef.current?.focus()
      return
    }
    setSaving(true)
    try {
      await onUpdate(task.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        columnName,
        deadline: deadline || null,
      })
      onClose()
    } catch {
      setSaving(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3 className={styles.heading}>タスク詳細</h3>
          <button className={styles.btnClose} onClick={onClose}>✕</button>
        </div>

        <label className={styles.label}>タイトル</label>
        <input
          ref={titleRef}
          className={styles.input}
          type="text"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label className={styles.label}>説明</label>
        <textarea
          className={styles.textarea}
          placeholder="説明を入力..."
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className={styles.label}>期限</label>
        <input
          className={styles.input}
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />

        <label className={styles.label}>ステータス</label>
        <div className={styles.statusBtns}>
          {COLUMNS.map(col => (
            <button
              key={col.id}
              type="button"
              className={`${styles.statusBtn} ${columnName === col.id ? styles.activeStatus : ''}`}
              onClick={() => setColumnName(col.id)}
            >
              {col.label}
            </button>
          ))}
        </div>

        <label className={styles.label}>優先度</label>
        <div className={styles.priorityBtns}>
          {PRIORITIES.map(p => (
            <button
              key={p.key}
              type="button"
              className={`${styles.priorityBtn} ${styles[p.key]} ${priority === p.key ? styles.active : ''}`}
              onClick={() => setPriority(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className={styles.dates}>
          {task.createdAt && (
            <span className={styles.dateInfo}>📅 作成：{formatDate(task.createdAt)}</span>
          )}
          {task.completedAt && (
            <span className={styles.dateInfo}>✅ 完了：{formatDate(task.completedAt)}</span>
          )}
        </div>

        <div className={styles.actions}>
          <button className={styles.btnCancel} onClick={onClose}>キャンセル</button>
          <button
            className={styles.btnSave}
            onClick={handleSave}
            disabled={!hasChanges || saving}
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  )
}
