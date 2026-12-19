import { useState, useEffect, useRef } from 'react'
import { formatDate } from '../utils/rokuyo'
import { PRIORITIES } from '../constants'
import { getPomodoroByTask } from '../api/pomodoro'
import styles from './DetailModal.module.css'

export default function DetailModal({ task, columns, onUpdate, onClose }) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState(task.priority || 'medium')
  const [columnName, setColumnName] = useState(task.columnName)
  const [deadline, setDeadline] = useState(task.deadline || '')
  const [saving, setSaving] = useState(false)
  const [pomodoroRecords, setPomodoroRecords] = useState([])
  const titleRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  useEffect(() => {
    if (task.id) {
      getPomodoroByTask(task.id).then(setPomodoroRecords).catch(e => console.error('Failed to fetch pomodoro records:', e))
    }
  }, [task.id])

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
          {columns.map(col => (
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

        {pomodoroRecords.length > 0 && (() => {
          const totalSec = pomodoroRecords.reduce((sum, r) => sum + r.duration, 0)
          const totalMin = Math.floor(totalSec / 60)
          const totalRemSec = totalSec % 60
          const formatDuration = (sec) => {
            const m = Math.floor(sec / 60)
            const s = sec % 60
            return m > 0 ? (s > 0 ? `${m}分${s}秒` : `${m}分`) : `${s}秒`
          }
          return (
            <div className={styles.pomodoroSection}>
              <label className={styles.label}>🍅 集中記録</label>
              <div className={styles.pomodoroSummary}>
                合計 {totalMin > 0 ? `${totalMin}分` : ''}{totalRemSec > 0 ? `${totalRemSec}秒` : ''}（{pomodoroRecords.length}回）
              </div>
              <div className={styles.pomodoroList}>
                {pomodoroRecords.map((r, i) => (
                  <div key={i} className={styles.pomodoroItem}>
                    <span>{r.recordDate}</span>
                    <span>{formatDuration(r.duration)}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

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
