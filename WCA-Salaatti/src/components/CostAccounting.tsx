import type { ProductData } from '../types/ProductData'
import {
  calculateCostEstimate,
  formatNumber,
  parseSellingPrice,
} from '../utils/costAccounting'

type CostAccountingProps = {
  slots: (ProductData | null)[]
  sellingPriceInput: string
  onSellingPriceChange: (value: string) => void
}

export default function CostAccounting({
  slots,
  sellingPriceInput,
  onSellingPriceChange,
}: CostAccountingProps) {
  const sellingPrice = parseSellingPrice(sellingPriceInput)
  // Empty slots stay null; occupied slots use the product's current purchase price from the DB
  const estimate = calculateCostEstimate(
    slots.map((product) =>
      product === null ? null : { purchasePrice: product.price },
    ),
    sellingPrice,
  )

  return (
    <div className="cost-accounting">
      <label className="cost-field">
        <span>Selling price (€/kg)</span>
        <input
          type="text"
          inputMode="decimal"
          className="cost-input"
          placeholder="e.g. 12.90"
          value={sellingPriceInput}
          onChange={(e) => onSellingPriceChange(e.target.value)}
        />
      </label>

      {estimate.status === 'empty' && (
        <p className="no-results">Add products to the salad bar to see an estimate.</p>
      )}

      {estimate.status === 'invalidPurchasePrice' && (
        <p className="plan-error">
          No estimate: purchase price missing or invalid in position
          {estimate.positionNumbers.length > 1 ? 's' : ''} {estimate.positionNumbers.join(', ')}.
        </p>
      )}

      {estimate.status === 'ok' && (
        <>
          <dl className="cost-results">
            <div>
              <dt>Occupied positions</dt>
              <dd>{estimate.occupiedCount}</dd>
            </div>
            <div>
              <dt>Average purchase price</dt>
              <dd>{formatNumber(estimate.averagePurchasePrice, 2)} €/kg</dd>
            </div>
            {estimate.margin && (
              <>
                <div>
                  <dt>Margin</dt>
                  <dd className={estimate.margin.perKg < 0 ? 'negative' : undefined}>
                    {formatNumber(estimate.margin.perKg, 2)} €/kg
                  </dd>
                </div>
                <div>
                  <dt>Margin %</dt>
                  <dd className={estimate.margin.percent < 0 ? 'negative' : undefined}>
                    {formatNumber(estimate.margin.percent, 1)} %
                  </dd>
                </div>
              </>
            )}
          </dl>

          {!estimate.margin && (
            <p className="no-results">
              {sellingPrice === undefined
                ? 'Enter a selling price to see the margin.'
                : 'Selling price must be a number greater than 0.'}
            </p>
          )}
        </>
      )}
    </div>
  )
}