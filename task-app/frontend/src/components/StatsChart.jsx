import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import styles from './StatsChart.module.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

function getLast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push({
      date: d,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      key: d.toISOString().split('T')[0]
    })
  }
  return days
}

export default function StatsChart({ tasks, pomodoroRecords }) {
  const days = useMemo(() => getLast7Days(), [])

  const completedByDay = useMemo(() => {
    return days.map(day => {
      return tasks.filter(t => {
        if (!t.completedAt) return false
        const c = new Date(t.completedAt)
        return c.getFullYear() === day.date.getFullYear() &&
          c.getMonth() === day.date.getMonth() &&
          c.getDate() === day.date.getDate()
      }).length
    })
  }, [tasks, days])

  const focusByDay = useMemo(() => {
    return days.map(day => {
      const dayRecords = pomodoroRecords.filter(r => r.recordDate === day.key)
      const totalSec = dayRecords.reduce((sum, r) => sum + r.duration, 0)
      return Math.round(totalSec / 60)
    })
  }, [pomodoroRecords, days])

  const labels = days.map(d => d.label)

  const completedData = {
    labels,
    datasets: [{
      label: '完了タスク数',
      data: completedByDay,
      backgroundColor: 'rgba(97, 189, 79, 0.7)',
      borderRadius: 4,
    }]
  }

  const focusData = {
    labels,
    datasets: [{
      label: '集中時間（分）',
      data: focusByDay,
      backgroundColor: 'rgba(211, 84, 0, 0.7)',
      borderRadius: 4,
    }]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, color: '#97a0af', font: { size: 11 } },
        grid: { color: 'rgba(0,0,0,0.05)' },
      },
      x: {
        ticks: { color: '#97a0af', font: { size: 11 } },
        grid: { display: false },
      }
    }
  }

  const focusOptions = {
    ...options,
    scales: {
      ...options.scales,
      y: { ...options.scales.y, ticks: { ...options.scales.y.ticks, stepSize: undefined } }
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.chartBox}>
        <h3 className={styles.chartTitle}>✅ 完了タスク（直近7日）</h3>
        <div className={styles.chartArea}>
          <Bar data={completedData} options={options} />
        </div>
      </div>
      <div className={styles.chartBox}>
        <h3 className={styles.chartTitle}>🍅 集中時間（直近7日）</h3>
        <div className={styles.chartArea}>
          <Bar data={focusData} options={focusOptions} />
        </div>
      </div>
    </div>
  )
}
