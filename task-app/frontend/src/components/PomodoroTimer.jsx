import { useState, useEffect, useRef, useCallback } from 'react'
import { savePomodoroRecord } from '../api/pomodoro'
import styles from './PomodoroTimer.module.css'

const PRESETS = [15, 20, 25, 30, 45, 60]

export default function PomodoroTimer({ tasks, onMoveToComplete }) {
  const [minimized, setMinimized] = useState(true)
  const [timerMode, setTimerMode] = useState('countdown')
  const [workMinutes, setWorkMinutes] = useState(25)
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [cycle, setCycle] = useState(0)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showTaskPicker, setShowTaskPicker] = useState(false)
  const [showComplete, setShowComplete] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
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
      new Notification(title, { body })
    }
  }, [])

  const saveRecord = useCallback(async (duration) => {
    const now = new Date()
    try {
      await savePomodoroRecord({
        taskId: selectedTask?.id || null,
        taskTitle: selectedTask?.title || null,
        startTime: startTimeRef.current?.toISOString() || now.toISOString(),
        duration,
        recordDate: now.toISOString().split('T')[0]
      })
    } catch { /* ignore */ }
  }, [selectedTask])

  const handleCountdownEnd = useCallback(async () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    await saveRecord(workMinutes)
    notify('ポモドーロ完了！', `${workMinutes}分の集中タイム終了！`)
    setCycle(c => c + 1)
    if (selectedTask) {
      setShowComplete(true)
    }
  }, [workMinutes, saveRecord, notify, selectedTask])

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (timerMode === 'countdown') {
          if (prev <= 1) {
            handleCountdownEnd()
            return 0
          }
          return prev - 1
        } else {
          return prev + 1
        }
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, timerMode, handleCountdownEnd])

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

  const stopStopwatch = async () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    const elapsed = Math.floor(seconds / 60)
    if (elapsed > 0) {
      await saveRecord(elapsed)
      notify('集中タイム終了！', `${elapsed}分の集中お疲れ様でした！`)
      setCycle(c => c + 1)
      if (selectedTask) {
        setShowComplete(true)
      }
    }
  }

  const reset = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    setSeconds(timerMode === 'countdown' ? workMinutes * 60 : 0)
    setShowComplete(false)
  }

  const switchMode = (mode) => {
    if (running) return
    setTimerMode(mode)
    setSeconds(mode === 'countdown' ? workMinutes * 60 : 0)
  }

  const changePreset = (min) => {
    if (running) return
    setWorkMinutes(min)
    if (timerMode === 'countdown') {
      setSeconds(min * 60)
    }
    setShowSettings(false)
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
          {timerMode === 'countdown' ? '🍅 カウントダウン' : '⏱ ストップウォッチ'}
        </span>
        <button className={styles.minimizeBtn} onClick={() => setMinimized(true)}>−</button>
      </div>

      <div className={styles.modeTabs}>
        <button
          className={`${styles.modeTab} ${timerMode === 'countdown' ? styles.modeTabActive : ''}`}
          onClick={() => switchMode('countdown')}
          disabled={running}
        >
          ⏳ カウント
        </button>
        <button
          className={`${styles.modeTab} ${timerMode === 'stopwatch' ? styles.modeTabActive : ''}`}
          onClick={() => switchMode('stopwatch')}
          disabled={running}
        >
          ⏱ ストップ
        </button>
      </div>

      {timerMode === 'countdown' && !running && (
        <div className={styles.presets}>
          {PRESETS.map(min => (
            <button
              key={min}
              className={`${styles.presetBtn} ${workMinutes === min ? styles.presetActive : ''}`}
              onClick={() => changePreset(min)}
            >
              {min}分
            </button>
          ))}
        </div>
      )}

      <div className={styles.display}>{formatTime(seconds)}</div>

      {selectedTask && (
        <div className={styles.taskLabel}>📌 {selectedTask.title}</div>
      )}

      <div className={styles.controls}>
        {!running ? (
          <button className={styles.startBtn} onClick={start}>▶ 開始</button>
        ) : timerMode === 'stopwatch' ? (
          <button className={styles.stopBtn} onClick={stopStopwatch}>⏹ 停止</button>
        ) : (
          <button className={styles.pauseBtn} onClick={pause}>⏸ 一時停止</button>
        )}
        <button className={styles.resetBtn} onClick={reset}>↻ リセット</button>
      </div>

      {!running && (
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
