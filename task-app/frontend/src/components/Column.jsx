import { useState, useMemo, useRef } from 'react'
import Card from './Card'
import styles from './Column.module.css'

const SORT_OPTIONS = [
  { key: 'priority', label: '🔴 優先度順' },
  { key: 'new', label: '🕐 新しい順' },
  { key: 'old', label: '🕐 古い順' },
]

const CARD_LIMIT = 6

export default function Column({ column, tasks, onOpenModal, onDeleteCard, onMoveCard, onDragStart, onDragEnd, onDrop, onSort, onOpenDetail, onDeleteColumn, onRenameColumn, onColDragStart, onColDragOver, onColDrop, onColDragEnd, onArchiveAll, onShowArchive, archivedCount, pomodoroSummary }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dropIndex, setDropIndex] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editLabel, setEditLabel] = useState(column.label)
  const cardsRef = useRef(null)

  const displayTasks = useMemo(
    () => [...tasks].sort((a, b) => a.sortOrder - b.sortOrder),
    [tasks]
  )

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

  const isDone = column.id === 'done'
  const visibleTasks = expanded ? displayTasks : displayTasks.slice(0, CARD_LIMIT)
  const hasMore = displayTasks.length > CARD_LIMIT && !expanded

  const handleRename = () => {
    if (editLabel.trim() && editLabel.trim() !== column.label) {
      onRenameColumn(editLabel.trim())
    }
    setEditing(false)
  }

  return (
    <div
      className={`${styles.column} ${isDragOver ? styles.dragOver : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className={styles.header}
        draggable={!isDone}
        onDragStart={(e) => { if (isDone) { e.preventDefault(); return } e.dataTransfer.effectAllowed = 'move'; e.stopPropagation(); onColDragStart() }}
        onDragOver={onColDragOver}
        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); onColDrop() }}
        onDragEnd={onColDragEnd}
      >
        {!isDone && <span className={styles.dragHandle}>⠿</span>}
        {editing ? (
          <input
            className={styles.headingInput}
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            autoFocus
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />
        ) : (
          <h2 className={styles.heading} onDoubleClick={() => { setEditLabel(column.label); setEditing(true) }}>
            {column.label}
          </h2>
        )}
        <div className={styles.headerActions}>
          <span className={styles.count}>{tasks.length}</span>
          {isDone && onArchiveAll && tasks.length > 0 && (
            <button className={styles.archiveBtn} onClick={onArchiveAll} title="すべてアーカイブ">📦</button>
          )}
          {isDone && onShowArchive && archivedCount > 0 && (
            <button className={styles.archiveLinkBtn} onClick={onShowArchive}>
              アーカイブ済み({archivedCount})
            </button>
          )}
          {onDeleteColumn && (
            <button className={styles.deleteColBtn} onClick={onDeleteColumn} title="カラムを削除">✕</button>
          )}
        </div>
      </div>

      <div className={styles.sortBtns}>
        {SORT_OPTIONS.map(opt => (
          <button key={opt.key} className={styles.sortBtn} onClick={() => handleSort(opt.key)}>
            {opt.label}
          </button>
        ))}
      </div>

      <div className={styles.cards} ref={cardsRef}>
        {displayTasks.length === 0 && (
          <div className={styles.empty}>
            タスクをここに追加・移動しましょう
          </div>
        )}
        {visibleTasks.map((task, i) => {
          const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
          const isOld = isDone && task.completedAt && new Date(task.completedAt).getTime() < sevenDaysAgo
          return (
            <div
              key={task.id}
              data-card-index={i}
              className={`${styles.cardWrapper} ${isDragOver && dropIndex === i ? styles.showIndicatorBefore : ''}`}
            >
              <Card
                task={task}
                isDone={isDone}
                isOld={isOld}
                pomodoroTotal={pomodoroSummary?.[task.id] || 0}
                onDelete={onDeleteCard}
                onMoveCard={onMoveCard}
                onDragStart={() => onDragStart(task.id)}
                onDragEnd={onDragEnd}
                onOpenDetail={onOpenDetail}
              />
            </div>
          )
        })}
        {hasMore && (
          <button className={styles.showMoreBtn} onClick={() => setExpanded(true)}>
            他 {displayTasks.length - CARD_LIMIT} 件を表示
          </button>
        )}
        {expanded && displayTasks.length > CARD_LIMIT && (
          <button className={styles.showMoreBtn} onClick={() => setExpanded(false)}>
            折りたたむ
          </button>
        )}
        {isDragOver && dropIndex === displayTasks.length && (
          <div className={styles.dropIndicatorEnd} />
        )}
      </div>

      {!isDone && (
        <button className={styles.addBtn} onClick={onOpenModal}>
          + カードを追加
        </button>
      )}
    </div>
  )
}
