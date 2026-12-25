(function () {
  var species = window.PP_DATA.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var LABEL = { blue: 'Blue', purple: 'Purple', gold: 'Gold' };
  var state = { q: '', rarity: '' };
  var sections = [];

  var chart = document.getElementById('chart');
  var search = document.getElementById('search');
  var filters = document.getElementById('filters');
  var result = document.getElementById('result');
  var empty = document.getElementById('empty');

  function slug(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function rowId(sp, color) { return slug(sp) + '--' + slug(color); }

  function flower(sp, color, isHybrid) {
    var inner = window.blossom(sp, color) + '<span>' + color + '</span>';
    return isHybrid
      ? '<a class="flower parent-link" href="#' + rowId(sp, color) + '" data-target="' + rowId(sp, color) + '">' + inner + '</a>'
      : '<span class="flower">' + inner + '</span>';
  }

  function buildSpecies(sp) {
    var hybridNames = sp.hybrids.map(function (h) { return h[0]; });
    var notes = sp.note ? [sp.note] : [];

    var rows = sp.hybrids.map(function (h) {
      var color = h[0], rarity = h[1], note = h[4] || sp.note;
      if (h[4]) notes.push(h[4]);
      function parent(name) { return flower(sp.name, name, hybridNames.indexOf(name) !== -1); }
      return '<tr role="row" id="' + rowId(sp.name, color) + '" tabindex="-1">' +
        '<th scope="row" role="rowheader" class="c-hybrid"><span class="hybrid">' +
          '<span class="disc ' + rarity + '">' + window.blossom(sp.name, color) + '</span>' +
          '<span class="name">' + color + (note ? ' <small class="unconfirmed">Unconfirmed</small>' : '') + '</span>' +
        '</span></th>' +
        '<td role="cell" class="c-rarity"><span class="tag ' + rarity + '">' + LABEL[rarity] + '</span></td>' +
        '<td role="cell" class="c-a">' + parent(h[2]) + '</td>' +
        '<td role="cell" class="c-plus">+</td>' +
        '<td role="cell" class="c-b">' + parent(h[3]) + '</td>' +
      '</tr>';
    }).join('');

    var section = document.createElement('section');
    section.className = 'species';
    section.setAttribute('aria-labelledby', 'h-' + slug(sp.name));
    section.innerHTML =
      '<div class="about">' +
        '<div class="title">' + window.blossom(sp.name, sp.starters[0] === 'White' ? sp.starters[1] : sp.starters[0]) +
          '<h2 id="h-' + slug(sp.name) + '">' + sp.name + '</h2></div>' +
        '<p>Starter colors</p>' +
        '<ul class="starters">' + sp.starters.map(function (s) { return '<li>' + flower(sp.name, s) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '<div class="recipes">' +
        '<table role="table"><caption class="sr-only">' + sp.name + ' breeding recipes</caption>' +
          '<colgroup><col class="w-hybrid"><col class="w-rarity"><col class="w-parent"><col class="w-plus"><col class="w-parent"></colgroup>' +
          '<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Hybrid</th><th scope="col" role="columnheader">Rarity</th>' +
            '<th scope="colgroup" role="columnheader" colspan="3">Parents</th></tr></thead>' +
          '<tbody role="rowgroup">' + rows + '</tbody></table>' +
        notes.map(function (n) { return '<p class="note">' + n + '</p>'; }).join('') +
      '</div>';
    chart.appendChild(section);

    var trs = section.querySelectorAll('tbody tr');
    sections.push({
      el: section,
      data: sp,
      rows: sp.hybrids.map(function (h, i) { return { el: trs[i], h: h }; }),
      notes: section.querySelectorAll('.note')
    });
  }

  function buildFilters() {
    var counts = { '': 0, blue: 0, purple: 0, gold: 0 };
    species.forEach(function (sp) {
      sp.hybrids.forEach(function (h) { counts['']++; counts[h[1]]++; });
    });
    filters.innerHTML = ['', 'blue', 'purple', 'gold'].map(function (r) {
      return '<button type="button" class="' + (r || 'all') + '" data-rarity="' + r + '" aria-pressed="false">' +
        (LABEL[r] || 'All') + ' <span>' + counts[r] + '</span></button>';
    }).join('');
  }

  function has(text, q) { return text.toLowerCase().indexOf(q) !== -1; }

  function apply() {
    var q = state.q.trim().toLowerCase().replace(/\s+/g, ' ');
    var total = 0;

    sections.forEach(function (s) {
      var wholeSpecies = has(s.data.name, q);
      var shown = 0, unconfirmed = [];
      s.rows.forEach(function (row) {
        var h = row.h;
        var match = (wholeSpecies || has(h[0], q) || has(h[2], q) || has(h[3], q)) &&
          (!state.rarity || h[1] === state.rarity);
        row.el.hidden = !match;
        if (match) {
          shown++;
          if (h[4]) unconfirmed.push(h[4]);
        }
      });
      s.el.hidden = !shown;
      s.notes.forEach(function (n) {
        n.hidden = n.textContent !== s.data.note && unconfirmed.indexOf(n.textContent) === -1;
      });
      total += shown;
    });

    empty.hidden = total > 0;
    var message = total + ' ' + (state.rarity ? state.rarity + ' ' : '') + (total === 1 ? 'hybrid' : 'hybrids');
    if (result.textContent !== message) result.textContent = message;

    filters.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.rarity === state.rarity));
    });
    saveUrl();
  }

  function saveUrl() {
    try {
      var params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.rarity) params.set('rarity', state.rarity);
      var query = params.toString();
      history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
    } catch (e) { /* some browsers refuse this on file:// */ }
  }

  function readUrl() {
    var params = new URLSearchParams(location.search);
    state.q = params.get('q') || '';
    var rarity = (params.get('rarity') || '').toLowerCase();
    state.rarity = LABEL.hasOwnProperty(rarity) ? rarity : '';
    search.value = state.q;
  }

  function clearFilters() {
    state.q = '';
    state.rarity = '';
    search.value = '';
    apply();
  }

  var flashTimer;
  function jumpTo(id) {
    var row = document.getElementById(id);
    if (!row) return;
    if (row.hidden) clearFilters();
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    row.focus({ preventScroll: true });
    clearTimeout(flashTimer);
    document.querySelectorAll('.flash').forEach(function (el) { el.classList.remove('flash'); });
    void row.offsetWidth;
    row.classList.add('flash');
    flashTimer = setTimeout(function () { row.classList.remove('flash'); }, 2000);
  }

  species.forEach(buildSpecies);
  buildFilters();
  readUrl();
  apply();

  search.addEventListener('input', function () {
    state.q = search.value;
    apply();
  });
  filters.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    state.rarity = button.dataset.rarity;
    apply();
  });
  chart.addEventListener('click', function (event) {
    var link = event.target.closest('.parent-link');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    jumpTo(link.dataset.target);
  });
  document.getElementById('clear').addEventListener('click', function () {
    clearFilters();
    search.focus();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      document.getElementById('toolbar').classList.toggle('stuck', !entries[0].isIntersecting);
    }).observe(document.getElementById('sentinel'));
  }
})();
