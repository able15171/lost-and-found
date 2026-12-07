import { useState } from 'react'
import { api } from '../api'

export default function ResetPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) return setError('The two passwords do not match.')
    try {
      await api.updatePassword(password)
      onDone()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="auth">
      <section className="auth-panel">
        <div className="auth-card">
          <h2>Set a new password</h2>
          {error && <div className="error" role="alert">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="np">New password</label>
              <input id="np" type="password" minLength={6} value={password}
                onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="cp">Confirm password</label>
              <input id="cp" type="password" minLength={6} value={confirm}
                onChange={(e) => setConfirm(e.target.value)} required />
            </div>
            <button className="btn wide" type="submit">Save password</button>
          </form>
        </div>
      </section>
    </div>
  )
}