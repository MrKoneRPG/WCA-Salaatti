import { calculateCostEstimate, formatNumber, type PositionPrice } from './costAccounting.ts'

// Acceptance example: 4, 4 and 10 €/kg plus one empty position
const plan: PositionPrice[] = [
  { purchasePrice: 4 },
  { purchasePrice: 4 },
  null,
  { purchasePrice: 10 },
]

type Row = { case: string; expected: string; actual: string; result: string }
const rows: Row[] = []

function record(name: string, expected: string, actual: string) {
  rows.push({ case: name, expected, actual, result: expected === actual ? 'PASS' : 'FAIL' })
}

function describe(sellingPrice: unknown) {
  const estimate = calculateCostEstimate(plan, sellingPrice)
  if (estimate.status !== 'ok') return { avg: estimate.status, perKg: '-', percent: '-' }
  return {
    avg: formatNumber(estimate.averagePurchasePrice, 2),
    perKg: estimate.margin ? formatNumber(estimate.margin.perKg, 2) : 'none',
    percent: estimate.margin ? formatNumber(estimate.margin.percent, 1) : 'none',
  }
}

function averageOnly(positions: PositionPrice[]) {
  const e = calculateCostEstimate(positions, 10)
  return e.status === 'ok' ? formatNumber(e.averagePurchasePrice, 2) : e.status
}

const at10 = describe(10)
record('Average purchase price (€/kg)', '6.00', at10.avg)
record('Selling 10 €/kg: margin €/kg', '4.00', at10.perKg)
record('Selling 10 €/kg: margin %', '40.0', at10.percent)

const at5 = describe(5)
record('Selling 5 €/kg: margin €/kg', '-1.00', at5.perKg)
record('Selling 5 €/kg: margin %', '-20.0', at5.percent)

record('Empty plan gives no estimate', 'empty',
  calculateCostEstimate([null, null], 10).status)
record('Missing purchase price gives no estimate', 'invalidPurchasePrice',
  calculateCostEstimate([{ purchasePrice: 4 }, { purchasePrice: null }], 10).status)
record('Purchase price 0 is valid', '2.00',
  averageOnly([{ purchasePrice: 0 }, { purchasePrice: 4 }]))
const noSell = describe(undefined)
record('Missing selling price keeps average', '6.00', noSell.avg)
record('Missing selling price hides margins', 'none/none', `${noSell.perKg}/${noSell.percent}`)

console.table(rows)
if (rows.some((r) => r.result === 'FAIL')) throw new Error('Acceptance check failed')