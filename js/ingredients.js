// Pictures of food ingredients, img/ingredients/<name slug>.webp (104 x 104).
// window.ingredient(name) returns an <img> string.
(function () {
  // The names that have a picture: every ingredient in data-food.js.
  var named = Object.create(null);
  window.PP_FOODS.forEach(function (row) {
    row[3].forEach(function (text) { named[text.replace(/^[RS]:/, '')] = true; });
  });

  window.ingredient = function (name) {
    // Anything else gets the Any Ingredient picture, so nothing is requested that isn't there.
    return '<img class="ing" src="img/ingredients/' + window.PPUI.slug(named[name] ? name : 'Any Ingredient') +
      '.webp" width="104" height="104" alt="" decoding="async" loading="lazy">';
  };
})();
