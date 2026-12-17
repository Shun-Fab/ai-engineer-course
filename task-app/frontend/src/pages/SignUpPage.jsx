import { useState } from 'react'
import { signup, setToken, setUsername } from '../api/auth'
import styles from './AuthPage.module.css'

export default function SignUpPage({ onLogin, onSwitchToLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsernameInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await signup({ email, password, username })
      setToken(data.token)
      setUsername(data.username)
      onLogin(data.username)
    } catch (err) {
      setError(err.response?.data?.error || '登録に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h2 className={styles.heading}>新規登録</h2>

        {error && <p className={styles.error}>{error}</p>}

        <label className={styles.label}>ユーザー名</label>
        <input
          className={styles.input}
          type="text"
          value={username}
          onChange={(e) => setUsernameInput(e.target.value)}
          placeholder="表示名"
          maxLength={50}
          required
        />

        <label className={styles.label}>メールアドレス</label>
        <input
          className={styles.input}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@mail.com"
          required
        />

        <label className={styles.label}>パスワード</label>
        <input
          className={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8文字以上"
          minLength={8}
          required
        />

        <button className={styles.btnPrimary} type="submit" disabled={loading}>
          {loading ? '登録中...' : '登録する'}
        </button>

        <p className={styles.switchText}>
          既にアカウントがある方は
          <button type="button" className={styles.linkBtn} onClick={onSwitchToLogin}>
            ログイン
          </button>
        </p>
      </form>
    </div>
  )
}
