// null = empty position, otherwise the purchase price (€/kg) of the product in it
export type PositionPrice = null | { purchasePrice: unknown }

export type Margin = {
  perKg: number
  percent: number
}

export type CostEstimate =
  | { status: 'empty' }
  | { status: 'invalidPurchasePrice'; positionNumbers: number[] }
  | {
      status: 'ok'
      occupiedCount: number
      averagePurchasePrice: number
      margin: Margin | null // null = selling price missing or invalid
    }

// Zero is a valid purchase price
export function isValidPurchasePrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

// Must be > 0, because the margin % divides by the selling price
export function isValidSellingPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

// products.price is per package and packageSize is in kg, so €/kg = price / packageSize.
// Returns null when either value is missing or invalid, which blocks the estimate.
export function purchasePricePerKg(product: { price: unknown; packageSize: unknown }): number | null {
  const { price, packageSize } = product
  if (!isValidPurchasePrice(price)) return null
  if (typeof packageSize !== 'number' || !Number.isFinite(packageSize) || packageSize <= 0) return null
  return price / packageSize
}

// Accepts both "10.5" and "10,5". Empty input = no selling price.
export function parseSellingPrice(input: string): number | undefined {
  const trimmed = input.trim().replace(',', '.')
  if (trimmed === '') return undefined
  return Number(trimmed)
}

export function calculateCostEstimate(
  positions: PositionPrice[],
  sellingPrice: unknown,
): CostEstimate {
  let sum = 0
  let occupiedCount = 0
  const invalidPositions: number[] = []

  positions.forEach((position, index) => {
    if (position === null) return // empty positions are excluded from the average
    occupiedCount++
    if (isValidPurchasePrice(position.purchasePrice)) {
      sum += position.purchasePrice // a repeated product counts once per position
    } else {
      invalidPositions.push(index + 1)
    }
  })

  if (occupiedCount === 0) return { status: 'empty' }
  if (invalidPositions.length > 0) {
    return { status: 'invalidPurchasePrice', positionNumbers: invalidPositions }
  }

  const averagePurchasePrice = sum / occupiedCount

  if (!isValidSellingPrice(sellingPrice)) {
    return { status: 'ok', occupiedCount, averagePurchasePrice, margin: null }
  }

  const perKg = sellingPrice - averagePurchasePrice
  return {
    status: 'ok',
    occupiedCount,
    averagePurchasePrice,
    margin: { perKg, percent: (perKg / sellingPrice) * 100 },
  }
}

// Rounding happens only for display; calculations keep full precision
export function formatNumber(value: number, decimals: number): string {
  const text = value.toFixed(decimals)
  return Number(text) === 0 ? (0).toFixed(decimals) : text
}