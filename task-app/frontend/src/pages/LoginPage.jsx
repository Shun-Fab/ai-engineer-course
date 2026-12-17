import { useState } from 'react'
import { login, setToken, setUsername } from '../api/auth'
import styles from './AuthPage.module.css'

export default function LoginPage({ onLogin, onSwitchToSignUp }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login({ email, password })
      setToken(data.token)
      setUsername(data.username)
      onLogin(data.username)
    } catch (err) {
      setError(err.response?.data?.error || 'ログインに失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h2 className={styles.heading}>ログイン</h2>

        {error && <p className={styles.error}>{error}</p>}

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
          required
        />

        <button className={styles.btnPrimary} type="submit" disabled={loading}>
          {loading ? 'ログイン中...' : 'ログイン'}
        </button>

        <p className={styles.switchText}>
          アカウントがない方は
          <button type="button" className={styles.linkBtn} onClick={onSwitchToSignUp}>
            新規登録
          </button>
        </p>
      </form>
    </div>
  )
}
