import type { Catalog } from '../types'

const TIMEOUT_MS = 5000

/**
 * Loads the bundle from the API. If there is no API (for example on a static
 * host), it falls back to the same JSON file shipped with the build.
 */
export async function loadCatalog(): Promise<Catalog> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}api/bundle`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`The API answered ${response.status}`)
    return (await response.json()) as Catalog
  } catch (error) {
    console.warn('Bundle API unavailable, using the bundled copy.', error)
    const { default: catalog } = await import('../../server/data/bundle.json')
    return catalog as Catalog
  }
}
