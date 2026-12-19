import { useState } from 'react'
import { login, setToken, setUsername } from '../api/auth'
import styles from './AuthPage.module.css'

function validate(email, password) {
  const errors = {}
  if (!email.trim()) errors.email = 'メールアドレスを入力してください'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '正しいメールアドレスを入力してください'
  if (!password) errors.password = 'パスワードを入力してください'
  return errors
}

export default function LoginPage({ onLogin, onSwitchToSignUp }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const errors = validate(email, password)
    setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate(email, password)
    setFieldErrors(errors)
    setTouched({ email: true, password: true })
    if (Object.keys(errors).length > 0) return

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
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.heading}>ログイン</h2>

        {error && <p className={styles.error}>{error}</p>}

        <label className={styles.label}>メールアドレス</label>
        <input
          className={`${styles.input} ${touched.email && fieldErrors.email ? styles.inputError : ''}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => handleBlur('email')}
          placeholder="example@mail.com"
        />
        {touched.email && fieldErrors.email && (
          <p className={styles.fieldError}>{fieldErrors.email}</p>
        )}

        <label className={styles.label}>パスワード</label>
        <input
          className={`${styles.input} ${touched.password && fieldErrors.password ? styles.inputError : ''}`}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => handleBlur('password')}
          placeholder="パスワードを入力"
        />
        {touched.password && fieldErrors.password && (
          <p className={styles.fieldError}>{fieldErrors.password}</p>
        )}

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
