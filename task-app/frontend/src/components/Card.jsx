import { useRef } from 'react'
import { formatDate } from '../utils/rokuyo'
import { PRIORITY_LABEL } from '../constants'
import styles from './Card.module.css'

export default function Card({ task, nextColumn, isDone, onDelete, onMoveCard, onDragStart, onDragEnd, onOpenDetail }) {
  const didDrag = useRef(false)
  const isOverdue = !isDone && task.deadline &&
    new Date(task.deadline + 'T23:59:59') < new Date()

  const handleDragStart = (e) => {
    if (isDone) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    didDrag.current = true
    e.dataTransfer.effectAllowed = 'move'
    onDragStart()
  }

  const handleClick = () => {
    if (didDrag.current) {
      didDrag.current = false
      return
    }
    onOpenDetail(task)
  }

  return (
    <div
      className={`${styles.card} ${isDone ? styles.done : ''} ${isOverdue ? styles.overdue : ''}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={() => { didDrag.current = true; onDragEnd() }}
      onClick={handleClick}
    >
      <button
        className={styles.btnDeleteTop}
        onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
        title="削除"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
      </button>

      <span className={`${styles.badge} ${styles[task.priority]}`}>
        {PRIORITY_LABEL[task.priority] ?? task.priority}
      </span>

      <div className={styles.cardTitle}>{task.title}</div>

      {task.description && (
        <div className={styles.cardDesc}>{task.description}</div>
      )}

      <div className={styles.dates}>
        {task.createdAt && (
          <span className={styles.dateCreated}>📅 追加：{formatDate(task.createdAt)}</span>
        )}
        {task.deadline && (
          <span className={`${styles.dateDeadline} ${isOverdue ? styles.overdueText : ''}`}>
            {isOverdue ? '🚨' : '⏰'} 期限：{task.deadline}
            {isOverdue && ' （期限切れ）'}
          </span>
        )}
        {task.completedAt && (
          <span className={styles.dateDone}>✅ 完了：{formatDate(task.completedAt)}</span>
        )}
      </div>

      {nextColumn && (
        <div className={styles.footer}>
          <button
            className={styles.btnMove}
            onClick={(e) => { e.stopPropagation(); onMoveCard(task.id, nextColumn) }}
            title="次のカラムへ"
          >
            →
          </button>
        </div>
      )}
    </div>
  )
}
