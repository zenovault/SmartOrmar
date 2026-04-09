import { useState } from 'react'
import api from '../../api/client'

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!username.trim() || !password.trim()) return
    setLoading(true)
    setError('')
    try {
      if (mode === 'login') {
        const form = new URLSearchParams()
        form.append('username', username)
        form.append('password', password)
        const { data } = await api.post('/auth/token', form, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
        localStorage.setItem('token', data.access_token)
      } else {
        const { data } = await api.post('/auth/register', { username, password })
        localStorage.setItem('token', data.access_token)
      }
      onLogin()
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map((d) => d.msg).join(', '))
      } else if (typeof detail === 'string') {
        setError(detail)
      } else {
        setError(mode === 'login' ? 'Pogrešni podaci.' : 'Registracija nije uspela.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.logo}>SmartOrmar</h1>
        <p style={s.sub}>Tvoj digitalni ormar</p>

        <div style={s.tabs}>
          <button style={{ ...s.tab, ...(mode === 'login' ? s.tabActive : {}) }} onClick={() => { setMode('login'); setError('') }}>
            Prijava
          </button>
          <button style={{ ...s.tab, ...(mode === 'register' ? s.tabActive : {}) }} onClick={() => { setMode('register'); setError('') }}>
            Registracija
          </button>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          <input
            style={s.input}
            type="text"
            placeholder="Korisničko ime"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
          <input
            style={s.input}
            type="password"
            placeholder="Lozinka"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
          />
          {error && <p style={s.error}>{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Molimo sačekajte...' : mode === 'login' ? 'Prijavi se' : 'Registruj se'}
          </button>
        </form>
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' },
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '40px 32px', width: '100%', maxWidth: '380px' },
  logo: { fontSize: '24px', fontWeight: '700', color: 'var(--color-accent)', textAlign: 'center', marginBottom: '4px' },
  sub: { textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '13px' },
  tabs: { display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: '20px' },
  tab: { flex: 1, background: 'none', color: 'var(--color-text-muted)', padding: '8px', fontSize: '14px', fontWeight: '500', borderBottom: '2px solid transparent', marginBottom: '-1px' },
  tabActive: { color: 'var(--color-accent)', borderBottomColor: 'var(--color-accent)' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  input: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', color: 'var(--color-text)', padding: '10px 14px', fontSize: '14px', outline: 'none', width: '100%' },
  error: { color: 'var(--color-danger)', fontSize: '13px' },
}
