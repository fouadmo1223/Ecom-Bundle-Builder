import type { Product } from '../types'

/** Prints the name, colouring the accented part when there is one. */
export function ProductName({ product }: { product: Product }) {
  const { name, nameAccent } = product
  if (!nameAccent || !name.endsWith(nameAccent)) return name
  return (
    <>
      {name.slice(0, -nameAccent.length)}
      <span className="accent">{nameAccent}</span>
    </>
  )
}
