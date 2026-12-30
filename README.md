# Bundle builder

A 4-step security system builder with a live review panel, built from the Figma design with React, TypeScript and Vite. A small Express server provides the product data.

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev        # app and API on http://localhost:5173
```

```bash
npm run build      # type-check and production build
npm start          # serve the build and the API on http://localhost:3000
npm test           # behaviour tests
```

Set the `PORT` environment variable to use another port.

## API

`GET /api/bundle` returns the steps, products, variants, prices, review copy and initial state. The server reads `server/data/bundle.json` on every request, so an edit shows after a refresh. If the API can't be reached, for example on a static host, the app falls back to the copy of the same file shipped with the build.

## How it's organised

| Path | What it does |
| --- | --- |
| `server/data/bundle.json` | Steps, products, variants, prices, review panel copy and the initial state |
| `server/` | The Express server and the bundle API |
| `src/lib/catalog.ts` | Loads the bundle from the API, with the fallback |
| `src/lib/bundle.ts` | Pure functions for quantities, counters, review lines and totals |
| `src/lib/storage.ts` | Saving to and restoring from localStorage |
| `src/hooks/useBundle.ts` | The one reducer the cards and the review panel both read from |
| `src/components/` | UI, with a CSS module next to each component |
| `src/styles.css` | Design tokens and base styles |

Quantities live in a single map keyed by `productId` or `productId:variantId`. A card and its review line read the same key, so they can't get out of sync, and each colour keeps its own count. Prices are integer cents.

## Decisions

- **Three layouts.** Desktop (1240px and up) follows Frame 1735. The tablet range follows Frame 1736, with three cards per row instead of five because five don't fit at real tablet widths. Phones follow the iPhone frame.
- **Cam Pan v3 gets cheaper from the second unit.** The design shows $34.98 on the card but $47.98 for two in the review, so the price can't be a simple multiplication. I read it as a multi-buy offer: the first unit costs the card price and each extra one of the same colour costs $13.00 (`additionalPrice`). One unit always matches its card, and the $187.89 total from the design still holds. With real data I'd confirm the rule.
- **The total includes the first month of the plan** and leaves out the $5.99 shipping saving. That is how the design's numbers add up.
- **Financing** scales from the design's own example ($19.19/mo on $187.89), since there are no loan terms to calculate from.
- **"N selected" counts products, not units or colours.** Collapsed steps show it on phones only, as in the design.
- **Colour names in the review** appear only when needed: a non-default colour, or two colours of the same product.
- **The plan line has no stepper** in the review. The brief says every line has one, but the design shows none there, so I followed the design. The plan can be added or removed in step 2.
- **Saving is explicit.** Only the "Save my system for later" link writes to storage. Saved data is checked against the catalog on load, so an outdated or broken save falls back safely.
- **Accessibility.** Native buttons, radios and dialog, full keyboard support, focus moves with the Next button, larger touch areas on the small controls, and reduced motion is respected.

## Tradeoffs and what's not finished

- **Font.** The design uses Gilroy, which needs a licence, so this uses Urbanist with slightly wider tracking to keep the line lengths. To switch, change `--font` and set `--track` to `0` in `src/styles.css`.
- **Steps 2 to 4** aren't drawn open in the design. They reuse the step 1 card and only contain products that appear in the review panel. Their short descriptions are placeholder copy.
- **Three colour photos are recoloured.** Figma only has 48px swatches for Cam v4 in grey and black and Cam Pan v3 in black. I made the full-size versions (`*-large.webp`) from the white photos, and real product shots should replace them.
- **Low contrast text.** Some of the design's grey text, such as the category labels and struck-through prices in the review, is below the WCAG AA contrast ratio. I kept the design's colours. They are all variables in `src/styles.css`.
- **"Learn More"** links go to the Wyze homepage, and **Checkout** opens an order summary, with no payment behind it.
