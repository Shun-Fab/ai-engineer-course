import { useRef, useState } from 'react'
import Column from './Column'
import AddCardModal from './AddCardModal'
import DetailModal from './DetailModal'
import { getTasks, batchUpdateTasks } from '../api/tasks'
import styles from './Board.module.css'

export default function Board({ tasks, columns, onAddCard, onMoveCard, onDeleteCard, onUpdateCard, onReorderCard, onTasksChange, onAddColumn, onDeleteColumn, onRenameColumn, onReorderColumns, onArchiveAll, onShowArchive, archivedCount, pomodoroSummary }) {
  const [modalColumn, setModalColumn] = useState(null)
  const [detailTask, setDetailTask] = useState(null)
  const [addingColumn, setAddingColumn] = useState(false)
  const [newColumnLabel, setNewColumnLabel] = useState('')
  const dragCardId = useRef(null)
  const dragColIndex = useRef(null)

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
    batchUpdateTasks(updated.map(t => ({ id: t.id, sortOrder: t.sortOrder })))
      .catch(() => { getTasks().then(onTasksChange) })
  }

  const handleColDragStart = (index) => {
    dragColIndex.current = index
  }

  const handleColDragOver = (e, index) => {
    e.preventDefault()
    if (dragColIndex.current === null) return
    if (columns[index].id === 'done') return
    e.dataTransfer.dropEffect = 'move'
  }

  const handleColDrop = (index) => {
    if (dragColIndex.current === null) return
    const from = dragColIndex.current
    dragColIndex.current = null
    if (from === index) return
    if (columns[index].id === 'done') return
    onReorderColumns(from, index)
  }

  const handleColDragEnd = () => {
    dragColIndex.current = null
  }

  const handleAddColumn = async () => {
    if (!newColumnLabel.trim()) return
    await onAddColumn(newColumnLabel.trim())
    setNewColumnLabel('')
    setAddingColumn(false)
  }

  return (
    <>
      <main className={styles.board}>
        {columns.map((col, colIdx) => (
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
            onDeleteColumn={col.deletable ? () => onDeleteColumn(col.dbId, col.id) : null}
            onRenameColumn={(label) => onRenameColumn(col.dbId, label)}
            onColDragStart={() => handleColDragStart(colIdx)}
            onColDragOver={(e) => handleColDragOver(e, colIdx)}
            onColDrop={() => handleColDrop(colIdx)}
            onColDragEnd={handleColDragEnd}
            onArchiveAll={col.id === 'done' ? onArchiveAll : null}
            onShowArchive={col.id === 'done' ? onShowArchive : null}
            archivedCount={col.id === 'done' ? archivedCount : 0}
            pomodoroSummary={pomodoroSummary}
          />
        ))}
        <div className={styles.addColumn}>
          {addingColumn ? (
            <div className={styles.addColumnForm}>
              <input
                className={styles.addColumnInput}
                type="text"
                placeholder="カラム名..."
                value={newColumnLabel}
                onChange={(e) => setNewColumnLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddColumn()}
                autoFocus
              />
              <div className={styles.addColumnActions}>
                <button className={styles.addColumnBtn} onClick={handleAddColumn}>追加</button>
                <button className={styles.addColumnCancel} onClick={() => { setAddingColumn(false); setNewColumnLabel('') }}>✕</button>
              </div>
            </div>
          ) : (
            <button className={styles.addColumnTrigger} onClick={() => setAddingColumn(true)}>
              + カラムを追加
            </button>
          )}
        </div>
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
          columns={columns}
          onUpdate={onUpdateCard}
          onClose={() => setDetailTask(null)}
        />
      )}
    </>
  )
}
