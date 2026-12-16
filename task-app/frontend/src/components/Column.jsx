import { useState, useEffect, useRef } from 'react'
import Card from './Card'
import styles from './Column.module.css'

const SORT_OPTIONS = [
  { key: 'priority', label: '🔴 優先度順' },
  { key: 'new', label: '🕐 新しい順' },
  { key: 'old', label: '🕐 古い順' },
]

export default function Column({ column, tasks, onOpenModal, onDeleteCard, onMoveCard, onDragStart, onDragEnd, onDrop, onSort, onOpenDetail }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dropIndex, setDropIndex] = useState(null)
  const [displayTasks, setDisplayTasks] = useState([])
  const cardsRef = useRef(null)

  useEffect(() => {
    setDisplayTasks([...tasks].sort((a, b) => a.sortOrder - b.sortOrder))
  }, [tasks])

  const handleSort = (mode) => {
    onSort(mode)
  }

  const calcDropIndex = (e) => {
    const cardsEl = cardsRef.current
    if (!cardsEl) return 0
    const cardEls = cardsEl.querySelectorAll('[data-card-index]')
    if (cardEls.length === 0) return 0

    const y = e.clientY
    for (let i = 0; i < cardEls.length; i++) {
      const rect = cardEls[i].getBoundingClientRect()
      const mid = rect.top + rect.height / 2
      if (y < mid) return i
    }
    return cardEls.length
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
    setDropIndex(calcDropIndex(e))
  }

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false)
      setDropIndex(null)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const idx = dropIndex
    setIsDragOver(false)
    setDropIndex(null)
    onDrop(idx)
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

      <div className={styles.cards} ref={cardsRef}>
        {displayTasks.map((task, i) => (
          <div
            key={task.id}
            data-card-index={i}
            className={`${styles.cardWrapper} ${isDragOver && dropIndex === i ? styles.showIndicatorBefore : ''}`}
          >
            <Card
              task={task}
              nextColumn={getNextColumn()}
              onDelete={onDeleteCard}
              onMoveCard={onMoveCard}
              onDragStart={() => onDragStart(task.id)}
              onDragEnd={onDragEnd}
              onOpenDetail={onOpenDetail}
            />
          </div>
        ))}
        {isDragOver && dropIndex === displayTasks.length && (
          <div className={styles.dropIndicatorEnd} />
        )}
      </div>

      <button className={styles.addBtn} onClick={onOpenModal}>
        + カードを追加
      </button>
    </div>
  )
}
