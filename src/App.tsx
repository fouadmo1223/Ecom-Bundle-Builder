import { useRef, useState } from 'react'
import styles from './App.module.css'
import { CheckoutDialog } from './components/CheckoutDialog'
import { ProductCard } from './components/ProductCard'
import { ReviewPanel } from './components/ReviewPanel'
import { StepSection } from './components/StepSection'
import { useBundle } from './hooks/useBundle'
import { countSelected } from './lib/bundle'
import type { Catalog } from './types'

export function App({ catalog }: { catalog: Catalog }) {
  const { state, groups, totals, setQuantity, selectVariant, openStep, save } = useBundle(catalog)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const stepHeaders = useRef<Record<string, HTMLButtonElement | null>>({})
  const reviewTitle = useRef<HTMLHeadingElement>(null)

  function goToStep(index: number) {
    const next = catalog.steps[index]
    const target = next ? stepHeaders.current[next.id] : reviewTitle.current
    openStep(next?.id ?? null)
    target?.focus({ preventScroll: true })
    // Wait for the accordion to settle, otherwise the target moves mid-scroll.
    window.setTimeout(() => target?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 320)
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Let’s get started!</h1>

      <div className={styles.builder}>
        {catalog.steps.map((step, index) => (
          <StepSection
            key={step.id}
            step={step}
            number={index + 1}
            count={catalog.steps.length}
            selectedCount={countSelected(catalog.products, step.id, state.quantities)}
            open={state.openStepId === step.id}
            nextLabel={catalog.steps[index + 1]?.title ?? 'Review your system'}
            headerRef={(node) => {
              stepHeaders.current[step.id] = node
            }}
            onToggle={() => openStep(state.openStepId === step.id ? null : step.id)}
            onNext={() => goToStep(index + 1)}
          >
            {catalog.products
              .filter((product) => product.stepId === step.id)
              .map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantities={state.quantities}
                  activeVariants={state.activeVariants}
                  onQuantityChange={setQuantity}
                  onVariantChange={selectVariant}
                />
              ))}
          </StepSection>
        ))}
      </div>

      <ReviewPanel
        content={catalog.review}
        groups={groups}
        totals={totals}
        titleRef={reviewTitle}
        onQuantityChange={setQuantity}
        onCheckout={() => setCheckoutOpen(true)}
        onSave={save}
      />

      <CheckoutDialog
        open={checkoutOpen}
        groups={groups}
        totals={totals}
        onClose={() => setCheckoutOpen(false)}
      />
    </main>
  )
}
