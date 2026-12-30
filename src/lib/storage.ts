import type { BundleState, Catalog } from '../types'
import { clampQuantity, lineKey } from './bundle'

const STORAGE_KEY = 'bundle-builder:system'
const VERSION = 1

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Returns false when the browser blocks storage (private mode, quota). */
export function saveSystem(state: BundleState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, ...state }))
    return true
  } catch {
    return false
  }
}

/**
 * Reads the saved system and checks it against the current catalog, so a
 * renamed product or a hand-edited value can't break the page.
 */
export function loadSystem(catalog: Catalog): BundleState | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!isRecord(saved) || saved.version !== VERSION || !isRecord(saved.quantities)) return null

    const savedVariants = isRecord(saved.activeVariants) ? saved.activeVariants : {}
    const state: BundleState = { openStepId: null, quantities: {}, activeVariants: {} }

    if (catalog.steps.some((step) => step.id === saved.openStepId)) {
      state.openStepId = saved.openStepId as string
    }

    for (const product of catalog.products) {
      for (const variant of product.variants ?? [undefined]) {
        const key = lineKey(product.id, variant?.id)
        const value = saved.quantities[key]
        const quantity = clampQuantity(product, typeof value === 'number' && Number.isFinite(value) ? value : 0)
        if (quantity > 0) state.quantities[key] = quantity
        if (variant && savedVariants[product.id] === variant.id) state.activeVariants[product.id] = variant.id
      }
    }
    return state
  } catch {
    return null
  }
}
