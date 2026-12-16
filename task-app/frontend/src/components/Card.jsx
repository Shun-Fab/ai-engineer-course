import { useRef } from 'react'
import { formatDate } from '../utils/rokuyo'
import styles from './Card.module.css'

const PRIORITY_LABEL = { high: '🔴 高', medium: '🟡 中', low: '🟢 低' }

export default function Card({ task, nextColumn, onDelete, onMoveCard, onDragStart, onDragEnd, onOpenDetail }) {
  const didDrag = useRef(false)

  const handleDragStart = (e) => {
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
      className={styles.card}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={() => { didDrag.current = true; onDragEnd() }}
      onClick={handleClick}
    >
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
          <span className={styles.dateDeadline}>⏰ 期限：{task.deadline}</span>
        )}
        {task.completedAt && (
          <span className={styles.dateDone}>✅ 完了：{formatDate(task.completedAt)}</span>
        )}
      </div>

      <div className={styles.footer}>
        {nextColumn && (
          <button
            className={styles.btnMove}
            onClick={(e) => { e.stopPropagation(); onMoveCard(task.id, nextColumn) }}
            title="次のカラムへ"
          >
            →
          </button>
        )}
        <button
          className={styles.btnDelete}
          onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
          title="削除"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
