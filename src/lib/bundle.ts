import type { BundleState, Catalog, Category, Price, Product, Quantities, Variant } from '../types'

/** Highest quantity allowed when a product sets no limit of its own. */
const DEFAULT_MAX = 99

/** One row in the review panel: a product in one colour, with its quantity and total. */
export interface ReviewLine {
  key: string
  product: Product
  variant?: Variant
  /** True when the name alone would not say which colour this is. */
  showVariant: boolean
  quantity: number
  total: Price
}

/** A review category (Cameras, Sensors...) and its rows. */
export interface ReviewGroup {
  category: Category
  lines: ReviewLine[]
}

/**
 * Builds the key a quantity is stored under.
 * With a colour: "cam-v4:white". Without colours: "duo-doorbell".
 */
export const lineKey = (productId: string, variantId?: string) =>
  variantId ? `${productId}:${variantId}` : productId

/** Lists every key of a product: one per colour, or just its id when it has no colours. */
const productKeys = (product: Product) =>
  product.variants?.map((variant) => lineKey(product.id, variant.id)) ?? [product.id]

/** Returns the lowest and highest quantity a product allows. The defaults are 0 and 99. */
export const quantityLimits = (product: Product) => ({
  min: product.minQuantity ?? 0,
  max: product.maxQuantity ?? DEFAULT_MAX,
})

/** Keeps a quantity inside the product's limits and removes decimals. Example: 150 becomes 99. */
export function clampQuantity(product: Product, quantity: number) {
  const { min, max } = quantityLimits(product)
  return Math.min(max, Math.max(min, Math.trunc(quantity)))
}

/**
 * Returns the colour the card is showing: the one the shopper picked, or the first one.
 * Returns undefined for products without colours.
 */
export function getActiveVariant(product: Product, activeVariants: BundleState['activeVariants']) {
  return product.variants?.find((variant) => variant.id === activeVariants[product.id]) ?? product.variants?.[0]
}

/** Counts the units of a product, adding all of its colours together. */
export const productQuantity = (product: Product, quantities: Quantities) =>
  productKeys(product).reduce((sum, key) => sum + (quantities[key] ?? 0), 0)

/** Gives the "N selected" number of a step. Two colours of one camera count as one product. */
export const countSelected = (products: Product[], stepId: string, quantities: Quantities) =>
  products.filter((product) => product.stepId === stepId && productQuantity(product, quantities) > 0).length

/** Picks the photo for a review row, in the right colour. */
export const lineImage = ({ product, variant, showVariant }: ReviewLine) =>
  variant?.image ?? (showVariant && variant ? variant.swatch : product.image)

/**
 * Calculates the price of one row.
 * The first unit costs the card price. Extra units cost `additionalPrice` if the product
 * has one, otherwise the card price again. Cam Pan v3 x2: $34.98 + $13.00 = $47.98.
 */
function getLineTotal({ price, additionalPrice = price }: Product, quantity: number): Price {
  const extra = quantity - 1
  const sum = (first: number, next: number) => first + next * extra
  return {
    current: sum(price.current, additionalPrice.current),
    compareAt:
      price.compareAt === undefined
        ? undefined
        : sum(price.compareAt, additionalPrice.compareAt ?? additionalPrice.current),
  }
}

/**
 * Turns one product into its review rows, one for each colour with a quantity above 0.
 * That is why White x1 and Black x2 show as two separate rows.
 */
function linesForProduct(product: Product, quantities: Quantities): ReviewLine[] {
  const options: (Variant | undefined)[] = product.variants ?? [undefined]
  const chosen = options.filter((variant) => (quantities[lineKey(product.id, variant?.id)] ?? 0) > 0)

  return chosen.map((variant) => {
    const key = lineKey(product.id, variant?.id)
    const quantity = quantities[key]
    return {
      key,
      product,
      variant,
      showVariant: !!variant && (chosen.length > 1 || variant.id !== product.variants?.[0].id),
      quantity,
      total: getLineTotal(product, quantity),
    }
  })
}

/** Builds the whole review panel: rows grouped by category, without the empty categories. */
export function getReviewGroups({ categories, products }: Catalog, quantities: Quantities): ReviewGroup[] {
  return categories
    .map((category) => ({
      category,
      lines: products
        .filter((product) => product.categoryId === category.id)
        .flatMap((product) => linesForProduct(product, quantities)),
    }))
    .filter((group) => group.lines.length > 0)
}

/**
 * Adds up all the rows. Returns, in cents:
 * - total: what the shopper pays
 * - compareAt: the price before discounts
 * - savings: the difference between the two
 * - monthly: the "as low as" price, scaled from the example in the design
 */
export function getTotals(groups: ReviewGroup[], financing: Catalog['review']['financing']) {
  const lines = groups.flatMap((group) => group.lines)
  const total = lines.reduce((sum, line) => sum + line.total.current, 0)
  const compareAt = lines.reduce((sum, line) => sum + (line.total.compareAt ?? line.total.current), 0)
  return {
    total,
    compareAt,
    savings: compareAt - total,
    monthly: Math.round((total * financing.sampleMonthly) / financing.sampleTotal),
  }
}
