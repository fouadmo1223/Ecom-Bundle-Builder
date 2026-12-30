# Bundle builder

Build a home security system in four steps and watch the price update as you go. Pick cameras in different colors, add a plan and sensors, then save the system and come back to it later.

Built from a Figma design with React, TypeScript and a small Express API.

![The four steps on the left and the review panel on the right](docs/desktop.webp)

## Quick start

You need Node 20.19 or newer.

```bash
git clone https://github.com/fouadmo1223/Ecom-Bundle-Builder.git
cd Ecom-Bundle-Builder
npm install
npm run dev
```

Open http://localhost:5173. The app and the API start together.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app and the API for development |
| `npm run build` | Checks the types and builds for production |
| `npm start` | Serves the build and the API on http://localhost:3000 |
| `npm test` | Runs the 24 behavior tests |

To use another port, set the `PORT` environment variable.

## Features

- **A quantity for every color.** Two white cameras and one black are counted separately, and each gets its own line in the review.
- **Always in sync.** Change a quantity on the card or in the review and the other one follows, along with the total, savings and "N selected" count.
- **Save for later.** The system comes back exactly as it was left, including the chosen colors and the open step.
- **Driven by data.** Every product comes from one JSON file. Adding one needs no component changes.
- **Works on any screen**, from a 320px phone to desktop.
- **Accessible controls.** Native buttons, radios and dialog, full keyboard support, managed focus and reduced motion.

| Tablet | Phone | Order summary |
| :---: | :---: | :---: |
| <img src="docs/tablet.webp" width="300" alt="Tablet layout with three cards per row"> | <img src="docs/phone.webp" width="200" alt="Phone layout with one card per row"> | <img src="docs/checkout.webp" width="260" alt="Order summary with products, savings and total"> |

## How it works

```mermaid
flowchart LR
  JSON[bundle.json] --> API[Express API] --> App
  App --> State[useBundle reducer]
  State --> Cards[Product cards]
  State --> Totals[Review lines and totals]
  Totals --> Review[Review panel]
  Cards -. change .-> State
  Review -. change .-> State
  State <-. save and restore .-> Storage[(localStorage)]
```

Quantities live in one map, keyed by product and color:

```js
{ "cam-v4:white": 1, "cam-v4:black": 2, "duo-doorbell": 1 }
```

A card and its review line read the same key, so they can't get out of sync. Review lines and totals are calculated from this map and never stored. Prices are whole cents, which avoids decimal rounding errors.

| Path | What's inside |
| --- | --- |
| `server/data/bundle.json` | Steps, products, prices and the starting system |
| `server/` | The Express server and API |
| `src/hooks/useBundle.ts` | The reducer that holds the state |
| `src/lib/bundle.ts` | Quantities, review lines and totals, as pure functions |
| `src/lib/storage.ts` | Saving and restoring |
| `src/components/` | The UI, with a CSS module next to each component |

### API

`GET /api/bundle` returns all the data for the page. The file is read on every request, so an edit shows after a refresh. If the API can't be reached, for example on a static host, the app uses a copy of the same file from the build.

## Decisions

**Where the design and the brief disagree**

- **Cam Pan v3 price.** The card says $34.98, but the review shows $47.98 for two. I read it as a multi-buy offer: the first unit costs the card price and each extra one of the same color costs $13.00. One unit always matches its card, and the design's $187.89 total still holds. With real data I'd confirm the rule.
- **Plan line.** The brief says every review line has a stepper, but the design shows none for the plan. I followed the design. The plan can be added or removed in step 2.

**Choices I made**

- **Total.** It includes the first month of the plan and leaves out the $5.99 shipping saving, which is how the design's numbers add up.
- **Financing.** It scales from the design's example of $19.19/mo on $187.89, since there are no loan terms to work from.
- **Tablet.** It follows the tablet frame, with three cards per row instead of five because five don't fit at real tablet widths.
- **Color names** appear in the review only when they help: for a non-default color, or two colors of the same product.
- **Saving is explicit.** Only the link saves. Saved data is checked on load, so an old or broken save can't break the page.
- **No state library.** One reducer with three actions covers a single screen.

## Tradeoffs and next steps

- **Font.** The design uses Gilroy, which needs a license, so this uses Urbanist. To switch, change `--font` and set `--track` to `0` in `src/styles.css`.
- **Steps 2 to 4** aren't drawn open in the design. They reuse the camera card, and their short descriptions are placeholder copy.
- **Three color photos are recolored.** Figma only has tiny swatches for Cam v4 in grey and black and Cam Pan v3 in black. I made the larger versions from the white photos, and real product shots should replace them.
- **Contrast.** Some grey text from the design is below WCAG AA. I kept the design's colors, which are all variables in `src/styles.css`.
- **Placeholders.** "Learn More" links go to the Wyze homepage, and checkout stops at the order summary.
