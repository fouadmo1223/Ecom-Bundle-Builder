import { useEffect, useRef } from 'react'
import { lineImage, type ReviewGroup, type getTotals } from '../lib/bundle'
import { asset } from '../lib/asset'
import { formatMoney } from '../lib/money'
import styles from './CheckoutDialog.module.css'
import { CloseIcon } from './Icons'

const MAX_THUMBS = 5

interface Props {
  open: boolean
  groups: ReviewGroup[]
  totals: ReturnType<typeof getTotals>
  onClose: () => void
}

export function CheckoutDialog({ open, groups, totals, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])

  const lines = groups.flatMap((group) => group.lines)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  // Keep the row to one line: the last slot becomes "+N" when there are more.
  const shown = lines.length > MAX_THUMBS ? lines.slice(0, MAX_THUMBS - 1) : lines
  const hidden = lines.length - shown.length

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="checkout-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className={styles.content}>
        <button type="button" className={styles.close} aria-label="Close" onClick={close}>
          <CloseIcon />
        </button>

        <header className={styles.hero}>
          <svg className={styles.shield} width="64" height="72" viewBox="0 0 64 72" fill="none" aria-hidden="true">
            <path
              className={styles.shieldBody}
              d="M32 3L58 12.5V33C58 50 46.5 62.5 32 69C17.5 62.5 6 50 6 33V12.5L32 3Z"
            />
            <path className={styles.check} d="M21 36L29 44L44 27.5" pathLength="1" />
          </svg>
          <h2 id="checkout-title">Your system is ready</h2>
          <p>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} picked to protect your home
          </p>
        </header>

        <ul className={styles.items}>
          {shown.map((line) => {
            const name = line.variant ? `${line.product.name}, ${line.variant.label}` : line.product.name
            return (
              <li key={line.key} title={name}>
                <img src={asset(lineImage(line))} alt={name} style={{ scale: line.product.imageScale }} />
                <span className={styles.quantity}>
                  <span className="visually-hidden">Quantity </span>
                  {line.quantity}
                </span>
              </li>
            )
          })}
          {hidden > 0 && (
            <li className={styles.more}>
              +{hidden}
              <span className="visually-hidden"> more products</span>
            </li>
          )}
        </ul>

        <dl className={styles.receipt}>
          {totals.savings > 0 && (
            <>
              <div>
                <dt>Regular price</dt>
                <dd>{formatMoney(totals.compareAt)}</dd>
              </div>
              <div className={styles.saving}>
                <dt>Bundle savings</dt>
                <dd>−{formatMoney(totals.savings)}</dd>
              </div>
            </>
          )}
          <div>
            <dt>Fast shipping</dt>
            <dd>FREE</dd>
          </div>
          <div className={styles.total}>
            <dt>
              Total
              {totals.total > 0 && <small>or as low as {formatMoney(totals.monthly)}/mo</small>}
            </dt>
            <dd>{formatMoney(totals.total)}</dd>
          </div>
        </dl>

        <footer className={styles.footer}>
          <button type="button" className={styles.action} onClick={close}>
            Back to my system
          </button>
          <p>This is a prototype, so the journey ends here. Nothing was charged.</p>
        </footer>
      </div>
    </dialog>
  )
}
