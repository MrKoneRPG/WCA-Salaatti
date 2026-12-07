import { useEffect, useState } from 'react'
import type { Cart } from '../types/Cart'
import { deletePlan, fetchCarts, fetchPlans, type PlanSummary } from '../api/plansApi'

type Props = {
  onOpen: (id: number) => void
  onDeleted: (id: number) => void
  openError: string
}

type Status = 'loading' | 'error' | 'ready'

export default function SavedPlansPage({ onOpen, onDeleted, openError }: Props) {
  const [plans, setPlans] = useState<PlanSummary[]>([])
  const [carts, setCarts] = useState<Cart[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [busyId, setBusyId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [loadMessage, setLoadMessage] = useState('')

  async function loadPlans() {
    setStatus('loading')
    setLoadMessage('')
    const [plansResult, cartsResult] = await Promise.allSettled([fetchPlans(), fetchCarts()])
    if (plansResult.status === 'fulfilled') {
      setPlans(plansResult.value)
      setCarts(cartsResult.status === 'fulfilled' ? cartsResult.value : [])
      setStatus('ready')
      if (cartsResult.status === 'rejected') {
        setLoadMessage('Saved plans loaded, but cart details could not be loaded.')
      }
    } else {
      setStatus('error')
      setLoadMessage('')
    }
  }

  useEffect(() => {
    let ignore = false
    Promise.allSettled([fetchPlans(), fetchCarts()])
      .then(([plansResult, cartsResult]) => {
        if (ignore) return
        if (plansResult.status === 'fulfilled') {
          setPlans(plansResult.value)
          setCarts(cartsResult.status === 'fulfilled' ? cartsResult.value : [])
          setStatus('ready')
          if (cartsResult.status === 'rejected') {
            setLoadMessage('Saved plans loaded, but cart details could not be loaded.')
          }
        } else {
          setStatus('error')
        }
      })
    return () => {
      ignore = true
    }
  }, [])

  function cartLabel(cartId: string) {
    const cart = carts.find((c) => c.id === cartId)
    return cart ? `${cart.name} (${cart.capacity} positions)` : `unknown cart (${cartId})`
  }

  async function handleDelete(id: number, name: string) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setMessage('')
    setBusyId(id)
    try {
      await deletePlan(id)
      onDeleted(id)
      setPlans((current) => current.filter((plan) => plan.id !== id))
    } catch {
      setMessage('Could not delete the plan. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="saved-page">
      <div className="column-header">
        <h2>Saved examples</h2>
        <button type="button" onClick={loadPlans} disabled={status === 'loading'}>
          Refresh
        </button>
      </div>

      {loadMessage && <p className="plan-error">{loadMessage}</p>}
      {openError && <p className="plan-error">{openError}</p>}
      {message && <p className="plan-error">{message}</p>}

      {status === 'loading' && (
        <p className="loading-state">
          <span className="spinner" /> Loading saved plans…
        </p>
      )}

      {status === 'error' && (
        <div className="plan-error">
          <p>Could not load saved plans. Check that the backend is running.</p>
          <button type="button" onClick={loadPlans}>
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && plans.length === 0 && (
        <p className="no-results">No saved plans yet. Build a salad bar and click Save.</p>
      )}

      {status === 'ready' && plans.length > 0 && (
        <ul className="plan-list">
          {plans.map((plan) => (
            <li key={plan.id} className="plan-card">
              <div className="plan-info">
                <strong>{plan.name}</strong>
                <span>Cart: {cartLabel(plan.cartId)}</span>
              </div>
              <div className="plan-actions">
                <button type="button" onClick={() => onOpen(plan.id)} disabled={busyId !== null}>
                  Open
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(plan.id, plan.name)}
                  disabled={busyId !== null}
                >
                  {busyId === plan.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}