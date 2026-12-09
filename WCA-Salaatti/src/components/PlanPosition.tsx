import { useState } from 'react'
import type { ProductData } from '../types/ProductData'
import './selection-components.css'

type PlanPositionProps = {
  positionNumber: number
  selectedProduct: ProductData | null
  onChoose: (positionNumber: number) => void
  onRemove: (positionNumber: number) => void
}

function PlanPosition({
  positionNumber,
  selectedProduct,
  onChoose,
  onRemove,
}: PlanPositionProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)

  const imageUrl = selectedProduct?.imageUrl

  const showImage = Boolean(
    imageUrl && imageUrl !== failedImageUrl
  )

  return (
    <section
      className="plan-position"
      aria-label={`Position ${positionNumber}`}
      // Full name on hover, useful when a long name is cut to 2 lines
      title={selectedProduct?.productName}
    >
      <span className="plan-position-number">
        {positionNumber}
      </span>

      {selectedProduct ? (
        <>
          <div className="plan-position-image-wrapper">
            {showImage ? (
              <img
                className="plan-position-image"
                src={imageUrl}
                alt={selectedProduct.productName}
                onError={() =>
                  setFailedImageUrl(imageUrl ?? null)
                }
              />
            ) : (
              <div
                className="plan-position-image-fallback"
                aria-label="Image unavailable"
              >
                {selectedProduct.productName.charAt(0)}
              </div>
            )}
          </div>

          {/* Product name, always visible */}
          <span className="plan-position-name">
            {selectedProduct.productName}
          </span>

          <div className="plan-position-actions">
            <button
              type="button"
              title="Change product"
              onClick={() => onChoose(positionNumber)}
            >
              ✎
            </button>

            <button
              type="button"
              title="Remove product"
              onClick={() => onRemove(positionNumber)}
            >
              ×
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          className="plan-position-add"
          title="Add product"
          onClick={() => onChoose(positionNumber)}
        >
          +
        </button>
      )}
    </section>
  )
}

export default PlanPosition