import { useRef, useState } from 'react'
import Column from './Column'
import AddCardModal from './AddCardModal'
import DetailModal from './DetailModal'
import { updateTask } from '../api/tasks'
import styles from './Board.module.css'

const COLUMNS = [
  { id: 'todo', label: '未着手' },
  { id: 'in-progress', label: '進行中' },
  { id: 'done', label: '完了' },
]

export default function Board({ tasks, onAddCard, onMoveCard, onDeleteCard, onUpdateCard, onReorderCard, onTasksChange }) {
  const [modalColumn, setModalColumn] = useState(null)
  const [detailTask, setDetailTask] = useState(null)
  const dragCardId = useRef(null)

  const handleDragStart = (taskId) => {
    dragCardId.current = taskId
  }

  const handleDragEnd = () => {
    dragCardId.current = null
  }

  const handleDrop = (columnId, dropIndex) => {
    if (!dragCardId.current) return
    const taskId = dragCardId.current
    dragCardId.current = null

    const draggedTask = tasks.find(t => t.id === taskId)
    if (!draggedTask) return

    if (draggedTask.columnName === columnId) {
      onReorderCard(taskId, columnId, dropIndex)
    } else {
      onMoveCard(taskId, columnId, dropIndex)
    }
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
      const found = updated.find(u => u.id === t.id)
      return found ?? t
    }))
    Promise.all(updated.map(t => updateTask(t.id, { sortOrder: t.sortOrder }))).catch(() => {})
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
            onDrop={(dropIndex) => handleDrop(col.id, dropIndex)}
            onSort={(mode) => handleSortColumn(col.id, mode)}
            onOpenDetail={setDetailTask}
          />
        ))}
      </main>

      {modalColumn && (
        <AddCardModal
          onAdd={handleAddCard}
          onClose={() => setModalColumn(null)}
        />
      )}

      {detailTask && (
        <DetailModal
          task={detailTask}
          onUpdate={onUpdateCard}
          onClose={() => setDetailTask(null)}
        />
      )}
    </>
  )
}
