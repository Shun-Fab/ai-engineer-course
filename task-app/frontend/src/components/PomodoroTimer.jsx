import { useState, useEffect, useRef, useCallback } from 'react'
import { savePomodoroRecord } from '../api/pomodoro'
import styles from './PomodoroTimer.module.css'

export default function PomodoroTimer({ tasks, onMoveToComplete, onRecordSaved }) {
  const [minimized, setMinimized] = useState(true)
  const [timerMode, setTimerMode] = useState('countdown')
  const [inputMin, setInputMin] = useState(25)
  const [inputSec, setInputSec] = useState(0)
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [clearCount, setClearCount] = useState(0)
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
      onRecordSaved?.()
    } catch (e) { console.error('Failed to save pomodoro record:', e) }
  }, [selectedTask, onRecordSaved])

  const handleCountdownEnd = useCallback(async () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    const totalSec = inputMin * 60 + inputSec
    await saveRecord(totalSec)
    notify('クリア！', `${inputMin}分${inputSec > 0 ? inputSec + '秒' : ''}の集中タイム完了！`)
    setClearCount(c => c + 1)
    setCleared(true)
    if (selectedTask) {
      setShowComplete(true)
    }
  }, [inputMin, inputSec, saveRecord, notify, selectedTask])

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
    setCleared(false)
    setStopped(false)
    if (timerMode === 'countdown') {
      setSeconds(inputMin * 60 + inputSec)
    }
    setRunning(true)
  }

  const pause = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
  }

  const stopStopwatch = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    setStopped(true)
  }

  const recordStopwatch = async () => {
    if (seconds > 0) {
      await saveRecord(seconds)
      notify('記録しました！', `${formatTime(seconds)}の集中お疲れ様！`)
      setClearCount(c => c + 1)
      setCleared(true)
      if (selectedTask) {
        setShowComplete(true)
      }
    }
    setStopped(false)
    setSeconds(0)
  }

  const reset = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
    setSeconds(timerMode === 'countdown' ? inputMin * 60 + inputSec : 0)
    setCleared(false)
    setStopped(false)
    setShowComplete(false)
  }

  const restart = () => {
    clearInterval(intervalRef.current)
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
    startTimeRef.current = new Date()
    setCleared(false)
    setStopped(false)
    setShowComplete(false)
    if (timerMode === 'countdown') {
      setSeconds(inputMin * 60 + inputSec)
    } else {
      setSeconds(0)
    }
    setRunning(true)
  }

  const switchMode = (mode) => {
    if (running) return
    setTimerMode(mode)
    setCleared(false)
    setStopped(false)
    setSeconds(mode === 'countdown' ? inputMin * 60 + inputSec : 0)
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
          {timerMode === 'countdown' ? '⏳ カウントダウン' : '⏱ ストップウォッチ'}
        </span>
        <button className={styles.minimizeBtn} onClick={() => setMinimized(true)}>−</button>
      </div>

      <div className={styles.modeTabs}>
        <button
          className={`${styles.modeTab} ${timerMode === 'countdown' ? styles.modeTabActive : ''}`}
          onClick={() => switchMode('countdown')}
          disabled={running}
        >⏳ カウント</button>
        <button
          className={`${styles.modeTab} ${timerMode === 'stopwatch' ? styles.modeTabActive : ''}`}
          onClick={() => switchMode('stopwatch')}
          disabled={running}
        >⏱ ストップ</button>
      </div>

      {timerMode === 'countdown' && !running && !cleared && (
        <div className={styles.timeInput}>
          <div className={styles.inputGroup}>
            <input
              type="number"
              className={styles.numInput}
              value={inputMin}
              onChange={(e) => {
                const v = Math.max(0, Math.min(99, Number(e.target.value)))
                setInputMin(v)
                setSeconds(v * 60 + inputSec)
              }}
              min={0} max={99}
            />
            <span className={styles.inputUnit}>分</span>
          </div>
          <div className={styles.inputGroup}>
            <input
              type="number"
              className={styles.numInput}
              value={inputSec}
              onChange={(e) => {
                const v = Math.max(0, Math.min(59, Number(e.target.value)))
                setInputSec(v)
                setSeconds(inputMin * 60 + v)
              }}
              min={0} max={59}
            />
            <span className={styles.inputUnit}>秒</span>
          </div>
        </div>
      )}

      {cleared ? (
        <div className={styles.clearDisplay}>
          <div className={styles.clearEmoji}>{timerMode === 'countdown' ? '🎉' : '☕'}</div>
          <div className={styles.clearText}>{timerMode === 'countdown' ? 'クリア！' : 'お疲れ様！'}</div>
        </div>
      ) : (
        <div className={styles.display}>{formatTime(seconds)}</div>
      )}

      {selectedTask && (
        <div className={styles.taskLabel}>📌 {selectedTask.title}</div>
      )}

      <div className={styles.controls}>
        {cleared ? (
          <>
            <button className={styles.startBtn} onClick={restart}>▶ 続ける</button>
            <button className={styles.resetBtn} onClick={() => { reset(); setMinimized(true) }}>✕ やめる</button>
          </>
        ) : stopped ? (
          <>
            <button className={styles.resetBtn} onClick={reset}>↻ リセット</button>
            <button className={styles.startBtn} onClick={() => { setStopped(false); setRunning(true) }}>▶ 再開</button>
            <button className={styles.recordBtn} onClick={recordStopwatch}>💾 記録</button>
          </>
        ) : !running ? (
          <button className={styles.startBtn} onClick={start}>▶ 開始</button>
        ) : timerMode === 'stopwatch' ? (
          <button className={styles.stopBtn} onClick={stopStopwatch}>⏹ 停止</button>
        ) : (
          <button className={styles.pauseBtn} onClick={pause}>⏸ 一時停止</button>
        )}
        {!cleared && !stopped && (
          <button className={styles.resetBtn} onClick={reset}>↻ リセット</button>
        )}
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

      <div className={styles.clearCount}>
        🔥 {clearCount} クリア
      </div>
    </div>
  )
}
