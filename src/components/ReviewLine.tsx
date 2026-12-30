import { lineImage, quantityLimits, type ReviewLine as Line } from '../lib/bundle'
import { asset } from '../lib/asset'
import { formatPrice } from '../lib/money'
import type { Price, Product } from '../types'
import { ProductName } from './ProductName'
import { QuantityStepper } from './QuantityStepper'
import styles from './ReviewLine.module.css'

export function ReviewPrice({ price, billing }: { price: Price; billing?: Product['billing'] }) {
  return (
    <p className={styles.price}>
      {price.compareAt !== undefined && (
        <s>
          <span className="visually-hidden">Was </span>
          {formatPrice(price.compareAt, billing)}
        </s>
      )}
      <strong>
        {price.compareAt !== undefined && <span className="visually-hidden">Now </span>}
        {formatPrice(price.current, billing)}
      </strong>
    </p>
  )
}

interface Props {
  line: Line
  onQuantityChange: (quantity: number) => void
  /** The line is about to disappear, so keyboard focus needs a new home. */
  onRemoved: () => void
}

export function ReviewLine({ line, onQuantityChange, onRemoved }: Props) {
  const { product, variant, quantity, showVariant, total } = line

  // Plans are a monthly choice rather than a countable item, so no stepper here.
  if (product.billing === 'monthly') {
    return (
      <li className={styles.plan}>
        <img src={asset(product.image)} alt="" />
        <span className={styles.planName}>
          <ProductName product={product} />
        </span>
        <ReviewPrice price={total} billing={product.billing} />
      </li>
    )
  }

  const { min, max } = quantityLimits(product)

  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <img src={asset(lineImage(line))} alt="" style={{ scale: product.imageScale }} />
      </span>
      <span className={styles.name}>
        {product.name}
        {product.nameNote && ` ${product.nameNote}`}
        {showVariant && variant && <span className={styles.variant}>{variant.label}</span>}
      </span>
      <QuantityStepper
        variant="review"
        label={variant ? `${product.name}, ${variant.label}` : product.name}
        value={quantity}
        min={min}
        max={max}
        onChange={(next) => {
          if (next === 0) onRemoved()
          onQuantityChange(next)
        }}
      />
      <ReviewPrice price={total} />
    </li>
  )
}
