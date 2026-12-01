import { useState } from 'react'
import { api } from '../api'

function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} hr ago`
  return `${Math.floor(h / 24)} days ago`
}

export default function ItemCard({ item, user, onResolve, onDelete }) {
  const isOwner = item.userId === user.id
  const isAdmin = user.role === 'admin'
  const claims = item.claims || []
  const [claimed, setClaimed] = useState(claims.some((c) => c.userId === user.id))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function claim() {
    if (busy || claimed) return
    setBusy(true)
    setErr('')
    try {
      await api.claimItem(item.id, user.id)
      setClaimed(true)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  const showClaim = !isAdmin && !isOwner && item.status === 'open'

  return (
    <article className={'card' + (item.status === 'resolved' ? ' done' : '')}>
      <div className="photo">
        {item.imageUrl
          ? <img src={item.imageUrl} alt={item.title} />
          : <div className="noimg">No photo</div>}
        <span className={'badge ' + item.type}>{item.type === 'lost' ? 'Lost' : 'Found'}</span>
      </div>
      <div className="body">
        <h3>{item.title}</h3>
        <span className="meta">{item.location || 'Location not given'} · {timeAgo(item.createdAt)}</span>
        {item.description && <p>{item.description}</p>}
        <span className="meta">Posted by {item.posterName}</span>
        {item.status === 'resolved' && <span className="meta"><b>Returned to owner</b></span>}

        {isAdmin && claims.length > 0 && (
          <span className="meta">
            <b>Claims ({claims.length}):</b>{' '}
            {claims.map((c) => `${c.name} (${c.admissionNo})`).join(', ')}
          </span>
        )}

        {err && <div className="error" role="alert">{err}</div>}

        <div className="actions">
          {showClaim && (
            <button className="btn small" onClick={claim} disabled={busy || claimed}>
              {claimed ? 'Claim sent' : busy ? 'Sending...' : 'Claim'}
            </button>
          )}
          {(isAdmin || isOwner) && item.status === 'open' &&
            <button className="btn ghost small" onClick={onResolve}>Mark returned</button>}
          {(isAdmin || isOwner) &&
            <button className="btn danger small" onClick={onDelete}>
              {isAdmin && !isOwner ? 'Remove (admin)' : 'Delete'}
            </button>}
        </div>
      </div>
    </article>
  )
}
