import type { CSSProperties } from 'react'
import { getActiveVariant, lineKey, productQuantity, quantityLimits } from '../lib/bundle'
import { asset } from '../lib/asset'
import { formatPrice } from '../lib/money'
import type { BundleState, Product, Quantities } from '../types'
import styles from './ProductCard.module.css'
import { ProductName } from './ProductName'
import { QuantityStepper } from './QuantityStepper'
import { VariantSelector } from './VariantSelector'

interface Props {
  product: Product
  quantities: Quantities
  activeVariants: BundleState['activeVariants']
  onQuantityChange: (product: Product, variantId: string | undefined, quantity: number) => void
  onVariantChange: (productId: string, variantId: string) => void
}

export function ProductCard({ product, quantities, activeVariants, onQuantityChange, onVariantChange }: Props) {
  const variant = getActiveVariant(product, activeVariants)
  const quantity = quantities[lineKey(product.id, variant?.id)] ?? 0
  const selected = productQuantity(product, quantities) > 0
  const { price, billing, layout } = product
  const { min, max } = quantityLimits(product)

  function changeQuantity(next: number) {
    onQuantityChange(product, variant?.id, next)
    // Adding the default colour counts as picking it.
    if (variant) onVariantChange(product.id, variant.id)
  }

  return (
    <article
      className={styles.card}
      data-selected={selected || undefined}
      data-fill={layout?.fillContent || undefined}
      style={{ '--media-gap': `${layout?.mediaGap ?? 13}px` } as CSSProperties}
    >
      <div className={styles.media}>
        <img
          className={styles.image}
          src={asset(variant?.image ?? product.image)}
          alt=""
          style={{ scale: product.imageScale }}
        />
        {product.badge && <span className={styles.badge}>{product.badge}</span>}
      </div>

      <div className={styles.content}>
        <h3 className={styles.name}>
          <ProductName product={product} />
        </h3>
        <p className={styles.description}>
          {product.description}{' '}
          <a href={product.learnMoreUrl} target="_blank" rel="noreferrer">
            Learn More<span className="visually-hidden"> about {product.name} (opens in a new tab)</span>
          </a>
        </p>

        {product.variants && variant && (
          <VariantSelector
            product={product}
            variants={product.variants}
            active={variant}
            highlighted={product.id in activeVariants}
            onSelect={(variantId) => onVariantChange(product.id, variantId)}
          />
        )}

        <div className={styles.footer}>
          <QuantityStepper
            variant="card"
            label={variant ? `${product.name}, ${variant.label}` : product.name}
            value={quantity}
            min={min}
            max={max}
            onChange={changeQuantity}
          />
          <p className={styles.price}>
            {price.compareAt !== undefined && (
              <s>
                <span className="visually-hidden">Was </span>
                {formatPrice(price.compareAt, billing)}
              </s>
            )}
            <span>
              {price.compareAt !== undefined && <span className="visually-hidden">Now </span>}
              {formatPrice(price.current, billing)}
            </span>
          </p>
        </div>
      </div>
    </article>
  )
}
