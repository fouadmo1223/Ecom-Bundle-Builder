/** All money values are integer cents, so totals never hit floating point drift. */
export interface Price {
  compareAt?: number
  current: number
}

export interface Variant {
  id: string
  label: string
  swatch: string
  /** Rendered swatch size in px. Defaults to 22. */
  swatchSize?: number
  /** Card photo for this variant. Falls back to the product image. */
  image?: string
}

export interface Product {
  id: string
  stepId: string
  categoryId: string
  name: string
  /** Part of the name printed in the brand colour. */
  nameAccent?: string
  /** Suffix shown in the review panel, e.g. "(Required)". */
  nameNote?: string
  description: string
  learnMoreUrl: string
  badge?: string
  image: string
  /** Shrinks images that have no built-in margin. */
  imageScale?: number
  /** Desktop card spacing, which differs per product in the design. */
  layout?: { mediaGap?: number; fillContent?: boolean }
  variants?: Variant[]
  /** Unit price shown on the card. */
  price: Price
  /** Price of each unit after the first, when buying more costs less. */
  additionalPrice?: Price
  billing?: 'monthly'
  minQuantity?: number
  maxQuantity?: number
}

export interface Step {
  id: string
  title: string
  icon: string
}

export interface Category {
  id: string
  label: string
  /** Label used on phones. */
  labelCompact?: string
}

/** Keyed by line key: `productId` or `productId:variantId`. */
export type Quantities = Record<string, number>

export interface BundleState {
  openStepId: string | null
  quantities: Quantities
  /** Last variant picked per product. */
  activeVariants: Record<string, string>
}

export interface Catalog {
  steps: Step[]
  categories: Category[]
  products: Product[]
  review: {
    title: string
    description: string
    shipping: { label: string; icon: string; price: Price }
    guarantee: { image: string; alt: string; title: string; text: string }
    financing: { sampleTotal: number; sampleMonthly: number }
  }
  initialState: BundleState
}
