# Petit Planet flower breeding

A fan-made chart of every crossbreedable flower in Petit Planet: the two parents each hybrid needs and whether it is Blue, Purple or Gold. Unofficial.

## Open it

Open `index.html` in a browser. There is no build step. For GitHub Pages, serve the repository root.

The page has two views:

- **Breeding chart** (`#breeding`): basic and advanced flowers, one card per flower, with search and a rarity filter (`?q=` and `?rarity=`). Flowers you have marked get a check badge, and recipes whose parents you have but whose result you don't are outlined and labelled "Ready". Select any recipe to mark that pair as currently breeding: it gets a green outline and joins the "Breeding now" list above the chart, where "Got it" adds the flower to your checklist and "Remove" takes it off.
- **My checklist** (`#checklist`): mark the flowers you have, show only the missing ones, and see which hybrids are ready to breed. Your marks are saved in this browser only.

## Edit the data

All recipes are in `js/data.js`. Each species has a name, a group (`'basic'` or `'advanced'`), its starter colors and a list of hybrids, one per colour:

```js
['Colour', 'blue' | 'purple' | 'gold', 'Parent A', 'Parent B', 'optional note']
```

A second way to breed a colour goes in the species' `alternates`, so it doesn't add another checklist entry:

```js
{ color: 'Colour', parents: ['Parent A', 'Parent B'], note: 'optional note' }
```

Adding a note marks that recipe "Unconfirmed" and lists the note under the chart's legend. A `note` on a species does the same for all its recipes. A new colour or species also needs a palette entry or drawing in `js/blossoms.js`. The chart has room for five recipes per advanced flower and three per basic one.

## Sources

Player guides for game version 1.0.0:

- [Game-M](https://game-m.ru/guides/petit-planet-flower-breeding-guide/)
- [MuMu](https://mumu-petitplanet.com/en/planting/flowers/f5854/) (Petunia)
- [Petit Planet Tools](https://petitplanet.tools/flower-breeding)

The layout is inspired by u/Clean_Definition5158's cheat sheet on Reddit.

## Uncertainty

- All Petunia recipes come from a single guide and haven't been confirmed by players.
- Stock Dusty: guides disagree, and some say two Twilight make Black Velvet instead.
- Two Rose Pink for Bellflower Starlace comes from a player cheat sheet; other guides call it untested.
- Harvests before a color reverts (blue 7, purple 6, gold 5) are unofficial.

Flower drawings are illustrations, not game art. The font (Nunito) is under the SIL Open Font License; see `fonts/`.
