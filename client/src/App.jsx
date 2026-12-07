import { useEffect, useState } from 'react'
import { api } from './api'
import { supabase } from './supabase'
import AuthPage from './components/AuthPage'
import Board from './components/Board'
import ResetPassword from './components/ResetPassword'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recovering, setRecovering] = useState(
    () => window.location.hash.includes('type=recovery')
  )

  useEffect(() => {
    api.currentUser().then((u) => { setUser(u); setLoading(false) })
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>

  if (recovering)
    return (
      <ResetPassword
        onDone={async () => {
          window.history.replaceState(null, '', window.location.pathname)
          setUser(await api.currentUser())
          setRecovering(false)
        }}
      />
    )

  if (!user) return <AuthPage onAuth={setUser} />
  return (
    <Board
      user={user}
      onLogout={async () => { await api.logout(); setUser(null) }}
    />
  )
}