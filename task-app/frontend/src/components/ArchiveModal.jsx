import { useState, useEffect } from 'react'
import styles from './ArchiveModal.module.css'

export default function ArchiveModal({ onClose, onRestore, archivedTasks }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>📦 アーカイブ済みタスク</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {archivedTasks.length === 0 ? (
          <p className={styles.empty}>アーカイブされたタスクはありません</p>
        ) : (
          <ul className={styles.list}>
            {archivedTasks.map(task => (
              <li key={task.id} className={styles.item}>
                <div className={styles.taskInfo}>
                  <span className={styles.taskTitle}>{task.title}</span>
                  {task.completedAt && (
                    <span className={styles.taskDate}>
                      完了: {new Date(task.completedAt).toLocaleDateString('ja-JP')}
                    </span>
                  )}
                </div>
                <button className={styles.restoreBtn} onClick={() => onRestore(task.id)}>
                  ↩ 復元
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
