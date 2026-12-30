import { MinusIcon, PlusIcon } from './Icons'
import styles from './QuantityStepper.module.css'

interface Props {
  label: string
  value: number
  min: number
  max: number
  variant: 'card' | 'review'
  onChange: (value: number) => void
}

export function QuantityStepper({ label, value, min, max, variant, onChange }: Props) {
  return (
    <div className={`${styles.stepper} ${styles[variant]}`} role="group" aria-label={`Quantity of ${label}`}>
      <button
        type="button"
        className={styles.button}
        // The design mutes the minus from the last unit down, though it can still be removed.
        data-muted={value <= 1 || undefined}
        disabled={value <= min}
        aria-label={`Remove one ${label}`}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </button>
      <output className={styles.value}>{value}</output>
      <button
        type="button"
        className={styles.button}
        disabled={value >= max}
        aria-label={`Add one ${label}`}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
