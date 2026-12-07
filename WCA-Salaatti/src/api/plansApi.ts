import type { Cart } from '../types/Cart'
import type { plan } from '../types/plan'
import type { ProductData } from '../types/ProductData'
import type { Category } from '../types/Category'

const API_URL = 'http://localhost:3001/api'

// GET /api/plans returns id, name and cartId for each plan
export type PlanSummary = { id: number; name: string; cartId: string }

// GET /api/plans/:id returns positions filled out to the cart's capacity
export type SavedPlan = plan & { id: number }

async function requestJson<T>(
  url: string,
  options: RequestInit,
  fallbackMessage: string,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, options)
  } catch {
    throw new Error(fallbackMessage)
  }

  if (!response.ok) {
    throw new Error(fallbackMessage)
  }

  try {
    return await response.json() as T
  } catch {
    throw new Error(fallbackMessage)
  }
}

export async function fetchProducts(): Promise<ProductData[]> {
  return requestJson<ProductData[]>(
    `${API_URL}/products`,
    {},
    'Could not load products. Please try again.',
  )
}

export async function fetchCategories(): Promise<Category[]> {
  return requestJson<Category[]>(
    `${API_URL}/categories`,
    {},
    'Could not load categories. Please try again.',
  )
}

export async function fetchCarts(): Promise<Cart[]> {
  const rows = await requestJson<Cart[]>(
    `${API_URL}/carts`,
    {},
    'Could not load cart sizes. Please try again.',
  )
  return rows.map((cart) => ({ ...cart, id: String(cart.id), capacity: Number(cart.capacity) }))
}

export async function fetchPlans(): Promise<PlanSummary[]> {
  const rows = await requestJson<PlanSummary[]>(
    `${API_URL}/plans`,
    {},
    'Could not load saved plans. Check that the backend is running.',
  )
  return rows.map((row) => ({ ...row, cartId: String(row.cartId) }))
}

export async function fetchPlan(id: number): Promise<SavedPlan> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/plans/${id}`)
  } catch {
    throw new Error('Could not open the plan. Please try again.')
  }
  if (response.status === 404) throw new Error('This plan no longer exists.')
  if (!response.ok) throw new Error('Could not open the plan. Please try again.')

  let saved: SavedPlan
  try {
    saved = await response.json() as SavedPlan
  } catch {
    throw new Error('Could not open the plan. Please try again.')
  }
  return { ...saved, cartId: String(saved.cartId) }
}

// No id = new plan (POST), otherwise update it (PUT). Returns the plan's id.
export async function savePlan(newPlan: plan, id: number | null): Promise<number> {
  let response: Response
  try {
    response = await fetch(id === null ? `${API_URL}/plans` : `${API_URL}/plans/${id}`, {
      method: id === null ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPlan),
    })
  } catch {
    throw new Error('Could not save the plan. Check your connection and try again.')
  }

  if (response.status === 400) {
    throw new Error('Please check the plan name and cart details, then try again.')
  }
  if (response.status === 404) {
    throw new Error('This plan no longer exists. Choose New to save it as a new plan.')
  }
  if (!response.ok) {
    throw new Error('Could not save the plan. Please try again.')
  }

  let saved: { id: number }
  try {
    saved = await response.json() as { id: number }
  } catch {
    throw new Error('The plan was saved, but the response could not be read. Refresh saved plans.')
  }
  return saved.id
}

export async function deletePlan(id: number): Promise<void> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/plans/${id}`, { method: 'DELETE' })
  } catch {
    throw new Error('Could not delete the plan. Check your connection and try again.')
  }
  if (!response.ok && response.status !== 404) {
    throw new Error('Could not delete the plan. Please try again.')
  }
}