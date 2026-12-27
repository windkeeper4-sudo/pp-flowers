# Petit Planet flower breeding

A fan-made chart of every crossbreedable flower in Petit Planet: the two parents each hybrid needs and whether it is Blue, Purple or Gold. It also has a food cookbook and the weekly market crops. Unofficial.

## Open it

Open `index.html` in a browser. There is no build step. For GitHub Pages, serve the repository root.

The page has four views:

- **Breeding chart** (`#breeding`): basic and advanced flowers, one card per flower, with search and a rarity filter (`?q=` and `?rarity=`). Flowers you have marked get a check badge, which shows the number instead for a hybrid you have 2 or more of, and recipes whose parents you have but whose result you don't are outlined and labelled "Ready". Select any recipe to mark that pair as currently breeding: it gets a green outline and joins the "Breeding now" list above the chart, where "Got it" adds the flower to your checklist (or one more to its count) and "Remove" takes it off.
- **My checklist** (`#checklist`): mark the flowers you have, show only the missing ones, and see which hybrids are ready to breed. A marked hybrid also gets an optional count of how many you have (1 to 999), and the total appears at the top once any count is above 1. A hybrid with 8 or more is marked "8 reached", here and on the chart (where its badge turns green), and the total also says how many have got there. "Got it" on a flower you already have adds one to its count. Your marks are saved in this browser only.
- **Food** (`#food`): 153 foods in four groups (Simple, Signature, Banquet, Secret), with search by food or ingredient, a group filter and "Show only uncooked". Each food has two separate marks: "Cooked", and "Select", which adds its ingredients to the combined list at the top. When that list has scrolled off screen, a bar at the bottom leads back to it. Grey discs accept any quality, purple means Rare and gold means Stellar.
- **Weekly market** (`#market`): this week's crops with a countdown, and next week's, which stay hidden until 48 hours before they open. Pick your server (America UTC-5, Europe UTC+1, Asia and TW/HK/MO UTC+8, no daylight saving).

To try the market at another time, add `?now=` with a time and zone before the hash, for example `index.html?now=2027-01-01T11:00:00Z#market`. The clock starts there and keeps running.

## Edit the data

All flower recipes are in `js/data.js`. Each species has a name, a group (`'basic'` or `'advanced'`), its starter colors and a list of hybrids, one per colour:

```js
['Colour', 'blue' | 'purple' | 'gold', 'Parent A', 'Parent B', 'optional note']
```

A second way to breed a colour goes in the species' `alternates`, so it doesn't add another checklist entry:

```js
{ color: 'Colour', parents: ['Parent A', 'Parent B'], note: 'optional note' }
```

Adding a note marks that recipe "Unconfirmed" and lists the note under the chart's legend. A `note` on a species does the same for all its recipes. A new colour or species also needs a picture, `img/flowers/<species slug>--<color slug>.webp` (132 x 132, transparent, pale outline included). Petunia has none: it is drawn by `js/blossoms.js`, so a new Petunia color needs a palette entry there. The chart has room for five recipes per advanced flower and three per basic one.

### Foods

`js/data-food.js` has one row per food:

```js
['Group', 'Name', 'Appliance', ['Wheat', 'Wheat', 'R:Fish'], 'note']
```

`R:` marks an ingredient that must be Rare and `S:` one that must be Stellar. The note is used by Secret foods: where the recipe comes from, or `'?'` for one that may not be in the live game yet. A food's saved marks are keyed by its name, so renaming a food drops them. Every ingredient needs a picture, `img/ingredients/<name slug>.webp` (104 x 104, transparent).

A food's picture is `img/food/<name slug>.webp` (160 x 160, transparent). A food without one must be listed in `window.PP_FOODS_NO_PICTURE` in `js/data-food.js`, which gives it a placeholder.

### Market weeks

`js/data-market.js` comes from the wiki's [Module:MarketCalendar/Data](https://petitplanet.wiki/Module:MarketCalendar/Data). To extend it, append rows in date order with the next id:

```js
[70, '2027-04-04 06:00:00', '2027-04-11 05:59:59', [['Wheat', 'Corn', 'Melon']]]
```

Times are server-local, and the close time is the last second of the week. The last entry is a list of alternative crop groups, normally just one. When the last listed week has passed, the page says new weeks need to be added.

A crop's picture is `img/crops/<name slug>.webp` (208 x 208, transparent), and its name is listed in `js/market.js`. Any other crop gets the ingredient picture of that name if a food uses it, and the Any Ingredient picture if not.

## Saved in your browser

| Key | What it holds |
| --- | --- |
| `pp-flowers-have` | Flowers you have (list of ids) |
| `pp-flowers-hide` | "Show only missing" |
| `pp-flowers-breeding` | Pairs you are breeding |
| `pp-flowers-counts` | How many of a hybrid you have, only above 1 (`{id: n}`) |
| `pp-foods-cooked` | Foods you have cooked (list of name slugs) |
| `pp-foods-selected` | Foods selected for ingredients |
| `pp-foods-hide` | "Show only uncooked" |
| `pp-market-server` | `america`, `europe`, `asia` or `tw` |

## Sources

Player guides for game version 1.0.0:

- [Game-M](https://game-m.ru/guides/petit-planet-flower-breeding-guide/)
- [MuMu](https://mumu-petitplanet.com/en/planting/flowers/f5854/) (Petunia)
- [Petit Planet Tools](https://petitplanet.tools/flower-breeding)

Food recipes:

- [Pro Game Guides](https://progameguides.com/petit-planet/all-petit-planet-recipes/)
- [GAMES.GG](https://games.gg/petit-planet/guides/petit-planet-all-food-recipes/)
- [GamerTag Mythras](https://gamertagmythras.com/blog/petit-planet/petit-planet-recipes-list)
- [Petit Planet Wiki](https://petitplanet.wiki/Cooking)

Market schedule: [Petit Planet Wiki](https://petitplanet.wiki/Module:MarketCalendar/Data).

The layout is inspired by u/Clean_Definition5158's cheat sheet on Reddit.

## Uncertainty

- All Petunia recipes come from a single guide and haven't been confirmed by players.
- Stock Dusty: guides disagree, and some say two Twilight make Black Velvet instead.
- Two Rose Pink for Bellflower Starlace comes from a player cheat sheet; other guides call it untested.
- Harvests before a color reverts (blue 7, purple 6, gold 5) are unofficial.

Flower, food, ingredient and crop pictures are from the [Petit Planet Wiki](https://petitplanet.wiki), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), resized (flower pictures also outlined, ingredient pictures also outlined or recolored). Game art belongs to its owners. The pictures are not covered by this repository's own terms.

The Petunia drawing is an illustration, not game art. The font (Nunito) is under the SIL Open Font License; see `fonts/`.
