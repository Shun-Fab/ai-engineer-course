import { useRef, useState } from 'react'
import Column from './Column'
import AddCardModal from './AddCardModal'
import styles from './Board.module.css'

const COLUMNS = [
  { id: 'todo', label: '未着手' },
  { id: 'in-progress', label: '進行中' },
  { id: 'done', label: '完了' },
]

export default function Board({ tasks, onAddCard, onMoveCard, onDeleteCard, onTasksChange }) {
  const [modalColumn, setModalColumn] = useState(null)
  const dragCardId = useRef(null)

  const handleDragStart = (taskId) => {
    dragCardId.current = taskId
  }

  const handleDragEnd = () => {
    dragCardId.current = null
  }

  const handleDrop = (columnId) => {
    if (!dragCardId.current) return
    onMoveCard(dragCardId.current, columnId)
    dragCardId.current = null
  }

  const handleAddCard = (data) => {
    onAddCard(modalColumn, data)
    setModalColumn(null)
  }

  const handleSortColumn = (columnId, mode) => {
    const orderMap = { high: 0, medium: 1, low: 2 }
    const colTasks = tasks.filter(t => t.columnName === columnId)
    let sorted
    if (mode === 'priority') {
      sorted = [...colTasks].sort((a, b) => (orderMap[a.priority] ?? 1) - (orderMap[b.priority] ?? 1))
    } else if (mode === 'new') {
      sorted = [...colTasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    } else {
      sorted = [...colTasks].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    }
    const updated = sorted.map((t, i) => ({ ...t, sortOrder: i }))
    onTasksChange(prev => prev.map(t => {
      const u = updated.find(u => u.id === t.id)
      return u ?? t
    }))
  }

  return (
    <>
      <main className={styles.board}>
        {COLUMNS.map(col => (
          <Column
            key={col.id}
            column={col}
            tasks={tasks.filter(t => t.columnName === col.id)}
            onOpenModal={() => setModalColumn(col.id)}
            onDeleteCard={onDeleteCard}
            onMoveCard={onMoveCard}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={() => handleDrop(col.id)}
            onSort={(mode) => handleSortColumn(col.id, mode)}
          />
        ))}
      </main>

      {modalColumn && (
        <AddCardModal
          onAdd={handleAddCard}
          onClose={() => setModalColumn(null)}
        />
      )}
    </>
  )
}
