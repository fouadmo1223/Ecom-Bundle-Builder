import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import bundle from '../server/data/bundle.json'
import { App } from './App'
import { getReviewGroups, lineKey } from './lib/bundle'
import { loadCatalog } from './lib/catalog'
import type { Catalog } from './types'

const catalog = bundle as Catalog
const user = userEvent.setup()
const review = () => screen.getByRole('complementary', { name: 'Your security system' })
const card = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('article')!
const quantity = (scope: HTMLElement, label: string) =>
  within(within(scope).getByRole('group', { name: `Quantity of ${label}` })).getByRole('status').textContent
const press = (scope: HTMLElement, name: string) => user.click(within(scope).getByRole('button', { name }))
const step = (name: RegExp) => screen.getByRole('button', { name })

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('loads the bundle shown in the design', () => {
  render(<App catalog={catalog} />)
  expect(step(/^Choose your cameras/).getAttribute('aria-expanded')).toBe('true')
  expect(step(/^Choose your cameras/).textContent).toContain('2 selected')
  expect(step(/^Choose your sensors/).getAttribute('aria-expanded')).toBe('false')

  const text = review().textContent!
  for (const value of ['$187.89', '$238.81', '$50.92', '$47.98', '$59.98', '$41.96', '$9.99/mo', '$19.19/mo']) {
    expect(text).toContain(value)
  }
})

test('each colour keeps its own quantity and its own review line', async () => {
  render(<App catalog={catalog} />)
  const cam = card('Wyze Cam v4')

  await user.click(within(cam).getByRole('radio', { name: 'Black' }))
  expect(quantity(cam, 'Wyze Cam v4, Black')).toBe('0')
  expect(quantity(review(), 'Wyze Cam v4, White')).toBe('1')

  await press(cam, 'Add one Wyze Cam v4, Black')
  await press(cam, 'Add one Wyze Cam v4, Black')
  expect(quantity(review(), 'Wyze Cam v4, White')).toBe('1')
  expect(quantity(review(), 'Wyze Cam v4, Black')).toBe('2')
  // Two colours of one camera are still one product.
  expect(step(/^Choose your cameras/).textContent).toContain('2 selected')

  await user.click(within(cam).getByRole('radio', { name: 'White' }))
  expect(quantity(cam, 'Wyze Cam v4, White')).toBe('1')
})

test.each(catalog.products.filter((product) => product.variants).map((product) => [product.name]))(
  'every colour of %s shows its own photo',
  async (name) => {
    render(<App catalog={catalog} />)
    const photos = new Set<string>()
    const colours = within(card(name)).getAllByRole('radio')
    for (const colour of colours) {
      await user.click(colour)
      photos.add(card(name).querySelector('img')!.src)
    }
    expect(photos.size).toBe(colours.length)
  },
)

test('steppers stay in sync both ways and drive the total', async () => {
  render(<App catalog={catalog} />)
  const doorbell = card('Wyze Duo Cam Doorbell')
  expect(within(doorbell).queryByRole('radio')).toBeNull()

  await press(doorbell, 'Add one Wyze Duo Cam Doorbell')
  expect(quantity(review(), 'Wyze Duo Cam Doorbell')).toBe('1')
  expect(review().textContent).toContain('$257.87')
  expect(step(/^Choose your cameras/).textContent).toContain('3 selected')

  await press(review(), 'Remove one Wyze Duo Cam Doorbell')
  expect(quantity(doorbell, 'Wyze Duo Cam Doorbell')).toBe('0')
  expect(within(review()).queryByText('Wyze Duo Cam Doorbell')).toBeNull()
  expect(review().textContent).toContain('$187.89')
})

test.each(catalog.products.filter((product) => product.maxQuantity !== 1).map((product) => [product.name, product]))(
  'one %s costs the same in the review as on its card',
  (_name, product) => {
    const variant = product.variants?.[0]
    const [group] = getReviewGroups(catalog, { [lineKey(product.id, variant?.id)]: 1 })
    expect(group.lines[0].total).toEqual({ compareAt: undefined, ...product.price })
  },
)

test('the required hub cannot be changed', () => {
  render(<App catalog={catalog} />)
  const hub = within(review()).getByRole('group', { name: 'Quantity of Wyze Sense Hub' })
  for (const button of within(hub).getAllByRole('button')) expect(button).toHaveProperty('disabled', true)
})

test('Next opens the following step', async () => {
  render(<App catalog={catalog} />)
  await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
  expect(step(/^Choose your cameras/).getAttribute('aria-expanded')).toBe('false')
  expect(step(/^Choose your plan/).getAttribute('aria-expanded')).toBe('true')
})

test('restores the saved system, and only what was saved', async () => {
  render(<App catalog={catalog} />)
  const cam = card('Wyze Cam v4')
  await user.click(within(cam).getByRole('radio', { name: 'Grey' }))
  await press(cam, 'Add one Wyze Cam v4, Grey')
  await user.click(screen.getByRole('button', { name: 'Save my system for later' }))
  await press(cam, 'Add one Wyze Cam v4, Grey')
  cleanup()

  render(<App catalog={catalog} />)
  expect(within(card('Wyze Cam v4')).getByRole('radio', { name: 'Grey' })).toHaveProperty('checked', true)
  expect(quantity(review(), 'Wyze Cam v4, Grey')).toBe('1')
  expect(quantity(review(), 'Wyze Cam v4, White')).toBe('1')
})

test.each([
  'not json',
  '{"version":0}',
  '{"version":1,"quantities":{"gone":4,"cam-unlimited":50,"motion-sensor":"x","microsd-256":-3}}',
])('survives bad saved data: %s', (value) => {
  localStorage.setItem('bundle-builder:system', value)
  render(<App catalog={catalog} />)
  expect(quantity(review(), 'Wyze Sense Hub')).toBe('1')
  expect(review().textContent).not.toContain('NaN')
})

test('loads the bundle from the API', async () => {
  const fromApi = { ...catalog, steps: [] }
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(fromApi)))
  expect(await loadCatalog()).toEqual(fromApi)
})

test.each([
  ['the network fails', async () => Promise.reject(new TypeError('offline'))],
  ['the API errors', async () => new Response('', { status: 500 })],
  ['a static host answers with HTML', async () => new Response('<!doctype html>')],
])('falls back to the bundled JSON when %s', async (_case, respond) => {
  vi.stubGlobal('fetch', vi.fn(respond))
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  expect(await loadCatalog()).toEqual(catalog)
})
