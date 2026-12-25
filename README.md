# Petit Planet flower breeding

A fan-made chart of every crossbreedable flower in Petit Planet: the two parents each hybrid needs and whether it is Blue, Purple or Gold. Unofficial.

## Open it

Open `index.html` in a browser. There is no build step. For GitHub Pages, serve the repository root.

You can check off the flowers you have and hide the hybrids you already own. Your marks are saved in this browser only.

## Edit the data

All recipes are in `js/data.js`. Each species has a name, its starter colors and a list of hybrids:

```js
['Colour', 'blue' | 'purple' | 'gold', 'Parent A', 'Parent B', 'optional note']
```

Adding a note marks that recipe "Unconfirmed" and shows the note under the species. A `note` on a species does the same for all its recipes. A new colour or species also needs a palette entry or drawing in `js/blossoms.js`.

## Sources

Player guides for game version 1.0.0:

- [Game-M](https://game-m.ru/guides/petit-planet-flower-breeding-guide/)
- [MuMu](https://mumu-petitplanet.com/en/planting/flowers/f5854/) (Petunia)
- [Petit Planet Tools](https://petitplanet.tools/flower-breeding)

## Uncertainty

- All Petunia recipes come from a single guide and haven't been confirmed by players.
- Stock Dusty: guides disagree, and some say two Twilight make Black Velvet instead.
- Rare colors reportedly turn back to a common one after about 5 to 7 harvests.

Flower drawings are illustrations, not game art. Fonts (Gabarito, Figtree) are under the SIL Open Font License; see `fonts/`.
