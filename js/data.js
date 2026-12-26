// Flower data only. 'group' is 'basic' or 'advanced'.
// A hybrid is ['Colour', 'blue'|'purple'|'gold', 'Parent', 'Parent', 'optional note'], one per colour.
// 'alternates' are extra recipes for a colour already listed in 'hybrids'.
// A note marks a recipe as unconfirmed. Species 'note' applies to every recipe of that species.
window.PP_DATA = [
  { name: 'Agapanthus', group: 'advanced', starters: ['White', 'Purple', 'Blue'], hybrids: [
    ['Blue Ice', 'blue', 'White', 'Blue'],
    ['Blush', 'blue', 'White', 'Purple'],
    ['Baby Blue', 'purple', 'Blue Ice', 'White'],
    ['Black Velvet', 'purple', 'Blush', 'Purple']
  ] },
  { name: 'Amaryllis', group: 'basic', starters: ['White', 'Red', 'Orange'], hybrids: [
    ['Blush', 'blue', 'White', 'Red'],
    ['Canary', 'blue', 'Orange', 'Orange'],
    ['Lime', 'purple', 'Canary', 'Canary']
  ] },
  { name: 'Bellflower', group: 'advanced', starters: ['White', 'Yellow', 'Teal'], hybrids: [
    ['Coral', 'blue', 'White', 'White'],
    ['Sky Blue', 'blue', 'Yellow', 'Teal'],
    ['Rose Pink', 'purple', 'Coral', 'Yellow'],
    ['Starlace', 'gold', 'Sky Blue', 'Rose Pink']
  ], alternates: [
    { color: 'Starlace', parents: ['Rose Pink', 'Rose Pink'],
      note: 'Two Rose Pink for Starlace comes from a player cheat sheet; other guides call it untested.' }
  ] },
  { name: 'Canna', group: 'advanced', starters: ['Red', 'Orange', 'Yellow'], hybrids: [
    ['Blush', 'blue', 'Red', 'Orange'],
    ['Saffron', 'blue', 'Yellow', 'Yellow'],
    ['Jade Gold', 'purple', 'Saffron', 'Saffron'],
    ['Champagne', 'gold', 'Blush', 'Jade Gold']
  ] },
  { name: 'Daisy', group: 'basic', starters: ['White', 'Yellow', 'Teal'], hybrids: [
    ['Pastel Pink', 'blue', 'White', 'Yellow'],
    ['Lime', 'blue', 'Teal', 'Teal'],
    ['Violet', 'purple', 'Pastel Pink', 'Lime']
  ] },
  { name: 'Dwarf Dahlia', group: 'advanced', starters: ['Yellow', 'Orange', 'Teal'], hybrids: [
    ['Cream', 'blue', 'Yellow', 'Teal'],
    ['Pastel Pink', 'blue', 'Yellow', 'Orange'],
    ['Blush', 'purple', 'Cream', 'Pastel Pink'],
    ['Amethyst', 'purple', 'Pastel Pink', 'Pastel Pink']
  ] },
  { name: 'King Protea', group: 'basic', starters: ['White', 'Purple', 'Red'], hybrids: [
    ['Blush', 'blue', 'White', 'Purple'],
    ['Russet', 'blue', 'Red', 'Red'],
    ['Sunset', 'purple', 'Russet', 'Russet']
  ] },
  { name: 'Lily', group: 'basic', starters: ['White', 'Yellow', 'Teal'], hybrids: [
    ['Golden Yellow', 'blue', 'White', 'Yellow'],
    ['Mauve', 'blue', 'Teal', 'Teal'],
    ['Black Velvet', 'purple', 'Mauve', 'Mauve']
  ] },
  { name: 'Mooncycle Rose', group: 'basic', starters: ['Pink', 'Blue', 'Teal'], hybrids: [
    ['Mauve', 'blue', 'Pink', 'Blue'],
    ['Cream', 'blue', 'Teal', 'Teal'],
    ['Black Velvet', 'purple', 'Mauve', 'Mauve']
  ] },
  { name: 'Moss Rose', group: 'advanced', starters: ['White', 'Purple', 'Yellow'], hybrids: [
    ['Fuchsia', 'blue', 'White', 'Purple'],
    ['Tangerine', 'blue', 'Purple', 'Yellow'],
    ['Blush', 'purple', 'Fuchsia', 'White'],
    ['Alpenglow', 'gold', 'Blush', 'Blush'],
    ['Amberglow', 'gold', 'Blush', 'Yellow']
  ] },
  { name: 'Petunia', group: 'basic', starters: ['White', 'Red', 'Purple'],
    note: "All Petunia recipes come from a single guide and haven't been confirmed by players.",
    hybrids: [
    ['Dawn', 'blue', 'White', 'Red'],
    ['Lavender', 'blue', 'Purple', 'Purple'],
    ['Sky Blue', 'purple', 'Dawn', 'Lavender']
  ] },
  { name: 'Stock', group: 'advanced', starters: ['Purple', 'Pink', 'Teal'], hybrids: [
    ['Fuchsia', 'blue', 'Purple', 'Pink'],
    ['Primrose', 'blue', 'Pink', 'Teal'],
    ['Twilight', 'purple', 'Fuchsia', 'Purple'],
    ['Nightstar', 'gold', 'Twilight', 'Primrose'],
    ['Dusty', 'gold', 'Twilight', 'Twilight', 'Guides disagree: some say two Twilight make Black Velvet instead of Dusty.']
  ] },
  { name: 'Sunflower', group: 'basic', starters: ['Red', 'Yellow', 'Green'], hybrids: [
    ['Tangerine', 'blue', 'Red', 'Yellow'],
    ['Cream', 'blue', 'Green', 'Green'],
    ['Pastel Pink', 'purple', 'Tangerine', 'Cream']
  ] },
  { name: 'Winter Adonis', group: 'advanced', starters: ['White', 'Red', 'Orange'], hybrids: [
    ['Cream', 'blue', 'White', 'Orange'],
    ['Blush', 'blue', 'White', 'Red'],
    ['Sky Blue', 'purple', 'Cream', 'White'],
    ['Frostwhite', 'gold', 'Sky Blue', 'White']
  ] }
];
