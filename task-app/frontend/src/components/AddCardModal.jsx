import { useState, useEffect, useRef, useCallback } from 'react'
import styles from './AddCardModal.module.css'

export default function AddCardModal({ onAdd, onClose }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [deadline, setDeadline] = useState('')
  const titleRef = useRef(null)

  const handleSubmit = useCallback(() => {
    if (!title.trim()) { titleRef.current?.focus(); return }
    onAdd({ title: title.trim(), description: description.trim(), priority, deadline: deadline || null })
  }, [title, description, priority, deadline, onAdd])

  useEffect(() => {
    setTimeout(() => titleRef.current?.focus(), 50)
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Enter' && e.ctrlKey) handleSubmit()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, handleSubmit])

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <h3 className={styles.heading}>カードを追加</h3>

        <input
          ref={titleRef}
          className={styles.input}
          type="text"
          placeholder="タスク名を入力..."
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className={styles.textarea}
          placeholder="説明（任意）"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className={styles.deadlineSection}>
          <span className={styles.deadlineLabel}>期限（任意）</span>
          <input
            className={styles.input}
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        <div className={styles.prioritySection}>
          <span className={styles.priorityLabel}>優先度</span>
          <div className={styles.priorityBtns}>
            {[
              { key: 'high', label: '🔴 高' },
              { key: 'medium', label: '🟡 中' },
              { key: 'low', label: '🟢 低' },
            ].map(p => (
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
        </div>

        <div className={styles.actions}>
          <button className={styles.btnCancel} onClick={onClose}>キャンセル</button>
          <button className={styles.btnAdd} onClick={handleSubmit}>追加</button>
        </div>
      </div>
    </div>
  )
}
