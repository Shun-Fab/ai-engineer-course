import { useState } from 'react'
import { signup, setToken, setUsername } from '../api/auth'
import styles from './AuthPage.module.css'

const passwordRules = [
  { test: (v) => v.length >= 8, label: '8文字以上' },
  { test: (v) => /[A-Za-z]/.test(v), label: '英字を含む' },
  { test: (v) => /[0-9]/.test(v), label: '数字を含む' },
]

function validate(username, email, password) {
  const errors = {}
  if (!username.trim()) errors.username = 'ユーザー名を入力してください'
  else if (username.length > 50) errors.username = 'ユーザー名は50文字以内にしてください'
  if (!email.trim()) errors.email = 'メールアドレスを入力してください'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '正しいメールアドレスを入力してください'
  if (!password) errors.password = 'パスワードを入力してください'
  else if (!passwordRules.every((r) => r.test(password))) errors.password = 'パスワードの要件を満たしてください'
  return errors
}

export default function SignUpPage({ onLogin, onSwitchToLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsernameInput] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const errors = validate(username, email, password)
    setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate(username, email, password)
    setFieldErrors(errors)
    setTouched({ username: true, email: true, password: true })
    if (Object.keys(errors).length > 0) return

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
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.heading}>新規登録</h2>

        {error && <p className={styles.error}>{error}</p>}

        <label className={styles.label}>ユーザー名</label>
        <input
          className={`${styles.input} ${touched.username && fieldErrors.username ? styles.inputError : ''}`}
          type="text"
          value={username}
          onChange={(e) => setUsernameInput(e.target.value)}
          onBlur={() => handleBlur('username')}
          placeholder="表示名"
          maxLength={50}
        />
        {touched.username && fieldErrors.username && (
          <p className={styles.fieldError}>{fieldErrors.username}</p>
        )}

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
          placeholder="英字・数字を含む8文字以上"
        />
        <ul className={styles.passwordHints}>
          {passwordRules.map((rule) => (
            <li key={rule.label} className={rule.test(password) ? styles.hintOk : styles.hintNg}>
              {rule.test(password) ? '✓' : '○'} {rule.label}
            </li>
          ))}
        </ul>
        {touched.password && fieldErrors.password && (
          <p className={styles.fieldError}>{fieldErrors.password}</p>
        )}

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
