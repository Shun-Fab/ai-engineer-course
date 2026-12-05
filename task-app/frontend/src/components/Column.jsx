import { useState, useEffect } from 'react'
import Card from './Card'
import styles from './Column.module.css'

const SORT_OPTIONS = [
  { key: 'priority', label: '🔴 優先度順' },
  { key: 'new', label: '🕐 新しい順' },
  { key: 'old', label: '🕐 古い順' },
]

export default function Column({ column, tasks, onOpenModal, onDeleteCard, onMoveCard, onDragStart, onDragEnd, onDrop, onSort }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [displayTasks, setDisplayTasks] = useState([])

  useEffect(() => {
    setDisplayTasks([...tasks].sort((a, b) => a.sortOrder - b.sortOrder))
  }, [tasks])

  const handleSort = (mode) => {
    onSort(mode)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    onDrop()
  }

  const getNextColumn = () => {
    const order = ['todo', 'in-progress', 'done']
    const idx = order.indexOf(column.id)
    return idx < order.length - 1 ? order[idx + 1] : null
  }

  return (
    <div
      className={`${styles.column} ${isDragOver ? styles.dragOver : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={styles.header}>
        <h2 className={styles.heading}>{column.label}</h2>
        <span className={styles.count}>{tasks.length}</span>
      </div>

      <div className={styles.sortBtns}>
        {SORT_OPTIONS.map(opt => (
          <button key={opt.key} className={styles.sortBtn} onClick={() => handleSort(opt.key)}>
            {opt.label}
          </button>
        ))}
      </div>

      <div className={styles.cards}>
        {displayTasks.map(task => (
          <Card
            key={task.id}
            task={task}
            nextColumn={getNextColumn()}
            onDelete={onDeleteCard}
            onMoveCard={onMoveCard}
            onDragStart={() => onDragStart(task.id)}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>

      <button className={styles.addBtn} onClick={onOpenModal}>
        + カードを追加
      </button>
    </div>
  )
}
