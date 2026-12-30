import { useEffect, useState, type Ref } from 'react'
import type { ReviewGroup, getTotals } from '../lib/bundle'
import { asset } from '../lib/asset'
import { formatMoney } from '../lib/money'
import type { Catalog, Product } from '../types'
import { ReviewLine, ReviewPrice } from './ReviewLine'
import styles from './ReviewPanel.module.css'

interface Props {
  content: Catalog['review']
  groups: ReviewGroup[]
  totals: ReturnType<typeof getTotals>
  titleRef: Ref<HTMLHeadingElement>
  onQuantityChange: (product: Product, variantId: string | undefined, quantity: number) => void
  onCheckout: () => void
  onSave: () => boolean
}

const SAVE_MESSAGES = {
  idle: 'Save my system for later',
  saved: 'Saved! We’ll keep your system here',
  failed: 'Couldn’t save in this browser',
}

export function ReviewPanel(props: Props) {
  const { content, groups, totals, titleRef, onQuantityChange, onCheckout, onSave } = props
  const { shipping, guarantee } = content
  const [saveStatus, setSaveStatus] = useState<keyof typeof SAVE_MESSAGES>('idle')

  // Any later change means the saved copy is out of date, so the message goes too.
  useEffect(() => setSaveStatus('idle'), [groups])

  useEffect(() => {
    if (saveStatus === 'idle') return
    const timer = window.setTimeout(() => setSaveStatus('idle'), 4000)
    return () => window.clearTimeout(timer)
  }, [saveStatus])

  return (
    <aside className={styles.panel} aria-labelledby="review-title">
      <p className={styles.label}>Review</p>
      <div className={styles.body}>
        <div className={styles.system}>
          <header className={styles.intro}>
            <h2 id="review-title" ref={titleRef} tabIndex={-1} className={styles.title}>
              {content.title}
            </h2>
            <p className={styles.subtitle}>{content.description}</p>
          </header>

          {groups.map(({ category, lines }) => (
            <section key={category.id} className={styles.group} data-category={category.id}>
              <h3 className={styles.category}>
                <span className={category.labelCompact && styles.fullLabel}>{category.label}</span>
                {category.labelCompact && <span className={styles.compactLabel}>{category.labelCompact}</span>}
              </h3>
              <ul className={styles.lines}>
                {lines.map((line) => (
                  <ReviewLine
                    key={line.key}
                    line={line}
                    onQuantityChange={(quantity) => onQuantityChange(line.product, line.variant?.id, quantity)}
                    onRemoved={() => document.getElementById('review-title')?.focus({ preventScroll: true })}
                  />
                ))}
              </ul>
            </section>
          ))}

          <div className={styles.group}>
            <div className={styles.shipping}>
              <span className={styles.shippingIcon}>
                <img src={asset(shipping.icon)} alt="" />
              </span>
              <span className={styles.shippingLabel}>{shipping.label}</span>
              <ReviewPrice price={shipping.price} />
            </div>
          </div>
        </div>

        <div className={styles.summary}>
          <div className={styles.offer}>
            <div className={styles.guarantee}>
              <img src={asset(guarantee.image)} alt={guarantee.alt} />
              <div className={styles.returns}>
                <strong>{guarantee.title}</strong>
                <p>{guarantee.text}</p>
              </div>
            </div>
            <div className={styles.totals}>
              {totals.total > 0 && (
                <p className={styles.financing}>as low as {formatMoney(totals.monthly)}/mo</p>
              )}
              <p className={styles.total} aria-live="polite" aria-atomic="true">
                <span className="visually-hidden">Total </span>
                {totals.savings > 0 && (
                  <s>
                    <span className="visually-hidden">was </span>
                    {formatMoney(totals.compareAt)}
                  </s>
                )}{' '}
                <strong>
                  {totals.savings > 0 && <span className="visually-hidden">now </span>}
                  {formatMoney(totals.total)}
                </strong>
              </p>
            </div>
          </div>
          {totals.savings > 0 && (
            <p className={styles.savings}>
              Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!
            </p>
          )}
          <button type="button" className={styles.checkout} onClick={onCheckout}>
            Checkout
          </button>
          <button
            type="button"
            className={styles.save}
            data-status={saveStatus}
            onClick={() => setSaveStatus(onSave() ? 'saved' : 'failed')}
          >
            <span aria-live="polite">{SAVE_MESSAGES[saveStatus]}</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
