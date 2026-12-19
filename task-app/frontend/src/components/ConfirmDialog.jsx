import styles from './ConfirmDialog.module.css'

export default function ConfirmDialog({ message, warning, onConfirm, onCancel }) {
  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.dialog} onClick={e => e.stopPropagation()}>
        <h3 className={styles.title}>確認</h3>
        <p className={styles.message}>{message}</p>
        <p className={styles.warning}>{warning || '削除したデータは元に戻せません'}</p>
        <div className={styles.buttons}>
          <button className={styles.cancelBtn} onClick={onCancel}>キャンセル</button>
          <button className={styles.deleteBtn} onClick={onConfirm}>削除する</button>
        </div>
      </div>
    </div>
  )
}
