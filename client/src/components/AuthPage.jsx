import { useState } from 'react'
import { api } from '../api'

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login') // login | signup | forgot
  const [form, setForm] = useState({ admissionNo: '', fullName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function switchMode(next) {
    setMode(next)
    setError('')
    setNotice('')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    try {
      if (mode === 'forgot') {
        await api.requestPasswordReset(form.email)
        setNotice('If that email is registered, a reset link has been sent. Check your inbox and spam folder.')
        return
      }
      const user = mode === 'login' ? await api.login(form) : await api.signup(form)
      onAuth(user)
    } catch (err) {
      setError(err.message)
    }
  }

  const titles = { login: 'Welcome back', signup: 'Create your account', forgot: 'Reset your password' }
  const subs = {
    login: 'Log in with your email and password.',
    signup: 'Use your admission number, full name and a real email.',
    forgot: 'Enter your email and we will send you a reset link.',
  }

  return (
    <div className="auth">
      <section className="auth-hero">
        <h1>Lost something on campus? Someone may have found it.</h1>
        <p>Post a photo, say where you saw it, and let fellow students help you get it back.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>{titles[mode]}</h2>
          <p className="sub">{subs[mode]}</p>
          {error && <div className="error" role="alert">{error}</div>}
          {notice && <div className="sub" role="status">{notice}</div>}

          <form onSubmit={submit}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="adm">Admission number</label>
                <input id="adm" placeholder="CIT/00003/023" value={form.admissionNo}
                  onChange={set('admissionNo')} required />
              </div>
            )}
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" value={form.fullName} onChange={set('fullName')} required />
              </div>
            )}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email}
                onChange={set('email')} required />
            </div>
            {mode !== 'forgot' && (
              <div className="field">
                <label htmlFor="pw">Password</label>
                <input id="pw" type="password" minLength={6} value={form.password}
                  onChange={set('password')} required />
              </div>
            )}
            <button className="btn wide" type="submit">
              {mode === 'login' ? 'Log in' : mode === 'signup' ? 'Sign up' : 'Send reset link'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="switch">
              <button onClick={() => switchMode('forgot')}>Forgot password?</button>
            </div>
          )}
          <div className="switch">
            {mode === 'login' ? 'New here? ' : 'Already registered? '}
            <button onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
