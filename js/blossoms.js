// Flower pictures. window.blossom(species, colorName) returns an <img> string of the picture in
// img/flowers, or, for a species with no pictures, a flat drawing as an inline <svg>.
(function () {
  // Only Petunia has no pictures.
  var NO_PICTURE = ['Petunia'];
  // Petunia's colours: [petal, shade (inner/outline), centre (unused), optional second hue for the middle]
  var C = {
    'White': ['#FFFFFF', '#8495AA', '#F2C230'],
    'Red': ['#DF3B3B', '#A51F2B', '#F6C945'],
    'Purple': ['#9A5CD0', '#6B33A0', '#F6D04D'],
    'Dawn': ['#FBC3B5', '#D97C82', '#F6C445', '#FFE59A'],
    'Lavender': ['#C3AEEF', '#866BC4', '#FFF0A8'],
    'Sky Blue': ['#74C8F2', '#2F87BC', '#FFF3B0']
  };
  var HALO = '#FFFAF3';

  function path(d, fill, stroke, width, extra) {
    return '<path d="' + d + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 1) + '" stroke-linejoin="round"' : '') +
      (extra || '') + '/>';
  }
  function dot(x, y, r, fill, stroke, width) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 1) + '"' : '') + '/>';
  }
  function line(d, color, width) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
  }
  function turn(deg, body, x, y) {
    return '<g transform="rotate(' + deg + ' ' + (x || 32) + ' ' + (y || 32) + ')">' + body + '</g>';
  }
  function ring(n, offset, body, x, y) {
    var out = '';
    for (var i = 0; i < n; i++) out += turn(offset + i * 360 / n, body, x, y);
    return out;
  }

  function petunia(p, s, q) {
    var out = path('M32 3C40 3 47 9 49 15C56 16 62 25 60 33C59 37 57 39 55 41C57 49 51 58 43 59C39 59 35 58 32 55C29 58 25 59 21 59C13 58 7 49 9 41C7 39 5 37 4 33C2 25 8 16 15 15C17 9 24 3 32 3Z', p, s, 1.5);
    if (q !== p) out += dot(32, 32, 18, q);
    out += ring(5, 0, line('M32 32V7', s, 1.8) + line('M32 22l-4-6M32 22l4-6', s, .9));
    return out + ring(5, 36, path('M32 32L28 23Q32 19 36 23Z', s)) +
      dot(32, 32, 7, s) + dot(32, 32, 3.6, '#FFE27A');
  }

  window.blossom = function (species, colorName) {
    if (NO_PICTURE.indexOf(species) === -1) {
      var slug = window.PPUI.slug;
      return '<img class="blossom" src="img/flowers/' + slug(species) + '--' + slug(colorName) +
        '.webp" width="132" height="132" alt="" decoding="async" loading="lazy">';
    }
    var c = C[colorName] || C.White;
    // Two-hue colours use the fourth entry for the middle; others reuse the petal tone.
    var body = petunia(c[0], c[1], c[3] || c[0]);
    // A pale copy underneath, stroked wider, keeps the flower clear of a disc in a similar colour.
    var halo = body
      .replace(/ stroke(-width|-linejoin|-linecap)?="[^"]*"/g, '')
      .replace(/fill="(?!none)[^"]*"/g, 'fill="' + HALO + '"')
      .replace(/<(path|circle|ellipse) /g, '<$1 stroke="' + HALO + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" ');
    return '<svg class="blossom" viewBox="-3 -3 70 70" aria-hidden="true" focusable="false">' + halo + body + '</svg>';
  };
})();
