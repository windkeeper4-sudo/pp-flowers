// Flat SVG drawings of food ingredients, in the manner of blossoms.js.
// window.ingredient(name) returns an inline <svg> string.
(function () {
  var HALO = '#FFFAF3', LEAF = '#77AE4C', GREEN = '#4E8A3A', DEEP = '#356B27';

  function path(d, fill, stroke, width) {
    return '<path d="' + d + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 1.2) + '" stroke-linejoin="round"' : '') + '/>';
  }
  function line(d, color, width) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (width || 1.2) + '" stroke-linecap="round"/>';
  }
  function dot(x, y, r, fill, stroke, width) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 1.2) + '"' : '') + '/>';
  }
  function oval(x, y, rx, ry, fill, stroke, deg, width) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (width || 1.2) + '"' : '') +
      (deg ? ' transform="rotate(' + deg + ' ' + x + ' ' + y + ')"' : '') + '/>';
  }
  function group(transform, body) { return '<g transform="' + transform + '">' + body + '</g>'; }

  // [fill, outline, light] for the generic fruit and vegetable in each colour.
  var TONES = {
    '': ['#F59A3C', '#B85F0E', '#FFCB7D'],
    Red: ['#E0453D', '#9E2521', '#F68A7E'],
    Yellow: ['#F8CB2E', '#AD8100', '#FFE68A'],
    Green: ['#8CBF3F', '#4E7A1C', '#C6E27C'],
    Blue: ['#5B82D6', '#31509A', '#9DB8F0']
  };
  var VEG = {
    '': ['#77AE4C', '#416F29', '#A9D27A'],
    Green: ['#4F9140', '#2C5E22', '#86BD68'],
    Red: ['#B8436B', '#7E2546', '#DE7F9C'],
    Yellow: ['#EDC53A', '#9C7A06', '#FBE38A']
  };

  function fruit(t) {
    var ball = function (x, y, r) { return dot(x, y, r, t[0], t[1], 1.4) + oval(x - r * .35, y - r * .4, r * .28, r * .18, t[2], null, -35); };
    return line('M22 29Q26 14 36 9M44 27Q40 16 36 9', '#6E4A22', 2.4) +
      path('M36 10Q44 1 57 7Q50 18 36 10Z', LEAF, DEEP, 1) +
      ball(19, 37, 13.5) + ball(45, 36, 13.5) + ball(32, 47, 14);
  }
  function vegetable(t) {
    var leaf = function (d, rib) { return path(d, t[0], t[1], 1.4) + line(rib, t[2], 2); };
    return leaf('M29 45C12 43 3 30 8 16C13 19 14 13 20 14C29 18 33 32 29 45Z', 'M28 42C22 33 18 27 15 22') +
      leaf('M35 45C52 43 61 30 56 16C51 19 50 13 44 14C35 18 31 32 35 45Z', 'M36 42C42 33 46 27 49 22') +
      leaf('M32 45C21 35 19 18 32 4C45 18 43 35 32 45Z', 'M32 42V15') +
      path('M18 40C24 40 29 43 32 46C35 43 40 40 46 40C47 52 42 61 32 61C22 61 17 52 18 40Z', '#F4F1D8', '#9AA66A', 1.4) +
      line('M32 47V58M25 46Q26 53 29 57M39 46Q38 53 35 57', '#B9C285', 1.4);
  }

  function fish(body, dark, fin, marks) {
    return path('M43 32L60 18Q56 32 60 46Z', fin, dark, 1.4) +
      path('M22 20Q32 7 41 18Z', fin, dark, 1.4) + path('M27 43Q33 56 40 46Z', fin, dark, 1.4) +
      path('M4 32C12 17 32 12 48 30Q49 32 48 34C32 52 12 47 4 32Z', body, dark, 1.6) +
      marks +
      line('M20 21Q26 32 20 43', dark, 1.4) + dot(13, 29, 3.6, '#FFFFFF', dark, 1) + dot(12.4, 29, 1.8, '#2A1A14') +
      line('M5 34q4 1 7-1', dark, 1.2);
  }

  function flower(x, y, r) {
    var out = '';
    for (var i = 0; i < 5; i++) out += group('rotate(' + i * 72 + ' ' + x + ' ' + y + ')',
      path('M' + x + ' ' + y + 'C' + (x - r * .75) + ' ' + (y - r * .35) + ' ' + (x - r * .6) + ' ' + (y - r * 1.15) + ' ' + x + ' ' + (y - r) +
        'C' + (x + r * .6) + ' ' + (y - r * 1.15) + ' ' + (x + r * .75) + ' ' + (y - r * .35) + ' ' + x + ' ' + y + 'Z', '#F58FB6', '#B9487A', 1.2));
    return out + dot(x, y, r * .28, '#FFD65A', '#B77A06', 1);
  }

  function ear(x, y, deg) {
    var out = line('M' + x + ' ' + y + 'v30', '#B98716', 2.2);
    var grain = function (gx, gy, a) { return oval(gx, gy, 3.3, 6, '#F4C53C', '#A8760A', a, 1.1); };
    out += grain(x, y - 12, 0);
    [-6, 2, 10].forEach(function (dy) {
      out += grain(x - 4, y + dy - 2, -32) + grain(x + 4, y + dy - 2, 32);
    });
    out += line('M' + x + ' ' + (y - 17) + 'v-5M' + (x - 6) + ' ' + (y - 11) + 'l-3-6M' + (x + 6) + ' ' + (y - 11) + 'l3-6', '#C99518', 1.2);
    return deg ? group('rotate(' + deg + ' 32 52)', out) : out;
  }

  var draw = {
    'Potato': function () {
      return path('M9 40C6 28 17 17 31 16C40 15 44 11 51 15C61 21 60 36 52 45C44 54 33 55 23 53C15 51 11 47 9 40Z', '#D6A466', '#8E6232', 1.6) +
        path('M16 27C22 20 34 21 40 19C34 25 23 25 16 27Z', '#EBC48C') +
        line('M22 37q3-2 5 0M40 30q3-2 5 0M34 45q3-2 5 0M49 38q2-1 3 0', '#8E6232', 1.8) +
        dot(24.5, 38.5, .9, '#8E6232') + dot(42.5, 31.5, .9, '#8E6232');
    },
    'Rice': function () {
      var grains = '';
      [[22, 23, -30], [31, 17, 10], [40, 22, 35], [26, 29, 50], [36, 27, -40], [46, 29, -15], [18, 30, 20], [32, 32, 85]].forEach(function (g) {
        grains += oval(g[0], g[1], 1.4, 3, '#FFFFFF', '#B7A488', g[2], .9);
      });
      return path('M9 34C10 22 19 24 21 17C26 8 39 8 43 17C47 24 55 23 55 34Z', '#FFFFFF', '#B7A488', 1.4) + grains +
        path('M6 33H58C57 46 47 56 32 56C17 56 7 46 6 33Z', '#4F86B8', '#2C5578', 1.6) +
        line('M12 40Q32 47 52 40', '#CDE3F3', 2.4) + path('M22 55h20l-2 5H24Z', '#3D6E9B', '#2C5578', 1.2);
    },
    'Cabbage': function () {
      return path('M32 60C16 60 3 49 5 33C6 27 9 23 12 23C14 11 23 6 32 9C41 6 50 11 52 23C55 23 58 27 59 33C61 49 48 60 32 60Z', '#8DBF52', '#4C7C27', 1.6) +
        dot(32, 30, 20, '#C9E38A', '#6E9A36', 1.4) +
        line('M32 49C32 38 33 24 36 14M32 36Q24 31 18 22M33 30Q41 26 46 19', '#F3F9D6', 2) +
        path('M6 34C16 35 27 42 32 59C17 60 6 49 6 34Z', '#A6D066', '#4C7C27', 1.4) +
        path('M58 34C48 35 37 42 32 59C47 60 58 49 58 34Z', '#9AC85A', '#4C7C27', 1.4) +
        line('M30 55Q24 46 12 39M34 55Q40 46 52 39', '#E6F3B8', 1.6);
    },
    'Corn': function () {
      var cob = path('M32 3C43 8 45 22 44 36C43 48 39 56 32 56C25 56 21 48 20 36C19 22 21 8 32 3Z', '#FFD43B', '#B47F00', 1.6) +
        line('M26 9Q23 30 27 54M32 4V55M38 9Q41 30 37 54', '#D89F0C', 1.3) +
        line('M24 14q8 3 16 0M21 22q11 4 22 0M20 30q12 4 24 0M20 38q12 4 24 0M22 46q10 4 20 0', '#D89F0C', 1.3) +
        line('M28 12v4M26 25v4M26 33v4', '#FFF0A8', 2.2);
      var husk = path('M32 61C16 58 8 44 10 22C20 29 22 40 32 49Z', '#8DBF52', '#4C7C27', 1.6) +
        path('M32 61C48 58 56 44 54 22C44 29 42 40 32 49Z', '#77AE4C', '#4C7C27', 1.6) +
        line('M31 58C22 52 16 42 14 32M33 58C42 52 48 42 50 32', '#C4E38E', 1.4);
      return group('rotate(28 32 32)', cob + husk + line('M32 59v4', GREEN, 4));
    },
    'Pineapple': function () {
      var crown = function (d, f) { return path(d, f, DEEP, 1.3); };
      return crown('M30 24C20 22 14 16 12 8C21 9 28 14 32 22Z', '#5C9A3C') +
        crown('M34 24C44 22 50 16 52 8C43 9 36 14 32 22Z', '#5C9A3C') +
        crown('M27 25C23 16 23 8 25 3C31 8 34 15 34 24Z', '#77AE4C') +
        crown('M31 25C32 15 36 8 41 5C41 13 40 19 37 25Z', '#77AE4C') +
        oval(32, 42, 17, 20, '#F7BC2E', '#A8700A', 0, 1.6) +
        line('M17 34L38 60M20 27L47 56M29 23L49 44M47 34L26 60M44 27L17 56M35 23L15 44', '#C98A0C', 1.4) +
        [[32, 33], [24, 41], [40, 41], [32, 49], [32, 24.5], [18, 49], [46, 49]].slice(0, 4).map(function (p) {
          return dot(p[0], p[1], 1.7, '#FFE58A');
        }).join('');
    },
    'Pepper': function () {
      return path('M39 17C51 18 56 29 51 40C44 55 25 62 6 56C20 52 28 45 29 33C30 22 33 17 39 17Z', '#E2372E', '#8F1B18', 1.6) +
        path('M37 24C33 27 34 39 27 47C36 43 40 34 41 26Z', '#F4766A') +
        path('M32 19C33 14 37 13 40 14C42 9 46 6 52 5L54 9C49 10 46 12 46 16C50 17 52 20 52 24C48 21 45 24 42 22C39 19 36 22 32 19Z', '#5C9A3C', DEEP, 1.4);
    },
    'Melon': function () {
      return dot(29, 29, 24, '#C9DB8C', '#6F8A37', 1.6) +
        line('M14 11Q28 25 22 52M29 5Q42 25 36 53M5 27Q28 20 53 26M7 41Q27 33 51 40M43 8Q50 20 52 34', '#F4F6D2', 1.5) +
        line('M29 6q-1-5 6-4', '#6E5A22', 2.6) +
        path('M25 39H62C61 53 53 61 43 61C33 61 26 53 25 39Z', '#8CB24A', '#566F22', 1.5) +
        path('M29 40H58C57 50 51 56 43.5 56C36 56 30 50 29 40Z', '#FFA447', '#D9741C', 1) +
        oval(37, 43.5, 1, 1.8, '#FFE3A8', '#B8741C', -30, .7) + oval(43.5, 45, 1, 1.8, '#FFE3A8', '#B8741C', 0, .7) + oval(50, 43.5, 1, 1.8, '#FFE3A8', '#B8741C', 30, .7);
    },
    'Wheat': function () {
      return group('translate(0 -1)', ear(32, 30, -28) + ear(32, 30, 28) + ear(32, 26, 0)) +
        path('M24 49Q32 53 40 49L41 54Q32 58 23 54Z', '#D9603F', '#96331A', 1.2);
    },
    'Tomato': function () {
      return path('M32 17C40 11 59 17 59 35C59 50 47 59 32 59C17 59 5 50 5 35C5 17 24 11 32 17Z', '#EA4A34', '#9C2314', 1.6) +
        oval(17, 29, 4, 7, '#F98D75', null, 30) + line('M45 24Q53 32 51 43', '#C9351F', 2) +
        path('M32 18L24 9Q28 14 30 14L32 5L35 14Q38 13 41 9L38 18L50 18Q44 23 37 22L40 30L32 23L24 30L27 22Q20 23 14 18Z', '#5C9A3C', DEEP, 1.3);
    },
    'Strawberry': function () {
      var seeds = '';
      [[19, 26], [31, 28], [44, 26], [24, 36], [39, 36], [52, 31], [12, 31], [31, 43], [20, 45], [43, 45], [32, 53]].forEach(function (p) {
        seeds += oval(p[0], p[1], 1.2, 1.8, '#FFE08A', '#9C2314', 0, .6);
      });
      return path('M32 61C16 54 5 39 6 27C7 17 16 14 23 17Q32 12 41 17C48 14 57 17 58 27C59 39 48 54 32 61Z', '#E73E45', '#98161F', 1.6) + seeds +
        path('M32 17C27 23 19 24 13 22Q19 19 21 15Q16 12 12 13Q22 6 29 13L30 4H35L36 13Q43 6 52 13Q47 12 43 15Q45 19 51 22C45 24 37 23 32 17Z', '#5C9A3C', DEEP, 1.3);
    },
    'Carrot': function () {
      return path('M37 22C30 12 32 5 37 3C41 8 42 14 41 21Z', '#77AE4C', DEEP, 1.2) +
        path('M41 23C45 12 52 8 58 9C58 16 52 22 44 25Z', '#77AE4C', DEEP, 1.2) +
        path('M40 21C38 9 45 3 50 2C53 9 49 17 43 23Z', '#5C9A3C', DEEP, 1.2) +
        path('M33 19C39 14 52 26 47 32C38 44 20 56 5 61C9 46 21 29 33 19Z', '#F7862A', '#B5520A', 1.6) +
        line('M29 26l7 4M22 35l7 3M17 45l5 2M40 33l-5-2M31 44l-4-2', '#C95F0C', 1.6) +
        line('M31 22Q22 31 17 39', '#FFB56B', 2.4);
    },
    'Eggplant': function () {
      return path('M38 18C50 20 60 34 55 47C49 61 29 64 18 55C8 46 11 35 21 33C30 31 29 19 38 18Z', '#7A3F9E', '#4A1F66', 1.6) +
        path('M17 46C18 40 24 38 29 36C27 42 23 47 17 46Z', '#A871C8') +
        path('M32 19C35 13 41 12 44 14Q45 7 52 3L56 7Q51 9 50 15C56 17 57 24 55 30Q51 24 47 27Q47 21 42 23Q39 19 32 19Z', '#6FA342', DEEP, 1.4);
    },
    'Cucumber': function () {
      var body = group('rotate(-38 30 28)', oval(30, 28, 30, 10.5, '#4E9440', '#2A5A22', 0, 1.6) +
        line('M7 25Q30 19 54 25', '#9CCB72', 2.4) +
        [[13, 31], [22, 33], [33, 31], [43, 33], [51, 29], [27, 27], [39, 26]].map(function (p) { return dot(p[0], p[1], 1.1, '#C8E69A'); }).join(''));
      var slice = dot(45, 47, 14, '#3F7F33', '#2A5A22', 1.4) + dot(45, 47, 11, '#DDF0B4') + dot(45, 47, 5, '#C6E28A');
      for (var i = 0; i < 6; i++) slice += group('rotate(' + i * 60 + ' 45 47)', oval(45, 42.5, 1, 2, '#F8F6D8', '#8AAA4E', 0, .7));
      return body + slice;
    },
    'Apple': function () {
      return path('M32 18C38 11 58 12 58 32C58 48 47 61 39 59Q32 55 25 59C17 61 6 48 6 32C6 12 26 11 32 18Z', '#D93A3F', '#8F171F', 1.6) +
        oval(18, 29, 4, 8, '#F4807A', null, 25) + line('M32 19Q31 9 36 4', '#6E4A22', 3) +
        path('M34 11Q42 2 53 7Q45 17 34 11Z', LEAF, DEEP, 1);
    },
    'Avocado': function () {
      return path('M32 3C43 3 42 18 49 27C58 39 54 61 32 61C10 61 6 39 15 27C22 18 21 3 32 3Z', '#4F7A2A', '#2C4A14', 1.6) +
        path('M32 8C39 8 38 20 45 30C52 40 48 56 32 56C16 56 12 40 19 30C26 20 25 8 32 8Z', '#DDE88A', '#A9BC45', 1.2) +
        dot(32, 41, 11, '#8A522A', '#54300F', 1.4) + oval(28, 37, 3, 2, '#C08458', null, -35);
    },
    'Bamboo Shoot': function () {
      return path('M32 3C43 14 52 37 50 55Q32 65 14 55C12 37 21 14 32 3Z', '#D9B36C', '#855F26', 1.6) +
        path('M14 55C13 45 15 36 18 29C28 38 40 45 50 49V55Q32 65 14 55Z', '#B98A48', '#855F26', 1.4) +
        path('M50 49C49 36 45 26 41 19C35 30 24 39 15 42Q28 48 50 49Z', '#CBA05A', '#855F26', 1.4) +
        path('M22 24C28 24 36 20 40 17C37 11 34 7 32 3C28 8 25 14 22 24Z', '#9DBA54', '#5C7A22', 1.3) +
        line('M20 52v6M27 54v7M37 54v7M44 52v6', '#855F26', 1.2);
    },
    'Blueberry': function () {
      var berry = function (x, y, r) {
        return dot(x, y, r, '#5269B8', '#2A356B', 1.4) + oval(x - r * .4, y - r * .35, r * .3, r * .2, '#A7B6EC', null, -35) +
          path('M' + (x + 1) + ' ' + (y - r * .55) + 'l1.8 2.6 3.2-.4-2 2.6 1.4 3-3.2-1.2-2.4 2.2.2-3.2-2.8-1.6 3.2-.8z', '#2A356B');
      };
      return path('M34 16Q42 3 57 6Q52 19 34 16Z', LEAF, DEEP, 1) + berry(21, 27, 15) + berry(44, 33, 14) + berry(28, 47, 14);
    },
    'Cactus Fruit': function () {
      var spines = '';
      [[25, 24], [38, 23], [20, 34], [32, 32], [44, 33], [26, 43], [39, 43], [32, 53], [21, 50], [43, 51]].forEach(function (p) {
        spines += oval(p[0], p[1], 2, 1.5, '#F59AC0') + line('M' + p[0] + ' ' + p[1] + 'l-2-2.4M' + p[0] + ' ' + p[1] + 'l2-2.4', '#FFF1C4', 1);
      });
      return oval(32, 37, 19, 24, '#D23C7E', '#861D4C', 0, 1.6) + spines +
        path('M22 15Q32 7 42 15Q37 14 36 18Q32 13 28 18Q27 14 22 15Z', '#E9B23A', '#8F6208', 1.2);
    },
    'Dragon Fruit': function () {
      var scale = function (d) { return path(d, '#8CC152', '#4C7C27', 1.2); };
      return scale('M22 18C15 14 13 9 14 4C21 6 27 11 29 16Z') + scale('M35 16C37 10 42 5 49 3C49 10 46 15 41 19Z') +
        oval(32, 37, 21, 23, '#E5488E', '#96215A', 0, 1.6) +
        scale('M13 28C7 27 4 23 2 18C10 18 16 21 19 27Z') + scale('M51 28C57 27 60 23 62 18C54 18 48 21 45 27Z') +
        scale('M12 45C9 41 9 36 10 33C16 36 20 40 20 46Z') + scale('M52 45C55 41 55 36 54 33C48 36 44 40 44 46Z') +
        scale('M24 34C24 27 27 23 32 20C37 23 40 27 40 34Q32 29 24 34Z') +
        scale('M21 52C22 46 26 43 30 42C31 47 29 52 26 55Z') + scale('M43 52C42 46 38 43 34 42C33 47 35 52 38 55Z');
    },
    'Mango': function () {
      return path('M39 12C55 14 62 31 53 45C44 60 20 63 10 51C3 41 10 31 20 27C28 24 27 11 39 12Z', '#F9B429', '#B06D00', 1.6) +
        path('M42 14C55 17 59 31 53 43C50 30 43 26 36 24C37 18 39 15 42 14Z', '#EE6A32') +
        oval(20, 42, 4, 8, '#FFDA75', null, 45) + line('M39 12q0-5 3-8', '#6E4A22', 2.6) +
        path('M39 9Q27 0 17 8Q27 17 39 9Z', LEAF, DEEP, 1);
    },
    'Passion Fruit': function () {
      var seeds = '';
      [[35, 34], [43, 33], [31, 42], [39, 41], [47, 40], [35, 49], [43, 48]].forEach(function (p) {
        seeds += oval(p[0], p[1], 3.4, 3.8, '#FFC531', '#C98A00', 0, .8) + dot(p[0] + .4, p[1] + .6, 1.3, '#3A2614');
      });
      return dot(23, 24, 20, '#6B2A6E', '#3F1242', 1.6) + oval(15, 17, 3, 6, '#9C55A0', null, 40) + line('M23 5l2-3', '#6E8F2E', 2.4) +
        dot(39, 41, 21, '#7D3480', '#3F1242', 1.6) + dot(39, 41, 17, '#FBEBD0') + dot(39, 41, 13.5, '#F59F1E') + seeds;
    },
    'Plum': function () {
      return path('M32 15C42 10 57 19 56 36C55 51 44 60 32 58C20 60 9 51 8 36C7 19 22 10 32 15Z', '#8E3B78', '#56164A', 1.6) +
        line('M32 16C41 27 40 46 32 57', '#56164A', 1.6) + oval(18, 29, 3.5, 8, '#C070A8', null, 30) +
        line('M32 15q0-6 4-10', '#6E4A22', 3) + path('M34 11Q44 3 55 10Q45 18 34 11Z', LEAF, DEEP, 1);
    },
    'Garlic': function () {
      return path('M32 4C33 14 37 18 45 23C56 30 59 42 52 50C45 59 19 59 12 50C5 42 8 30 19 23C27 18 31 14 32 4Z', '#FBF3E6', '#A88B86', 1.6) +
        line('M31 14C28 26 17 30 19 53M32 16C33 28 31 40 32 56M34 15C36 26 47 31 45 53', '#C9A9B4', 1.6) +
        path('M50 38C50 46 45 52 40 55C50 55 55 48 55 41Z', '#E9D7DA') +
        line('M24 56l-2 5M30 57v5M36 57l1 5M41 56l3 4', '#A8875C', 1.4);
    },
    'Mushroom': function () {
      return path('M24 33H40C39 44 44 50 42 56Q32 63 22 56C20 50 25 44 24 33Z', '#F8E9CC', '#A98A5A', 1.6) +
        path('M4 34C4 18 17 6 32 6C47 6 60 18 60 34C52 40 12 40 4 34Z', '#C96F45', '#7E3A1C', 1.6) +
        oval(19, 24, 5, 3.6, '#F6DDBE', null, -30) + oval(37, 16, 4.5, 3.2, '#F6DDBE', null, 10) + oval(49, 28, 3.6, 3, '#F6DDBE', null, 35) +
        line('M28 41v8', '#E3CBA0', 2.2);
    },
    'Meat': function () {
      return path('M8 33C8 19 20 11 33 13C46 15 58 20 58 34C58 48 48 55 37 52C29 50 27 55 19 54C11 52 8 44 8 33Z', '#FBE3CE', '#9C4A40', 1.6) +
        path('M14 33C14 23 23 18 33 19C44 20 52 25 52 35C52 45 45 49 37 46C29 44 26 49 21 48C16 47 14 40 14 33Z', '#D9574F', '#A93730', 1.2) +
        dot(25, 30, 6, '#FFF7E8', '#C99A72', 1.4) + dot(25, 30, 2.2, '#E8C9A2') +
        line('M36 27q6 0 10 6M30 39q6-3 13 2M19 40l5 3', '#F6BDB0', 1.8);
    },
    'Egg': function () {
      return path('M22 7C32 7 40 23 40 35C40 46 33 53 23 53C13 53 5 46 5 35C5 23 12 7 22 7Z', '#E8B581', '#9C6B3C', 1.6) +
        oval(14, 24, 3, 7, '#F7D7B0', null, 28) +
        path('M42 22C52 22 60 37 60 47C60 56 52 61 43 61C34 61 27 56 27 47C27 37 33 22 42 22Z', '#FFF7E6', '#B59C78', 1.6) +
        oval(35, 38, 2.6, 6, '#FFFFFF', null, 28);
    },
    'Milk': function () {
      return path('M24 9H40V17C40 22 48 25 48 33V55Q48 61 42 61H22Q16 61 16 55V33C16 25 24 22 24 17Z', '#FFFFFF', '#7C93A8', 1.6) +
        path('M22 3H42V10H22Z', '#4F86B8', '#2C5578', 1.4) +
        path('M16 34H48V50H16Z', '#8FBFE4', '#4F7FA8', 1.2) +
        path('M32 36C36 41 37 43 37 45A5 4.6 0 0 1 27 45C27 43 28 41 32 36Z', '#FFFFFF') +
        line('M21 55v-2M21 30q1-3 4-5', '#D6E4F0', 2.4);
    },
    'Crab': function () {
      var claw = 'M14 27C4 28 1 17 6 11C8 9 10 9 11 10L10 17L16 11C22 14 22 25 14 27Z';
      var legs = line('M16 40L6 39L4 46M18 45L9 48L9 56M22 49L17 54L19 60', '#B8361C', 3.2);
      return legs + group('matrix(-1 0 0 1 64 0)', legs) +
        line('M17 36L11 26M47 36L53 26', '#B8361C', 4) +
        path(claw, '#F4623A', '#A32C14', 1.5) + group('matrix(-1 0 0 1 64 0)', path(claw, '#F4623A', '#A32C14', 1.5)) +
        line('M26 30v-8M38 30v-8', '#A32C14', 2.4) + dot(26, 21, 3.4, '#FFFFFF', '#A32C14', 1.2) + dot(38, 21, 3.4, '#FFFFFF', '#A32C14', 1.2) +
        dot(26, 21, 1.6, '#2A1A14') + dot(38, 21, 1.6, '#2A1A14') +
        oval(32, 40, 19, 13, '#F4623A', '#A32C14', 0, 1.6) + line('M27 42q5 4 10 0', '#A32C14', 1.8) +
        dot(22, 37, 1.6, '#FFA284') + dot(42, 37, 1.6, '#FFA284') + dot(32, 33, 1.4, '#FFA284');
    },
    'Lobster': function () {
      var claw = 'M19 30C8 30 3 20 7 10C9 6 13 4 15 5L13 16L20 7C27 12 27 25 19 30Z';
      var side = line('M26 36L19 29', '#96201A', 4.4) + path(claw, '#D9362B', '#861611', 1.5) +
        line('M25 40L14 40L10 47M26 45L17 48L15 55', '#96201A', 2.6) + line('M29 24Q24 8 30 2', '#96201A', 1.4);
      return side + group('matrix(-1 0 0 1 64 0)', side) +
        path('M32 52L20 62Q32 58 32 62Q32 58 44 62Z', '#D9362B', '#861611', 1.4) +
        path('M25 40H39L36 56H28Z', '#C92E24', '#861611', 1.4) + line('M27 45h10M28 50h8', '#861611', 1.4) +
        path('M32 20C40 22 41 34 39 43Q32 47 25 43C23 34 24 22 32 20Z', '#E4483A', '#861611', 1.6) +
        dot(28.5, 24, 2.2, '#2A1A14') + dot(35.5, 24, 2.2, '#2A1A14') + line('M32 30v9', '#F7887A', 2);
    },
    'Shrimp': function () {
      return line('M13 22Q18 2 50 5M15 24Q27 12 44 16', '#C4532F', 1.3) +
        path('M38 52L52 45Q53 51 60 52Q54 55 56 62Q46 60 38 56Z', '#F4713E', '#A8401C', 1.4) +
        path('M10 26C16 14 34 13 45 20C58 28 58 46 46 54L38 57C36 53 37 51 40 49C45 45 44 38 38 36C32 34 28 39 21 37C12 35 7 32 10 26Z', '#FF9B73', '#A8401C', 1.6) +
        line('M28 17Q23 26 26 37M39 19Q33 28 35 36M50 27Q43 30 40 37M55 39Q48 39 43 41M50 50Q46 46 41 47', '#D9603A', 1.6) +
        dot(17, 25, 2.6, '#2A1A14') + line('M22 38l-3 8M28 39l-1 8M34 37l2 8', '#C4532F', 1.8);
    },
    'Sea Urchin': function () {
      var out = '';
      for (var i = 0; i < 18; i++) out += group('rotate(' + i * 20 + ' 32 33)',
        path('M28.5 22L32 ' + (i % 2 ? 6 : 2) + 'L35.5 22Z', '#5B3A70', '#2F1B40', 1));
      return out + dot(32, 33, 17, '#6E4688', '#2F1B40', 1.4) + oval(26, 26, 5, 3, '#A27DBA', null, -35) +
        [[32, 33], [39, 27], [41, 38], [31, 42], [23, 36], [32, 24]].map(function (p) { return dot(p[0], p[1], 1.5, '#C7A8DA'); }).join('');
    },
    'Shellfish': function () {
      return path('M24 50L17 59H47L40 50Z', '#E39A74', '#A35A3C', 1.4) +
        path('M32 56L8 34C4 29 5 23 10 22C10 15 16 12 21 14C23 8 29 6 32 9C35 6 41 8 43 14C48 12 54 15 54 22C59 23 60 29 56 34Z', '#FFC9A8', '#A35A3C', 1.6) +
        line('M32 54L13 27M32 54L22 18M32 54V13M32 54L42 18M32 54L51 27', '#E08A66', 2) +
        line('M17 27L24 37M41 21l-3 10', '#FFE6D6', 1.8);
    },
    'Seafood': function () {
      var arm = 'M32 34L22 27C24 18 27 6 32 4C37 6 40 18 42 27Z';
      var out = '', spots = '';
      for (var i = 0; i < 5; i++) {
        out += group('rotate(' + i * 72 + ' 32 34)', path(arm, '#F58A3C', '#B5520A', 1.6));
        spots += group('rotate(' + i * 72 + ' 32 34)', dot(32, 24, 2, '#FFD08A') + dot(32, 15, 1.5, '#FFD08A'));
      }
      return out + dot(32, 34, 10.5, '#F58A3C') + spots + dot(32, 34, 3, '#FFD08A');
    },
    'Fish': function () { return fish('#F6A04D', '#9C5213', '#E87B35', line('M28 25q4 2 0 5M36 27q4 2 0 5M32 34q4 2 0 5', '#FFD09A', 1.8)); },
    'Freshwater Fish': function () {
      return fish('#8FB265', '#46612A', '#6E9248', [[29, 25], [37, 30], [29, 36], [39, 38], [42, 29]].map(function (p) {
        return dot(p[0], p[1], 2, '#56762F');
      }).join('') + line('M16 40Q30 47 43 37', '#E3EDB5', 3));
    },
    'Saltwater Fish': function () {
      return fish('#5D9BD6', '#245585', '#3A78B5', line('M22 30Q34 24 47 31', '#1F4F80', 3.2) + line('M16 40Q30 47 43 38', '#E4F2FC', 3.6));
    },
    'Grain': function () {
      var kernels = '';
      [[47, 55, -30], [53, 58, 40], [57, 52, 10], [50, 60, 80], [59, 59, -50]].forEach(function (g) {
        kernels += oval(g[0], g[1], 2.2, 3.6, '#F0C04A', '#8F6208', g[2], 1);
      });
      return path('M19 17C24 21 36 21 41 17C40 23 52 30 53 45C55 58 47 61 30 61C13 61 5 58 7 45C8 30 20 23 19 17Z', '#CFA875', '#7E5A2E', 1.6) +
        path('M19 17C16 11 17 7 20 5Q25 9 30 5Q35 9 40 5C43 8 44 11 41 17Q30 22 19 17Z', '#E0BE8C', '#7E5A2E', 1.4) +
        line('M19 18Q30 23 41 18', '#B4442A', 3) +
        line('M30 52V35', '#7E5A2E', 1.8) + [36, 41, 46].map(function (y) {
          return oval(26, y, 2.3, 4, '#F4D284', '#7E5A2E', -35, 1) + oval(34, y, 2.3, 4, '#F4D284', '#7E5A2E', 35, 1);
        }).join('') + oval(30, 32, 2.3, 4.2, '#F4D284', '#7E5A2E', 0, 1) + kernels;
    },
    'Flower': function () {
      return path('M36 48Q48 44 58 52Q48 62 36 48Z', LEAF, DEEP, 1.2) + path('M28 48Q16 44 6 52Q16 62 28 48Z', LEAF, DEEP, 1.2) + flower(32, 31, 25);
    },
    'Fruit or Flower': function () {
      return line('M14 31Q15 22 21 17', '#6E4A22', 2.4) + path('M19 19Q25 10 35 12Q30 22 19 19Z', LEAF, DEEP, 1) +
        dot(18, 40, 15, TONES[''][0], TONES[''][1], 1.5) + oval(13, 35, 3, 5, TONES[''][2], null, 35) +
        flower(45, 37, 17);
    },
    'Any Ingredient': function () {
      return line('M15 33C15 4 49 4 49 33', '#8A5A2A', 4.4) +
        dot(21, 30, 9, '#EA4A34', '#9C2314', 1.3) + path('M30 34C24 22 32 14 40 12C46 22 42 32 36 36Z', '#77AE4C', DEEP, 1.3) +
        oval(45, 30, 8, 10, '#F7C325', '#A8700A', 25, 1.3) +
        path('M8 34H56L50 58Q49 61 45 61H19Q15 61 14 58Z', '#D49A57', '#855524', 1.6) +
        line('M14 45H50M17 53H47M21 36l2 23M32 36v23M43 36l-2 23', '#A8702F', 1.6) +
        path('M6 31H58V37H6Z', '#E6B273', '#855524', 1.5);
    }
  };

  // Coloured fruit and vegetables are the generic drawing in that colour.
  draw.Fruit = function () { return fruit(TONES['']); };
  draw.Vegetable = function () { return vegetable(VEG['']); };
  ['Red', 'Yellow', 'Green', 'Blue'].forEach(function (color) {
    draw[color + ' Fruit'] = function () { return fruit(TONES[color]); };
  });
  ['Green', 'Red', 'Yellow'].forEach(function (color) {
    draw[color + ' Vegetable'] = function () { return vegetable(VEG[color]); };
  });

  var made = Object.create(null);
  window.ingredient = function (name) {
    if (!made[name]) {
      // Anything unknown gets the basket.
      var body = (Object.prototype.hasOwnProperty.call(draw, name) ? draw[name] : draw['Any Ingredient'])();
      // A pale copy underneath, stroked wider, keeps the drawing clear of a disc in a similar colour.
      var halo = body
        .replace(/ stroke(-width|-linejoin|-linecap)?="[^"]*"/g, '')
        .replace(/fill="(?!none)[^"]*"/g, 'fill="' + HALO + '"')
        .replace(/<(path|circle|ellipse) /g, '<$1 stroke="' + HALO + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" ');
      // Drawn on a 64 unit square, then eased inwards so the pale outline isn't clipped.
      made[name] = '<svg class="ing" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<g transform="translate(2.6 2.6) scale(.92)">' + halo + body + '</g></svg>';
    }
    return made[name];
  };
  window.ingredient.names = Object.keys(draw);
})();
