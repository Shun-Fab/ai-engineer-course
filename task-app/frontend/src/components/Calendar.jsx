import { useState, useEffect, useCallback } from 'react'
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '../api/schedules'
import { getPomodoroByRange } from '../api/pomodoro'
import ConfirmDialog from './ConfirmDialog'
import styles from './Calendar.module.css'

const COLORS = ['#EC4899', '#F59E0B', '#92400E', '#10B981', '#3B82F6', '#64748B']
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']
const PRIORITY_COLORS = { high: '#e53e3e', medium: '#d69e2e', low: '#38a169' }

function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

function durationMinutes(startStr, endStr) {
  if (!startStr || !endStr) return 60
  return Math.max(30, (new Date(endStr) - new Date(startStr)) / 60000)
}

function getDaysInMonth(year, month) {
  const firstDay = new Date(year, month - 1, 1).getDay()
  const lastDate = new Date(year, month, 0).getDate()
  const prevLastDate = new Date(year, month - 1, 0).getDate()

  const days = []
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({ date: prevLastDate - i, month: month - 1, year: month === 1 ? year - 1 : year, other: true })
  }
  for (let d = 1; d <= lastDate; d++) {
    days.push({ date: d, month, year, other: false })
  }
  const remaining = 7 - (days.length % 7)
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      days.push({ date: d, month: month + 1, year: month === 12 ? year + 1 : year, other: true })
    }
  }
  return days
}

function toLocalISOString(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d}T${h}:${min}`
}

const EMPTY_FORM = { title: '', description: '', startAt: '', endAt: '', allDay: false, color: COLORS[0] }

export default function Calendar({ tasks = [] }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [schedules, setSchedules] = useState([])
  const [pomodoroRecords, setPomodoroRecords] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const load = useCallback(() => {
    getSchedules(year, month).then(setSchedules).catch(e => console.error('Failed to fetch schedules:', e))
    const start = `${year}-${String(month).padStart(2, '0')}-01`
    const lastDay = new Date(year, month, 0).getDate()
    const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
    getPomodoroByRange(start, end).then(setPomodoroRecords).catch(e => console.error('Failed to fetch pomodoro records:', e))
  }, [year, month])

  useEffect(() => { load() }, [load])

  const prevMonth = () => {
    if (month === 1) { setYear(year - 1); setMonth(12) }
    else setMonth(month - 1)
  }
  const nextMonth = () => {
    if (month === 12) { setYear(year + 1); setMonth(1) }
    else setMonth(month + 1)
  }

  const openNew = (day) => {
    const d = new Date(day.year, day.month - 1, day.date, 9, 0)
    const e = new Date(day.year, day.month - 1, day.date, 10, 0)
    setForm({ ...EMPTY_FORM, startAt: toLocalISOString(d), endAt: toLocalISOString(e) })
    setModal('new')
    setFormError('')
  }

  const openEdit = (schedule, e) => {
    e.stopPropagation()
    setForm({
      title: schedule.title,
      description: schedule.description || '',
      startAt: schedule.startAt ? schedule.startAt.slice(0, 16) : '',
      endAt: schedule.endAt ? schedule.endAt.slice(0, 16) : '',
      allDay: schedule.allDay,
      color: schedule.color || COLORS[0],
      id: schedule.id,
    })
    setModal('edit')
    setFormError('')
  }

  const handleSave = async () => {
    if (!form.title.trim()) { setFormError('タイトルを入力してください'); return }
    if (!form.startAt) { setFormError('開始日時を指定してください'); return }
    setFormError('')

    const payload = {
      title: form.title,
      description: form.description || null,
      startAt: form.startAt + ':00',
      endAt: form.endAt ? form.endAt + ':00' : null,
      allDay: form.allDay,
      color: form.color,
    }

    try {
      if (modal === 'edit') {
        await updateSchedule(form.id, payload)
      } else {
        await createSchedule(payload)
      }
      setModal(null)
      load()
    } catch {
      setFormError('保存に失敗しました')
    }
  }

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = () => {
    setShowDeleteConfirm(true)
  }

  const executeDeleteSchedule = async () => {
    setShowDeleteConfirm(false)
    try {
      await deleteSchedule(form.id)
      setModal(null)
      load()
    } catch {
      setFormError('削除に失敗しました')
    }
  }

  const days = getDaysInMonth(year, month)
  const todayStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`

  const getEventsForDay = (day) =>
    schedules.filter((s) => {
      const d = new Date(s.startAt)
      return d.getFullYear() === day.year && d.getMonth() + 1 === day.month && d.getDate() === day.date
    })

  const getPomodoroForDay = (day) => {
    const dateStr = `${day.year}-${String(day.month).padStart(2, '0')}-${String(day.date).padStart(2, '0')}`
    const records = pomodoroRecords.filter(r => r.recordDate === dateStr)
    if (records.length === 0) return null
    const totalSec = records.reduce((sum, r) => sum + r.duration, 0)
    const totalMin = Math.floor(totalSec / 60)
    const display = totalMin > 0 ? `${totalMin}分` : `${totalSec}秒`
    return { count: records.length, display }
  }

  const getTasksForDay = (day) => {
    const items = []
    tasks.forEach((t) => {
      const isDone = !!t.completedAt
      if (t.deadline && !isDone) {
        const d = new Date(t.deadline)
        if (d.getFullYear() === day.year && d.getMonth() + 1 === day.month && d.getDate() === day.date) {
          items.push({ ...t, displayType: 'deadline' })
        }
      }
      if (t.completedAt) {
        const c = new Date(t.completedAt)
        if (c.getFullYear() === day.year && c.getMonth() + 1 === day.month && c.getDate() === day.date) {
          let completionStatus = 'noDeadline'
          if (t.deadline) {
            const dl = new Date(t.deadline)
            const compDay = new Date(c.getFullYear(), c.getMonth(), c.getDate())
            const dlDay = new Date(dl.getFullYear(), dl.getMonth(), dl.getDate())
            if (compDay < dlDay) completionStatus = 'early'
            else if (compDay.getTime() === dlDay.getTime()) completionStatus = 'onTime'
            else completionStatus = 'late'
          }
          items.push({ ...t, displayType: 'completed', completionStatus })
        }
      }
    })
    return items
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <button className={styles.navBtn} onClick={prevMonth}>◀</button>
        <span className={styles.monthLabel}>{year}年 {month}月</span>
        <button className={styles.navBtn} onClick={nextMonth}>▶</button>
      </div>

      <div className={styles.grid}>
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={`${styles.dayHeader} ${i === 0 ? styles.dayHeaderSun : ''} ${i === 6 ? styles.dayHeaderSat : ''}`}>
            {w}
          </div>
        ))}
        {days.map((day, i) => {
          const dayOfWeek = i % 7
          const isToday = `${day.year}-${day.month}-${day.date}` === todayStr && !day.other
          const events = getEventsForDay(day)
          const dayTasks = getTasksForDay(day)
          const pomodoro = getPomodoroForDay(day)
          return (
            <div
              key={i}
              className={`${styles.cell} ${day.other ? styles.otherMonth : ''} ${isToday ? styles.today : ''}`}
              onClick={() => openNew(day)}
            >
              <div className={`${styles.dateNum} ${dayOfWeek === 0 ? styles.dateSun : ''} ${dayOfWeek === 6 ? styles.dateSat : ''}`}>
                {day.date}
              </div>
              {events.map((ev) => {
                const mins = durationMinutes(ev.startAt, ev.endAt)
                const barHeight = Math.min(Math.max(Math.round(mins / 30) * 2, 2), 12)
                const time = ev.allDay ? '' : formatTime(ev.startAt)
                return (
                  <div
                    key={`s-${ev.id}`}
                    className={styles.event}
                    style={{ background: ev.color || '#667eea', padding: `${barHeight}px 4px` }}
                    onClick={(e) => openEdit(ev, e)}
                  >
                    {time && <span className={styles.eventTime}>{time}</span>} {ev.title}
                  </div>
                )
              })}
              {dayTasks.map((t, idx) => {
                const isCompleted = t.displayType === 'completed'
                const isDeadline = t.displayType === 'deadline'
                const pColor = PRIORITY_COLORS[t.priority] || '#667eea'
                const completionColors = { early: '#38a169', onTime: '#dd6b20', late: '#e53e3e', noDeadline: '#38a169' }
                const cColor = isCompleted ? completionColors[t.completionStatus] || '#38a169' : pColor
                return (
                  <div
                    key={`t-${t.id}-${idx}`}
                    className={styles.taskEvent}
                    style={{ borderLeftColor: cColor }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isDeadline && <span className={styles.taskLabel} style={{ background: pColor }}>期限</span>}
                    {isCompleted && <span className={styles.taskLabel} style={{ background: cColor }}>完了</span>}
                    {t.title}
                  </div>
                )
              })}
              {pomodoro && (
                <div className={styles.pomodoroSummary} onClick={(e) => e.stopPropagation()}>
                  🍅×{pomodoro.count} {pomodoro.display}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className={styles.legend}>
        <span className={styles.legendTitle}>タスク完了の色分け：</span>
        <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#38a169' }} />前倒し</span>
        <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#dd6b20' }} />期限通り</span>
        <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#e53e3e' }} />期限超過</span>
        <span className={styles.legendNote}>※ 完了したタスクの期限表示は非表示になります</span>
      </div>

      <button className={styles.addBtn} onClick={() => {
        const d = new Date(year, month - 1, now.getDate(), 9, 0)
        const e = new Date(year, month - 1, now.getDate(), 10, 0)
        setForm({ ...EMPTY_FORM, startAt: toLocalISOString(d), endAt: toLocalISOString(e) })
        setModal('new')
        setFormError('')
      }}>+</button>

      {modal && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalTitle}>{modal === 'edit' ? '予定を編集' : '予定を追加'}</div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>タイトル</label>
              <input className={styles.formInput} value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="会議、ランチなど" />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>説明</label>
              <textarea className={styles.formTextarea} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="メモ（任意）" />
            </div>

            <div className={styles.checkRow}>
              <input type="checkbox" id="allDay" checked={form.allDay}
                onChange={(e) => setForm({ ...form, allDay: e.target.checked })} />
              <label htmlFor="allDay" style={{ fontSize: '0.85rem' }}>終日</label>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>開始</label>
              <input className={styles.formInput} type={form.allDay ? 'date' : 'datetime-local'}
                value={form.allDay ? form.startAt.slice(0, 10) : form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })} />
            </div>

            {!form.allDay && (
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>終了</label>
                <input className={styles.formInput} type="datetime-local" value={form.endAt}
                  onChange={(e) => setForm({ ...form, endAt: e.target.value })} />
              </div>
            )}

            <label className={styles.formLabel}>色</label>
            <div className={styles.colorRow}>
              {COLORS.map((c) => (
                <div key={c} className={`${styles.colorDot} ${form.color === c ? styles.colorDotSelected : ''}`}
                  style={{ background: c }} onClick={() => setForm({ ...form, color: c })} />
              ))}
            </div>

            {formError && <p className={styles.formError}>{formError}</p>}

            <div className={styles.modalActions}>
              {modal === 'edit' && (
                <button className={styles.btnDelete} onClick={handleDelete}>削除</button>
              )}
              <button className={styles.btnCancel} onClick={() => setModal(null)}>キャンセル</button>
              <button className={styles.btnSave} onClick={handleSave}>保存</button>
            </div>
          </div>
        </div>
      )}
      {showDeleteConfirm && (
        <ConfirmDialog
          message="この予定を削除しますか？"
          onConfirm={executeDeleteSchedule}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  )
}
