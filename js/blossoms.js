// Flat SVG blossoms. window.blossom(species, colorName) returns an inline <svg> string.
(function () {
  // [petal, shade (inner/outline), centre, optional second hue for inner petals]
  var C = {
    'White': ['#FFFFFF', '#8495AA', '#F2C230'],
    'Purple': ['#9A5CD0', '#6B33A0', '#F6D04D'],
    'Blue': ['#4F7FE0', '#2C519F', '#F6D04D'],
    'Red': ['#DF3B3B', '#A51F2B', '#F6C945'],
    'Orange': ['#F5892A', '#C75A0C', '#FFD65A'],
    'Yellow': ['#FBD12F', '#D69A00', '#A8620F'],
    'Teal': ['#2FB5AC', '#177A77', '#FBE27A'],
    'Pink': ['#F27BAA', '#C84479', '#FFD65A'],
    'Green': ['#8DBF3F', '#557F1E', '#5B3E12'],
    'Blue Ice': ['#CDEBFA', '#6FAFD2', '#FFFFFF'],
    'Blush': ['#F9BFC0', '#DB7F8A', '#F4C04A'],
    'Baby Blue': ['#A6CBF7', '#5E8FD0', '#FFF1AE'],
    'Black Velvet': ['#4B2444', '#220D22', '#D8A23C'],
    'Canary': ['#FFEC4A', '#D8B400', '#E28A1B'],
    'Lime': ['#C4E247', '#809F17', '#F3F7B0'],
    'Coral': ['#FA7564', '#CA4236', '#FFE08A'],
    'Sky Blue': ['#74C8F2', '#2F87BC', '#FFF3B0'],
    'Rose Pink': ['#E85C93', '#AE2E64', '#FFD877'],
    'Starlace': ['#C9D3FF', '#6F7ED0', '#FFF6C2', '#FFFFFF'],
    'Saffron': ['#F7A81B', '#BF6F00', '#8E3B0B'],
    'Jade Gold': ['#B9C95A', '#72872B', '#F0C23C'],
    'Champagne': ['#F6E3BC', '#C49F5E', '#B87D2B', '#F3B9A5'],
    'Pastel Pink': ['#FDD3E1', '#E58DAE', '#F6C64A'],
    'Violet': ['#7560D6', '#47349E', '#FFD65A'],
    'Cream': ['#FFF2C9', '#CFAE62', '#E3952B'],
    'Amethyst': ['#AE6FC2', '#723A88', '#F3D9FA'],
    'Russet': ['#B4522D', '#77301A', '#F0B35A'],
    'Sunset': ['#F4713E', '#BC3D3B', '#FFD45C', '#D9468B'],
    'Golden Yellow': ['#FFBE0B', '#C78300', '#8A4B08'],
    'Mauve': ['#BC86A8', '#87507A', '#F5DCA0'],
    'Fuchsia': ['#DE2E9C', '#981566', '#FFD24A'],
    'Tangerine': ['#FF7A12', '#C24F00', '#FFD23F'],
    'Alpenglow': ['#F98CA6', '#C45080', '#FFE27A', '#FFB45C'],
    'Amberglow': ['#FFB12E', '#C9700A', '#8F3A0A', '#E4572E'],
    'Dawn': ['#FBC3B5', '#D97C82', '#F6C445', '#FFE59A'],
    'Lavender': ['#C3AEEF', '#866BC4', '#FFF0A8'],
    'Primrose': ['#FBF08A', '#C2AE20', '#E89A2C'],
    'Twilight': ['#4A55A8', '#2A2F6B', '#F4B6D8'],
    'Nightstar': ['#2E3672', '#151A45', '#FFE46B', '#8D7BE0'],
    'Dusty': ['#B9A3AC', '#816A76', '#EBD3A0'],
    'Frostwhite': ['#F4FCFF', '#7FB2CC', '#8FCBEA', '#BFE6F8']
  };
  var GREEN = '#4E8A3A', LEAF = '#77AE4C', HALO = '#FFFAF3';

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
  function polar(deg, r) {
    var a = (deg - 90) * Math.PI / 180;
    return [+(32 + r * Math.cos(a)).toFixed(1), +(32 + r * Math.sin(a)).toFixed(1)];
  }

  var draw = {
    'Agapanthus': function (p, s, c, q) {
      function floret(x, y, fill) {
        return ring(6, 0, path('M' + x + ' ' + y + 'q-4.8-4 0-9.2q4.8 5.2 0 9.2z', fill, s, 1), x, y) +
          dot(x, y, 1.7, c, s, .5);
      }
      var spots = [[32, 13], [17, 20], [47, 20], [13, 36], [51, 36], [23, 48], [41, 48]];
      var out = line('M32 34V62', GREEN, 3.5);
      spots.forEach(function (at) { out += line('M32 36L' + at[0] + ' ' + at[1], GREEN, 1.6); });
      spots.forEach(function (at) { out += floret(at[0], at[1], p); });
      return out + floret(32, 29, q);
    },
    'Amaryllis': function (p, s, c, q) {
      var outer = path('M32 32C20 25 21 11 32 2C43 11 44 25 32 32Z', p, s, 1.2) + line('M32 28V9', s, 1);
      var inner = path('M32 32C20 26 22 14 32 5C42 14 44 26 32 32Z', q, s, 1.2) + line('M32 28V12', s, 1);
      return ring(3, 60, outer) + ring(3, 0, inner) +
        ring(6, 0, path('M32 32L29.5 27L32 17L34.5 27Z', '#FFF8E6')) +
        line('M32 32q2 7 8 9M32 32q-1 8 2 12', '#7A8F2A', 1.2) +
        dot(40, 41, 1.8, c, s, .6) + dot(34, 44, 1.8, c, s, .6) + dot(32, 32, 3, '#C9D96A');
    },
    'Bellflower': function (p, s, c, q) {
      return line('M30 14C30 6 38 2 46 4', GREEN, 3) +
        path('M43 4q10-3 15 6q-10 4-15-6z', LEAF) +
        path('M30 13C16 14 14 28 13 37C12 44 9 48 4 51C12 52 17 52 19 49C20 55 23 58 26 61C28 56 29 53 32 52C35 53 36 56 38 61C41 58 44 55 45 49C47 52 52 52 60 51C55 48 52 44 51 37C50 28 46 14 30 13Z', p, s, 1.6) +
        path('M19 49C25 44 39 44 45 49C40 49 36 50 32 52C28 50 24 49 19 49Z', q, s, 1) +
        line('M30 17C24 24 22 35 19 47M32 17C32 28 32 38 32 49M35 17C41 24 43 35 45 47', s, 1.2) +
        line('M32 49V57', s, 1.4) + dot(32, 58, 2.4, c, s, .8) +
        path('M21 17q4-6 9-3q5-4 10 2q-5 0-6 3q-3-4-5 0q-3-3-8-2z', GREEN);
    },
    'Canna': function (p, s, c, q) {
      return line('M32 46V63', GREEN, 4) + path('M32 62C20 60 16 50 17 43C27 47 31 54 32 62Z', LEAF) +
        path('M29 40C14 38 2 28 7 15C11 20 13 14 18 16C24 20 29 30 29 40Z', p, s, 1.2) +
        path('M35 40C48 40 63 30 58 18C54 23 52 17 47 20C40 24 35 31 35 40Z', p, s, 1.2) +
        path('M31 40C22 28 20 14 29 2C31 8 37 5 39 10C45 18 40 30 31 40Z', p, s, 1.2) +
        path('M32 43C24 35 20 24 24 17C28 21 30 19 33 24C37 30 36 37 32 43Z', q, s, 1) +
        path('M31 40C38 35 50 37 52 46C47 44 47 51 41 49C37 52 33 47 31 40Z', q, s, 1.2) +
        line('M31 40C29 28 30 18 31 10', s, 1) +
        dot(42, 43, 1.3, c) + dot(39, 46, 1.1, c) + dot(45, 46, 1, c) +
        path('M27 39q5 2 9 0q0 7-4 9q-5-2-5-9z', GREEN);
    },
    'Daisy': function (p, s, c, q) {
      var petal = function (fill, top) {
        return path('M30.6 30L28.6 ' + (top + 5) + 'C28.4 ' + (top - 1.5) + ' 35.6 ' + (top - 1.5) + ' 35.4 ' + (top + 5) + 'L33.4 30Z', fill, s, .9);
      };
      return ring(14, 0, petal(p, 3)) + (q !== p ? ring(14, 12.86, petal(q, 12)) : '') +
        dot(32, 32, 9, '#F7C325', '#B77A06', 1.4) + dot(32, 32, 4.5, '#E59A10') +
        dot(29, 29, 1.2, '#FFE680') + dot(35, 30, 1, '#FFE680');
    },
    'Dwarf Dahlia': function (p, s, c, q) {
      var petal = function (len, w, fill) {
        var top = 32 - len;
        return path('M32 32C' + (32 - w) + ' ' + (32 - len * .5) + ' ' + (32 - w) + ' ' + (top + 3) + ' 32 ' + top +
          'C' + (32 + w) + ' ' + (top + 3) + ' ' + (32 + w) + ' ' + (32 - len * .5) + ' 32 32Z', fill, s, 1);
      };
      return ring(12, 0, petal(30, 9, p)) + ring(10, 18, petal(21, 8, q)) +
        ring(7, 0, petal(13, 6.5, p)) + dot(32, 32, 4.2, c, s, 1);
    },
    'King Protea': function (p, s, c, q) {
      var bract = function (len, w, fill) {
        return path('M32 44C' + (32 - w) + ' 36 ' + (32 - w * .8) + ' ' + (44 - len * .6) + ' 32 ' + (44 - len) +
          'C' + (32 + w * .8) + ' ' + (44 - len * .6) + ' ' + (32 + w) + ' 36 32 44Z', fill, s, 1);
      };
      var out = line('M32 46V63', GREEN, 4) + path('M32 60q-14 2-18-9q13-2 18 9zM32 60q14 2 18-9q-13-2-18 9z', LEAF);
      [-112, 112, -84, 84, -56, 56, -28, 28, 0].forEach(function (a) {
        var len = Math.abs(a) > 60 ? 31 : Math.abs(a) > 40 ? 36 : 40;
        out += turn(a, bract(len, 8, p), 32, 44);
      });
      out += path('M16 40C16 28 23 20 32 20C41 20 48 28 48 40C44 48 20 48 16 40Z', '#FFF3E4', s, 1.2);
      [[32, 23], [26, 25], [38, 25], [21, 31], [29, 30], [36, 30], [43, 31], [32, 36], [24, 37], [40, 37]].forEach(function (at) {
        out += dot(at[0], at[1], 2, c === '#FFFFFF' ? s : c, s, .4);
      });
      [-70, -46, -22, 0, 22, 46, 70].forEach(function (a) { out += turn(a, bract(19, 6, q), 32, 46); });
      return out;
    },
    'Lily': function (p, s, c, q) {
      var petal = function (fill) {
        return path('M32 32C24 26 24 14 30 7C32 4 36 1 40 3C36 5 36 8 37 11C41 19 39 27 32 32Z', fill, s, 1.1) +
          line('M32 28C31 21 32 14 33 9', s, .9);
      };
      var out = ring(3, 0, petal(p)) + ring(3, 60, petal(q));
      [30, 90, 150, 210, 270, 330].forEach(function (a) {
        var f = polar(a - 6, 10), g = polar(a + 8, 12);
        out += dot(f[0], f[1], 1.1, s) + dot(g[0], g[1], .9, s);
      });
      [15, 75, 135, 255, 315].forEach(function (a) {
        var tip = polar(a, 19);
        out += line('M32 32L' + tip[0] + ' ' + tip[1], '#6E8F2E', 1.2) +
          '<ellipse cx="' + tip[0] + '" cy="' + tip[1] + '" rx="3" ry="1.6" fill="#9A4A14" transform="rotate(' + a + ' ' + tip[0] + ' ' + tip[1] + ')"/>';
      });
      return out + dot(32, 32, 3, '#A9C64A');
    },
    'Mooncycle Rose': function (p, s, c, q) {
      return ring(3, 60, path('M32 32L22 3Q32-1 42 3Z', GREEN)) +
        ring(5, 0, path('M32 34C14 30 12 12 24 6C29 3 35 3 40 6C52 12 50 30 32 34Z', p, s, 1.3)) +
        ring(5, 36, path('M32 34C20 30 19 18 27 14C31 12 34 12 37 14C45 18 44 30 32 34Z', q, s, 1.2)) +
        dot(32, 32, 11, p, s, 1.2) +
        line('M32 32c0-2.5 3.5-2.5 3.5 .5c0 4-7 4.5-7-.5c0-6 10-7 10.5 0c.5 7-8 11-13 6M24 27c2-6 11-9 16-3', s, 1.8);
    },
    'Moss Rose': function (p, s, c, q) {
      var out = ring(5, 0, path('M32 33C18 29 9 17 15 9C20 3 27 5 32 10C37 5 44 3 49 9C55 17 46 29 32 33Z', p, s, 1.3)) +
        ring(5, 0, path('M32 32C26 28 22 21 25 18C28 16 30 18 32 20C34 18 36 16 39 18C42 21 38 28 32 32Z', q));
      for (var i = 0; i < 10; i++) {
        var tip = polar(i * 36 + 12, i % 2 ? 11 : 8);
        out += line('M32 32L' + tip[0] + ' ' + tip[1], '#C98A00', 1) + dot(tip[0], tip[1], 2.1, '#FFCF24', '#A86F00', .7);
      }
      return out + dot(32, 32, 3, '#E8A200');
    },
    'Petunia': function (p, s, c, q) {
      var out = path('M32 3C40 3 47 9 49 15C56 16 62 25 60 33C59 37 57 39 55 41C57 49 51 58 43 59C39 59 35 58 32 55C29 58 25 59 21 59C13 58 7 49 9 41C7 39 5 37 4 33C2 25 8 16 15 15C17 9 24 3 32 3Z', p, s, 1.5);
      if (q !== p) out += dot(32, 32, 18, q);
      out += ring(5, 0, line('M32 32V7', s, 1.8) + line('M32 22l-4-6M32 22l4-6', s, .9));
      return out + ring(5, 36, path('M32 32L28 23Q32 19 36 23Z', s)) +
        dot(32, 32, 7, s) + dot(32, 32, 3.6, '#FFE27A');
    },
    'Stock': function (p, s, c, q) {
      var floret = function (x, y, r, fill) {
        var out = '';
        for (var i = 0; i < 5; i++) {
          var a = i * 72 * Math.PI / 180;
          out += dot(+(x + r * .62 * Math.sin(a)).toFixed(1), +(y - r * .62 * Math.cos(a)).toFixed(1), +(r * .56).toFixed(1), fill, s, .9);
        }
        return out + dot(x, y, +(r * .5).toFixed(1), fill) + dot(x, y, +(r * .25).toFixed(1), c);
      };
      return line('M32 14V63', GREEN, 3) +
        path('M32 61C22 62 15 55 14 47C24 48 31 53 32 61ZM32 61C42 62 49 55 50 47C40 48 33 53 32 61Z', LEAF) +
        floret(32, 7, 5.5, q) + floret(26, 16, 7, p) + floret(39, 19, 7.5, p) +
        floret(24, 29, 8.5, p) + floret(40, 33, 9, q) + floret(27, 43, 9.5, p);
    },
    'Sunflower': function (p, s, c, q) {
      return ring(14, 0, path('M32 32C25 22 27 10 32 1C37 10 39 22 32 32Z', p, s, 1)) +
        ring(14, 12.86, path('M32 32C27 24 28 17 32 9C36 17 37 24 32 32Z', q, s, 1)) +
        dot(32, 32, 13, '#5A3517', '#341C08', 1.5) + dot(32, 32, 8, '#3E230D') +
        ring(10, 0, dot(32, 21.8, 1.2, '#B9822F')) + ring(5, 20, dot(32, 27, 1.1, '#8C5E22'));
    },
    'Winter Adonis': function (p, s, c, q) {
      var frond = line('M32 32V4M32 17l-6-7M32 17l6-7M32 11l-4-5M32 11l4-5', '#3F8B3B', 2.4);
      var cup = function (top, w, fill) {
        return path('M32 32C' + (32 - w) + ' 27 ' + (32 - w - 1) + ' ' + (top + 2) + ' ' + (32 - 3) + ' ' + top +
          'Q32 ' + (top + 3) + ' 35 ' + top + 'C' + (32 + w + 1) + ' ' + (top + 2) + ' ' + (32 + w) + ' 27 32 32Z', fill, s, 1.1) +
          line('M32 ' + (top + 7) + 'V' + (top + 13), '#FFFFFF', 1.4);
      };
      var out = ring(8, 22.5, frond) + ring(7, 0, cup(8, 9, p)) + ring(5, 26, cup(17, 8, q)) +
        dot(32, 32, 6, '#A7C83A', '#5C7A16', 1);
      return out + ring(8, 0, dot(32, 27, 1.5, '#F5B719'));
    }
  };

  window.blossom = function (species, colorName) {
    var c = C[colorName] || C.White;
    // Two-hue colours use the fourth entry for inner petals; others reuse the petal tone.
    var inner = c[3] || c[0];
    var body = draw[species] ? draw[species](c[0], c[1], c[2], inner) : dot(32, 32, 24, c[0], c[1], 2);
    // A pale copy underneath, stroked wider, keeps the flower clear of a disc in a similar colour.
    var halo = body
      .replace(/ stroke(-width|-linejoin|-linecap)?="[^"]*"/g, '')
      .replace(/fill="(?!none)[^"]*"/g, 'fill="' + HALO + '"')
      .replace(/<(path|circle|ellipse) /g, '<$1 stroke="' + HALO + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" ');
    return '<svg class="blossom" viewBox="-3 -3 70 70" aria-hidden="true" focusable="false">' + halo + body + '</svg>';
  };
})();
