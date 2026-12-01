import { useState, useEffect } from 'react'
import Board from './components/Board'
import Celebration from './components/Celebration'
import { getTasks, createTask, updateTask, deleteTask } from './api/tasks'
import { formatToday } from './utils/rokuyo'
import styles from './App.module.css'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showCelebration, setShowCelebration] = useState(false)

  useEffect(() => {
    getTasks()
      .then(data => { setTasks(data); setLoading(false) })
      .catch(() => { setError('サーバーに接続できませんでした'); setLoading(false) })
  }, [])

  const handleAddCard = async (columnName, { title, description, priority }) => {
    const sortOrder = tasks.filter(t => t.columnName === columnName).length
    const newTask = await createTask({ title, description, columnName, priority, sortOrder })
    setTasks(prev => [...prev, newTask])
  }

  const handleMoveCard = async (taskId, targetColumn) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task || task.columnName === targetColumn) return

    const willBeDone = targetColumn === 'done'
    const sortOrder = tasks.filter(t => t.columnName === targetColumn).length

    // 楽観的更新
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, columnName: targetColumn, sortOrder } : t
    ))

    if (willBeDone) {
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 2300)
    }

    try {
      const updated = await updateTask(taskId, { columnName: targetColumn, sortOrder })
      setTasks(prev => prev.map(t => t.id === taskId ? updated : t))
    } catch {
      setTasks(prev => prev.map(t => t.id === taskId ? task : t))
    }
  }

  const handleDeleteCard = async (taskId) => {
    if (!confirm('このカードを削除しますか？')) return
    setTasks(prev => prev.filter(t => t.id !== taskId))
    try {
      await deleteTask(taskId)
    } catch {
      getTasks().then(setTasks)
    }
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.title}>タスク管理アプリ</h1>
          <span className={styles.date}>{formatToday()}</span>
        </div>
      </header>

      {loading && <p className={styles.loading}>読み込み中...</p>}
      {error && <p className={styles.error}>{error}</p>}
      {!loading && !error && (
        <Board
          tasks={tasks}
          onAddCard={handleAddCard}
          onMoveCard={handleMoveCard}
          onDeleteCard={handleDeleteCard}
          onTasksChange={setTasks}
        />
      )}

      <Celebration show={showCelebration} />
    </div>
  )
}
