import { useMemo, useReducer } from 'react'
import { clampQuantity, getReviewGroups, getTotals, lineKey } from '../lib/bundle'
import { loadSystem, saveSystem } from '../lib/storage'
import type { BundleState, Catalog, Product } from '../types'

type Action =
  | { type: 'setQuantity'; product: Product; variantId?: string; quantity: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'openStep'; stepId: string | null }

function reducer(state: BundleState, action: Action): BundleState {
  switch (action.type) {
    case 'setQuantity': {
      const key = lineKey(action.product.id, action.variantId)
      const quantities = { ...state.quantities }
      const quantity = clampQuantity(action.product, action.quantity)
      if (quantity > 0) quantities[key] = quantity
      else delete quantities[key]
      return { ...state, quantities }
    }
    case 'selectVariant':
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      }
    case 'openStep':
      return { ...state, openStepId: action.stepId }
  }
}

export function useBundle(catalog: Catalog) {
  const [state, dispatch] = useReducer(reducer, catalog, (c) => loadSystem(c) ?? c.initialState)

  const groups = useMemo(() => getReviewGroups(catalog, state.quantities), [catalog, state.quantities])
  const totals = useMemo(() => getTotals(groups, catalog.review.financing), [groups, catalog])

  return {
    state,
    groups,
    totals,
    setQuantity: (product: Product, variantId: string | undefined, quantity: number) =>
      dispatch({ type: 'setQuantity', product, variantId, quantity }),
    selectVariant: (productId: string, variantId: string) =>
      dispatch({ type: 'selectVariant', productId, variantId }),
    openStep: (stepId: string | null) => dispatch({ type: 'openStep', stepId }),
    save: () => saveSystem(state),
  }
}
