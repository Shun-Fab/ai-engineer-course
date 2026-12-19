import { useMemo } from 'react'
import styles from './Celebration.module.css'

const LEVELS = [
  { min: 0, badge: '🌱', name: 'ビギナー' },
  { min: 5, badge: '🌿', name: 'レギュラー' },
  { min: 10, badge: '🌳', name: 'ベテラン' },
  { min: 20, badge: '⭐', name: 'エキスパート' },
  { min: 50, badge: '👑', name: 'マスター' },
]

const MILESTONES = [5, 10, 20, 50, 100, 200]

export function getLevel(count) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (count >= LEVELS[i].min) {
      const current = LEVELS[i]
      const next = LEVELS[i + 1]
      const progress = next
        ? (count - current.min) / (next.min - current.min)
        : 1
      return { ...current, progress: Math.min(progress, 1), nextMin: next?.min || null, nextName: next?.name || null }
    }
  }
  return { ...LEVELS[0], progress: 0, nextMin: LEVELS[1].min, nextName: LEVELS[1].name }
}

export default function Celebration({ show, monthlyCount }) {
  const level = getLevel(monthlyCount)
  const isMilestone = MILESTONES.includes(monthlyCount)
  const intensity = isMilestone ? 'big' : 'normal'

  const confetti = useMemo(() => {
    const count = intensity === 'big' ? 40 : 16
    const colors = ['#e74c3c', '#f39c12', '#2ecc71', '#3498db', '#9b59b6', '#1abc9c', '#e91e63', '#ff9800']
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      size: 6 + Math.random() * 6,
      rotation: Math.random() * 360,
    }))
  }, [intensity])

  return (
    <div className={`${styles.celebration} ${show ? styles.show : ''}`} aria-hidden="true">
      {show && confetti.map(c => (
        <div
          key={c.id}
          className={styles.confettiPiece}
          style={{
            left: `${c.left}%`,
            animationDelay: `${c.delay}s`,
            width: `${c.size}px`,
            height: `${c.size * 1.4}px`,
            background: c.color,
            transform: `rotate(${c.rotation}deg)`,
          }}
        />
      ))}

      <div className={styles.content}>
        {isMilestone ? (
          <>
            <div className={styles.levelUp}>レベルアップ！</div>
            <div className={styles.bigBadge}>{level.badge}</div>
            <p className={styles.message}>{level.name}に到達！</p>
            <p className={styles.count}>今月 {monthlyCount} タスク完了</p>
          </>
        ) : (
          <>
            <span className={styles.emoji}>🎉</span>
            <p className={styles.message}>タスク完了！</p>
          </>
        )}
      </div>
    </div>
  )
}
