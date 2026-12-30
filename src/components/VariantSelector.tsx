import { asset } from '../lib/asset'
import type { Product, Variant } from '../types'
import styles from './VariantSelector.module.css'

interface Props {
  product: Product
  variants: Variant[]
  active: Variant
  /** False until a colour was picked: the design leaves those chips neutral. */
  highlighted: boolean
  onSelect: (variantId: string) => void
}

export function VariantSelector({ product, variants, active, highlighted, onSelect }: Props) {
  return (
    <fieldset className={styles.group}>
      <legend className="visually-hidden">{product.name} color</legend>
      {variants.map((variant) => {
        const checked = variant.id === active.id
        return (
          <label key={variant.id} className={styles.chip} data-active={(checked && highlighted) || undefined}>
            <input
              type="radio"
              className={styles.input}
              name={`${product.id}-color`}
              value={variant.id}
              checked={checked}
              onChange={() => onSelect(variant.id)}
              onClick={() => onSelect(variant.id)}
            />
            <img
              src={asset(variant.swatch)}
              alt=""
              width={variant.swatchSize ?? 22}
              height={variant.swatchSize ?? 22}
            />
            {variant.label}
          </label>
        )
      })}
    </fieldset>
  )
}
