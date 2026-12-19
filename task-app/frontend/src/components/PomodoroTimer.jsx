import { useState, useEffect, useRef, useCallback } from 'react'
import { savePomodoroRecord } from '../api/pomodoro'
import styles from './PomodoroTimer.module.css'

const WORK_MINUTES = 25
const BREAK_MINUTES = 5

export default function PomodoroTimer({ tasks, onMoveToComplete }) {
  const [minimized, setMinimized] = useState(true)
  const [mode, setMode] = useState('work')
  const [seconds, setSeconds] = useState(WORK_MINUTES * 60)
  const [running, setRunning] = useState(false)
  const [cycle, setCycle] = useState(0)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showTaskPicker, setShowTaskPicker] = useState(false)
  const [showComplete, setShowComplete] = useState(false)
  const intervalRef = useRef(null)
  const startTimeRef = useRef(null)

  const activeTasks = tasks.filter(t => t.columnName !== 'done')

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const notify = useCallback((title, body) => {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '🍅' })
    }
  }, [])

  const saveRecord = useCallback(async () => {
    const now = new Date()
    const duration = mode === 'work' ? WORK_MINUTES : BREAK_MINUTES
    try {
      await savePomodoroRecord({
        taskId: selectedTask?.id || null,
        taskTitle: selectedTask?.title || null,
        startTime: startTimeRef.current?.toISOString() || now.toISOString(),
        duration,
        recordDate: now.toISOString().split('T')[0]
      })
    } catch { /* ignore save errors */ }
  }, [mode, selectedTask])

  const handleTimerEnd = useCallback(async () => {
    setRunning(false)
    clearInterval(intervalRef.current)

    if (mode === 'work') {
      await saveRecord()
      notify('ポモドーロ完了！', `${WORK_MINUTES}分の集中タイム終了。休憩しましょう！`)
      setCycle(c => c + 1)
      if (selectedTask) {
        setShowComplete(true)
      }
      setMode('break')
      setSeconds(BREAK_MINUTES * 60)
    } else {
      notify('休憩終了！', '次の集中タイムを始めましょう！')
      setMode('work')
      setSeconds(WORK_MINUTES * 60)
    }
  }, [mode, saveRecord, notify, selectedTask])

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          handleTimerEnd()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, handleTimerEnd])

  const start = () => {
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
    startTimeRef.current = new Date()
    setRunning(true)
  }

  const pause = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
  }

  const reset = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    setMode('work')
    setSeconds(WORK_MINUTES * 60)
    setShowComplete(false)
  }

  const handleSelectTask = (task) => {
    setSelectedTask(task)
    setShowTaskPicker(false)
  }

  const handleMoveComplete = () => {
    if (selectedTask && onMoveToComplete) {
      onMoveToComplete(selectedTask.id)
    }
    setShowComplete(false)
    setSelectedTask(null)
  }

  if (minimized) {
    return (
      <button className={styles.minimized} onClick={() => setMinimized(false)}>
        🍅 {running ? formatTime(seconds) : 'タイマー'}
      </button>
    )
  }

  return (
    <div className={styles.timer}>
      <div className={styles.header}>
        <span className={styles.modeLabel}>
          {mode === 'work' ? '🍅 集中タイム' : '☕ 休憩'}
        </span>
        <button className={styles.minimizeBtn} onClick={() => setMinimized(true)}>−</button>
      </div>

      <div className={styles.display}>{formatTime(seconds)}</div>

      {selectedTask && (
        <div className={styles.taskLabel}>📌 {selectedTask.title}</div>
      )}

      <div className={styles.controls}>
        {!running ? (
          <button className={styles.startBtn} onClick={start}>▶ 開始</button>
        ) : (
          <button className={styles.pauseBtn} onClick={pause}>⏸ 一時停止</button>
        )}
        <button className={styles.resetBtn} onClick={reset}>↻ リセット</button>
      </div>

      {!running && mode === 'work' && (
        <div className={styles.taskPicker}>
          <button className={styles.pickBtn} onClick={() => setShowTaskPicker(!showTaskPicker)}>
            {selectedTask ? '🔄 タスク変更' : '📋 タスクを選択'}
          </button>
          {showTaskPicker && (
            <div className={styles.taskList}>
              <button className={styles.taskOption} onClick={() => handleSelectTask(null)}>
                なし（タスク未選択）
              </button>
              {activeTasks.map(t => (
                <button key={t.id} className={styles.taskOption} onClick={() => handleSelectTask(t)}>
                  {t.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {showComplete && (
        <div className={styles.completePrompt}>
          <p>「{selectedTask?.title}」を完了に移動しますか？</p>
          <div className={styles.completeActions}>
            <button className={styles.yesBtn} onClick={handleMoveComplete}>はい</button>
            <button className={styles.noBtn} onClick={() => setShowComplete(false)}>いいえ</button>
          </div>
        </div>
      )}

      <div className={styles.cycleCount}>
        🍅 × {cycle} セッション
      </div>
    </div>
  )
}
