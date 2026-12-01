import styles from './Celebration.module.css'

export default function Celebration({ show }) {
  return (
    <div className={`${styles.celebration} ${show ? styles.show : ''}`} aria-hidden="true">
      <span>🎉</span>
      <span>✨</span>
      <span>🎊</span>
      <span>⭐</span>
      <span>🎉</span>
      <p>タスク完了！</p>
    </div>
  )
}
