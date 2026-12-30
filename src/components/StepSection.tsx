import { useId, type ReactNode, type Ref } from 'react'
import { asset } from '../lib/asset'
import type { Step } from '../types'
import { CaretIcon } from './Icons'
import styles from './StepSection.module.css'

interface Props {
  step: Step
  number: number
  count: number
  selectedCount: number
  open: boolean
  nextLabel: string
  headerRef: Ref<HTMLButtonElement>
  onToggle: () => void
  onNext: () => void
  children: ReactNode
}

export function StepSection(props: Props) {
  const { step, number, count, selectedCount, open, nextLabel, headerRef, onToggle, onNext, children } = props
  const id = useId()

  return (
    <section className={styles.step} data-open={open || undefined}>
      <p className={styles.label}>
        Step {number} of {count}
      </p>
      <div className={styles.body}>
        <h2>
          <button
            ref={headerRef}
            type="button"
            id={`${id}-header`}
            className={styles.header}
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            onClick={onToggle}
          >
            <span className={styles.icon}>
              <img src={asset(step.icon)} alt="" />
            </span>
            <span className={styles.title}>{step.title}</span>
            <span className={styles.state}>
              <span className={styles.count}>{selectedCount} selected</span>
              <CaretIcon className={styles.caret} />
            </span>
          </button>
        </h2>
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-header`}
          className={styles.panel}
          inert={!open}
        >
          <div className={styles.clip}>
            <div className={styles.content}>
              <div className={styles.cards}>{children}</div>
              <button type="button" className={styles.next} onClick={onNext}>
                Next: {nextLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
