import { useState, useEffect } from 'react'
import Board from './components/Board'
import Calendar from './components/Calendar'
import Budget from './components/Budget'
import Celebration from './components/Celebration'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import { getTasks, createTask, updateTask, deleteTask, batchUpdateTasks, getColumns, createColumn, deleteColumn, updateColumn, reorderColumns } from './api/tasks'
import { getToken, getUsername, removeToken, removeUsername } from './api/auth'
import ConfirmDialog from './components/ConfirmDialog'
import { formatToday } from './utils/rokuyo'
import styles from './App.module.css'

export default function App() {
  const [user, setUser] = useState(getToken() ? getUsername() : null)
  const [authPage, setAuthPage] = useState('login')
  const [view, setView] = useState('board')
  const [tasks, setTasks] = useState([])
  const [columns, setColumns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showCelebration, setShowCelebration] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState(null)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    Promise.all([getTasks(), getColumns()])
      .then(([taskData, colData]) => {
        setTasks(taskData)
        setColumns(colData.map(c => ({ id: c.columnId, label: c.label, dbId: c.id, deletable: c.deletable })))
        setLoading(false)
      })
      .catch(() => { setError('サーバーに接続できませんでした'); setLoading(false) })
  }, [user])

  const handleLogin = (username) => {
    setUser(username)
    setLoading(true)
    setError(null)
  }

  const handleLogout = () => {
    removeToken()
    removeUsername()
    setUser(null)
    setTasks([])
    setError(null)
  }

  if (!user) {
    if (authPage === 'signup') {
      return <SignUpPage onLogin={handleLogin} onSwitchToLogin={() => setAuthPage('login')} />
    }
    return <LoginPage onLogin={handleLogin} onSwitchToSignUp={() => setAuthPage('signup')} />
  }

  const handleAddCard = async (columnName, { title, description, priority, deadline }) => {
    const sortOrder = tasks.filter(t => t.columnName === columnName).length
    const newTask = await createTask({ title, description, columnName, priority, deadline, sortOrder })
    setTasks(prev => [...prev, newTask])
  }

  const handleMoveCard = async (taskId, targetColumn, dropIndex) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task || task.columnName === targetColumn) return
    if (task.columnName === 'done') return

    const willBeDone = targetColumn === 'done'
    const sourceColumn = task.columnName

    const sourceTasks = [...tasks]
      .filter(t => t.columnName === sourceColumn && t.id !== taskId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((t, i) => ({ ...t, sortOrder: i }))

    const targetTasks = [...tasks]
      .filter(t => t.columnName === targetColumn)
      .sort((a, b) => a.sortOrder - b.sortOrder)

    const insertAt = dropIndex != null ? dropIndex : targetTasks.length
    targetTasks.splice(insertAt, 0, { ...task, columnName: targetColumn })
    const reorderedTarget = targetTasks.map((t, i) => ({ ...t, sortOrder: i }))

    const allUpdated = [...sourceTasks, ...reorderedTarget]

    setTasks(prev => prev.map(t => {
      const u = allUpdated.find(u => u.id === t.id)
      return u ?? t
    }))

    if (willBeDone) {
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 2300)
    }

    try {
      await batchUpdateTasks(
        allUpdated.map(t => ({ id: t.id, columnName: t.columnName, sortOrder: t.sortOrder }))
      )
    } catch {
      getTasks().then(setTasks)
    }
  }

  const handleUpdateCard = async (taskId, updates) => {
    const updated = await updateTask(taskId, updates)
    setTasks(prev => prev.map(t => t.id === taskId ? updated : t))

    if (updates.columnName === 'done') {
      const task = tasks.find(t => t.id === taskId)
      if (task && task.columnName !== 'done') {
        setShowCelebration(true)
        setTimeout(() => setShowCelebration(false), 2300)
      }
    }
  }

  const handleReorderCard = async (taskId, columnId, dropIndex) => {
    const colTasks = [...tasks]
      .filter(t => t.columnName === columnId)
      .sort((a, b) => a.sortOrder - b.sortOrder)

    const draggedIndex = colTasks.findIndex(t => t.id === taskId)
    if (draggedIndex === -1 || draggedIndex === dropIndex) return

    const adjusted = dropIndex > draggedIndex ? dropIndex - 1 : dropIndex
    const [moved] = colTasks.splice(draggedIndex, 1)
    colTasks.splice(adjusted, 0, moved)

    const reordered = colTasks.map((t, i) => ({ ...t, sortOrder: i }))
    setTasks(prev => prev.map(t => {
      const r = reordered.find(r => r.id === t.id)
      return r ?? t
    }))

    try {
      await batchUpdateTasks(
        reordered.map(t => ({ id: t.id, sortOrder: t.sortOrder }))
      )
    } catch {
      getTasks().then(setTasks)
    }
  }

  const handleAddColumn = async (label) => {
    const created = await createColumn(label)
    setColumns(prev => {
      const doneIdx = prev.findIndex(c => c.id === 'done')
      const newCol = { id: created.columnId, label: created.label, dbId: created.id, deletable: true }
      if (doneIdx >= 0) {
        const copy = [...prev]
        copy.splice(doneIdx, 0, newCol)
        return copy
      }
      return [...prev, newCol]
    })
  }

  const handleDeleteColumn = async (dbId, columnId) => {
    const tasksInCol = tasks.filter(t => t.columnName === columnId)
    if (tasksInCol.length > 0) {
      const updates = tasksInCol.map((t, i) => ({ id: t.id, columnName: 'todo', sortOrder: i }))
      await batchUpdateTasks(updates)
      setTasks(prev => prev.map(t => {
        const u = updates.find(u => u.id === t.id)
        return u ? { ...t, columnName: 'todo', sortOrder: u.sortOrder } : t
      }))
    }
    await deleteColumn(dbId)
    setColumns(prev => prev.filter(c => c.dbId !== dbId))
  }

  const handleRenameColumn = async (dbId, label) => {
    await updateColumn(dbId, label)
    setColumns(prev => prev.map(c => c.dbId === dbId ? { ...c, label } : c))
  }

  const handleReorderColumns = async (fromIndex, toIndex) => {
    const reordered = [...columns]
    const [moved] = reordered.splice(fromIndex, 1)
    reordered.splice(toIndex, 0, moved)
    setColumns(reordered)
    try {
      await reorderColumns(reordered.map(c => c.dbId))
    } catch {
      const fresh = await getColumns()
      setColumns(fresh.map(c => ({ id: c.columnId, label: c.label, dbId: c.id, deletable: c.deletable })))
    }
  }

  const handleDeleteCard = (taskId) => {
    setConfirmTarget(taskId)
  }

  const executeDelete = async () => {
    const taskId = confirmTarget
    setConfirmTarget(null)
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
          <nav className={styles.tabs}>
            <button className={`${styles.tab} ${view === 'board' ? styles.tabActive : ''}`}
              onClick={() => setView('board')}>ボード</button>
            <button className={`${styles.tab} ${view === 'calendar' ? styles.tabActive : ''}`}
              onClick={() => setView('calendar')}>カレンダー</button>
            <button className={`${styles.tab} ${view === 'budget' ? styles.tabActive : ''}`}
              onClick={() => setView('budget')}>家計簿</button>
          </nav>
          <div className={styles.headerRight}>
            <span className={styles.username}>{user} さん</span>
            <button className={styles.logoutBtn} onClick={handleLogout}>ログアウト</button>
            <span className={styles.date}>{formatToday()}</span>
          </div>
        </div>
      </header>

      {view === 'board' && (
        <>
          {loading && <p className={styles.loading}>読み込み中...</p>}
          {error && <p className={styles.error}>{error}</p>}
          {!loading && !error && (
            <Board
              tasks={tasks}
              columns={columns}
              onAddCard={handleAddCard}
              onMoveCard={handleMoveCard}
              onDeleteCard={handleDeleteCard}
              onUpdateCard={handleUpdateCard}
              onReorderCard={handleReorderCard}
              onTasksChange={setTasks}
              onAddColumn={handleAddColumn}
              onDeleteColumn={handleDeleteColumn}
              onRenameColumn={handleRenameColumn}
              onReorderColumns={handleReorderColumns}
            />
          )}
        </>
      )}
      {view === 'calendar' && <Calendar tasks={tasks} />}
      {view === 'budget' && <Budget />}

      <Celebration show={showCelebration} />
      {confirmTarget && (
        <ConfirmDialog
          message="このカードを削除しますか？"
          onConfirm={executeDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  )
}
