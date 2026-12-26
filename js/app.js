(function () {
  var species = window.PP_DATA.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var LABEL = { blue: 'Blue', purple: 'Purple', gold: 'Gold' };
  var RANK = { blue: 1, purple: 2, gold: 3 };
  var TITLES = { breeding: 'Breeding chart', checklist: 'My checklist' };
  var HAVE_KEY = 'pp-flowers-have';
  var HIDE_KEY = 'pp-flowers-hide';
  var ARROW = '<svg class="arrow" viewBox="0 0 20 16" focusable="false"><path d="M2 8h15M11 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var state = { q: '', rarity: '', hide: false };
  var rows = [];  // breeding chart, one per species
  var tiles = []; // checklist, one per starter or hybrid
  var cards = []; // checklist, one per species
  var have = Object.create(null); // id -> true; may hold ids this version doesn't know
  var saveFailed = false;
  var view = '';

  function $(id) { return document.getElementById(id); }
  var search = $('search'), filters = $('filters'), result = $('result'), empty = $('empty');
  var checklist = $('view-checklist'), onlyMissing = $('only-missing');

  function slug(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function rowId(sp, color) { return slug(sp) + '--' + slug(color); }

  function rarityOf(sp, color) {
    var found = sp.hybrids.filter(function (h) { return h[0] === color; })[0];
    return found ? found[1] : 'starter';
  }

  // Every recipe of a species, ordered blue, purple, gold, alternates after the recipe they repeat.
  function recipesOf(sp) {
    var list = [];
    sp.hybrids.forEach(function (h) {
      var color = h[0], rarity = h[1];
      list.push({ color: color, rarity: rarity, parents: [h[2], h[3]], note: h[4] || sp.note });
      (sp.alternates || []).forEach(function (alt) {
        if (alt.color === color) list.push({ color: color, rarity: rarity, parents: alt.parents, note: alt.note || sp.note });
      });
    });
    return list.sort(function (a, b) { return RANK[a.rarity] - RANK[b.rarity]; });
  }

  function disc(sp, color, rarity, extra) {
    return '<span class="disc ' + rarity + (extra || '') + '">' + window.blossom(sp.name, color) + '</span>';
  }

  // Keeps each colour name on one line so a pair only breaks after the ×.
  function solid(name) { return name.replace(/ /g, '\u00a0'); }

  function recipeHtml(sp, r, i, list) {
    var a = r.parents[0], b = r.parents[1];
    var tier = r.rarity;
    var cls = 'recipe tier-' + tier +
      (!list[i - 1] || list[i - 1].rarity !== tier ? ' first' : '') +
      (!list[i + 1] || list[i + 1].rarity !== tier ? ' last' : '');
    var text = solid(a) + (a === b ? ' ×\u00a02' : '\u00a0× ' + solid(b));
    return '<li class="' + cls + '">' +
      '<span class="sr-only">' + r.color + ', ' + r.rarity + ', from ' + (a === b ? 'two ' + a : a + ' and ' + b) +
        (r.note ? ', unconfirmed' : '') + '<span class="mine"></span></span>' +
      '<span class="viz" aria-hidden="true">' +
        '<span class="parents"><span class="pair">' + disc(sp, a, rarityOf(sp, a)) + '<span class="times">×</span>' +
          disc(sp, b, rarityOf(sp, b)) + '</span><span class="from">' + text + '</span></span>' +
        ARROW +
        '<span class="result-flower">' + disc(sp, r.color, r.rarity, ' big') +
          '<span class="about"><b>' + r.color + '</b><span class="word ' + r.rarity + '">' + LABEL[r.rarity] + '</span>' +
          '<span class="ready-word" hidden>Ready</span>' +
          (r.note ? '<span class="unconfirmed">Unconfirmed</span>' : '') + '</span></span>' +
      '</span></li>';
  }

  function buildChartRow(sp) {
    var recipes = recipesOf(sp);
    var li = document.createElement('li');
    li.className = 'card';
    li.innerHTML = '<h3>' + sp.name + '</h3><ol class="recipes" aria-label="' + sp.name + ' recipes">' +
      recipes.map(function (r, i) { return recipeHtml(sp, r, i, recipes); }).join('') + '</ol>';
    $('rows-' + sp.group).appendChild(li);
    var items = li.querySelectorAll('.recipe');
    rows.push({ el: li, data: sp, recipes: recipes.map(function (r, i) {
      var el = items[i];
      return {
        el: el,
        r: r,
        discs: el.querySelectorAll('.disc'), // parent, parent, result
        colors: r.parents.concat(r.color),
        mine: el.querySelector('.mine'),
        word: el.querySelector('.ready-word')
      };
    }) });
  }

  function buildNotes() {
    var seen = [];
    species.forEach(function (sp) {
      recipesOf(sp).forEach(function (r) {
        var text = r.note;
        if (!text || seen.indexOf(sp.name + text) !== -1) return;
        seen.push(sp.name + text);
        var li = document.createElement('li');
        li.innerHTML = '<b>' + sp.name + ':</b> ' + text;
        $('notes').appendChild(li);
      });
    });
  }

  function buildCard(sp) {
    var flowers = sp.starters.map(function (s) { return { color: s, rarity: 'starter' }; })
      .concat(sp.hybrids.slice().sort(function (a, b) { return RANK[a[1]] - RANK[b[1]]; })
        .map(function (h) { return { color: h[0], rarity: h[1] }; }));
    var recipes = recipesOf(sp);
    var section = document.createElement('section');
    section.className = 'card';
    section.setAttribute('aria-labelledby', 'c-' + slug(sp.name));
    section.innerHTML = '<div class="card-head"><h2 id="c-' + slug(sp.name) + '">' + sp.name + '</h2><p></p></div>' +
      '<ul class="tiles">' + flowers.map(function (f) {
        var id = rowId(sp.name, f.color);
        return '<li><label class="tile">' +
          '<input type="checkbox" data-id="' + id + '" autocomplete="off" aria-label="' + f.color + ' ' + sp.name +
            '" aria-describedby="r-' + id + ' b-' + id + '">' +
          disc(sp, f.color, f.rarity) + '<b>' + f.color + '</b>' +
          '<span class="word ' + f.rarity + '" id="r-' + id + '">' + (LABEL[f.rarity] || 'Starter') + '</span>' +
          (f.rarity === 'starter' ? '<span id="b-' + id + '"></span>' : '<span class="ready" id="b-' + id + '"></span>') +
        '</label></li>';
      }).join('') + '</ul>';
    $('cards').appendChild(section);

    var items = section.querySelectorAll('li');
    var own = flowers.map(function (f, i) {
      return {
        el: items[i],
        box: items[i].querySelector('input'),
        ready: items[i].querySelector('.ready'),
        id: rowId(sp.name, f.color),
        // One [parent id, parent id] pair per recipe that makes this flower.
        pairs: recipes.filter(function (r) { return r.color === f.color; }).map(function (r) {
          return r.parents.map(function (p) { return rowId(sp.name, p); });
        })
      };
    });
    tiles = tiles.concat(own);
    cards.push({ el: section, count: section.querySelector('.card-head p'), tiles: own });
  }

  function buildFilters() {
    var counts = { '': 0, blue: 0, purple: 0, gold: 0 };
    species.forEach(function (sp) {
      sp.hybrids.forEach(function (h) { counts['']++; counts[h[1]]++; });
    });
    filters.innerHTML = ['', 'blue', 'purple', 'gold'].map(function (r) {
      return '<button type="button" data-rarity="' + r + '" aria-pressed="false">' +
        (r ? '<i class="swatch ' + r + '" aria-hidden="true"></i>' : '') +
        (LABEL[r] || 'All') + ' <span>' + counts[r] + '</span></button>';
    }).join('');
  }

  function has(text, q) { return text.toLowerCase().indexOf(q) !== -1; }

  function applyFilters() {
    var q = state.q.trim().toLowerCase().replace(/\s+/g, ' ');
    var total = 0;
    var shownIn = { basic: 0, advanced: 0 };

    rows.forEach(function (row) {
      var whole = has(row.data.name, q);
      var colors = [];
      row.recipes.forEach(function (item) {
        var r = item.r;
        var match = (whole || has(r.color, q) || has(r.parents[0], q) || has(r.parents[1], q)) &&
          (!state.rarity || r.rarity === state.rarity);
        item.el.classList.toggle('dim', !match);
        if (match && colors.indexOf(r.color) === -1) colors.push(r.color);
      });
      row.el.hidden = !colors.length;
      if (colors.length) shownIn[row.data.group]++;
      total += colors.length;
    });

    Object.keys(shownIn).forEach(function (group) {
      $('rows-' + group).parentNode.hidden = !shownIn[group];
    });
    $('chart').classList.toggle('partial', !shownIn.basic || !shownIn.advanced);
    empty.hidden = total > 0;
    var message = total + ' ' + (state.rarity ? state.rarity + ' ' : '') + (total === 1 ? 'hybrid' : 'hybrids');
    if (result.textContent !== message) result.textContent = message;
    filters.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.rarity === state.rarity));
    });
    saveUrl();
  }

  // Ready to breed: both parents are owned and the result isn't.
  function canBreed(resultId, parentIds) {
    return !have[resultId] && parentIds.every(function (id) { return have[id]; });
  }

  // Shows the saved marks on the breeding chart. Display only.
  function renderChartMarks() {
    rows.forEach(function (row) {
      row.recipes.forEach(function (item) {
        var ids = item.colors.map(function (c) { return rowId(row.data.name, c); });
        ids.forEach(function (id, i) { item.discs[i].classList.toggle('own', !!have[id]); });
        var ready = canBreed(ids[2], ids.slice(0, 2));
        item.el.classList.toggle('can-breed', ready);
        item.word.hidden = !ready;

        var mine = item.colors.filter(function (c, i) {
          return have[ids[i]] && item.colors.indexOf(c) === i;
        });
        // The result is read first when it is one of them.
        if (have[ids[2]]) mine.unshift(mine.pop());
        var names = mine.length > 1 ? mine.slice(0, -1).join(', ') + ' and ' + mine[mine.length - 1] : mine[0];
        var text = ready ? '. Ready to breed.' : mine.length ? '. You have ' + names + '.' : '';
        if (item.mine.textContent !== text) item.mine.textContent = text;
      });
    });
  }

  function renderMarks() {
    var owned = 0;
    cards.forEach(function (card) {
      var mine = 0, shown = 0;
      card.tiles.forEach(function (t) {
        var got = !!have[t.id];
        t.box.checked = got;
        if (got) mine++;
        t.el.hidden = state.hide && got;
        if (!t.el.hidden) shown++;
        if (t.ready) {
          var ready = t.pairs.some(function (pair) { return canBreed(t.id, pair); });
          var text = ready ? 'Ready to breed' : '';
          if (t.ready.textContent !== text) t.ready.textContent = text;
        }
      });
      card.count.textContent = mine + ' of ' + card.tiles.length;
      card.el.hidden = !shown;
      owned += mine;
    });
    var message = 'You have ' + owned + ' of ' + tiles.length;
    if ($('count').textContent !== message) $('count').textContent = message;
    $('bar').style.width = (owned / tiles.length * 100) + '%';
    $('all-done').hidden = owned < tiles.length;
    document.querySelectorAll('.key .marked').forEach(function (li) { li.hidden = !owned; });
    renderChartMarks();
    onlyMissing.setAttribute('aria-pressed', String(state.hide));
  }

  // null means storage can't be read; bad data counts as no marks.
  function readHave() {
    var raw;
    try { raw = window.localStorage.getItem(HAVE_KEY); } catch (e) { return null; }
    var set = Object.create(null);
    try {
      var list = JSON.parse(raw);
      if (Array.isArray(list)) {
        list.forEach(function (id) { if (typeof id === 'string') set[id] = true; });
      }
    } catch (e) { /* ignore malformed data */ }
    return set;
  }

  function readHide(fallback) {
    try { return window.localStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return fallback; }
  }

  function showSaveState(failed) {
    $('unsaved').hidden = !failed;
    $('saved').hidden = failed;
  }

  function store(key, value) {
    try {
      window.localStorage.setItem(key, value);
      saveFailed = false;
    } catch (e) {
      saveFailed = true;
    }
    showSaveState(saveFailed);
  }

  function setHave(id, owned) {
    // Start from what is stored now so another tab's marks survive, unless saving
    // has been failing, in which case only memory is up to date.
    if (!saveFailed) have = readHave() || have;
    if (owned) have[id] = true;
    else delete have[id];
    store(HAVE_KEY, JSON.stringify(Object.keys(have)));
  }

  function isShown(el) { return !el.closest('[hidden]'); }

  // Redraw, and if that hid the tile the person was on, move to the next
  // visible checkbox, or to the toggle when there is none.
  function renderKeepingFocus(el) {
    var box = el && el.type === 'checkbox' && checklist.contains(el) ? el : null;
    renderMarks();
    if (!box || view !== 'checklist' || isShown(box)) return;
    var next = tiles.filter(function (t) {
      return (box.compareDocumentPosition(t.box) & Node.DOCUMENT_POSITION_FOLLOWING) && isShown(t.box);
    })[0];
    (next ? next.box : onlyMissing).focus();
  }

  function refresh() {
    if (saveFailed) return;
    have = readHave() || have;
    state.hide = readHide(state.hide);
    renderKeepingFocus(document.activeElement);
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

  function showView() {
    var next = location.hash === '#checklist' ? 'checklist' : 'breeding';
    var lost = view && $('view-' + view).contains(document.activeElement);
    view = next;
    Object.keys(TITLES).forEach(function (name) {
      $('view-' + name).hidden = name !== view;
    });
    document.querySelectorAll('.views a').forEach(function (a) {
      if (a.dataset.view === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = TITLES[view] + ' · Petit Planet flowers';
    if (lost) document.querySelector('.views a[aria-current]').focus();
  }

  species.forEach(buildChartRow);
  species.forEach(buildCard);
  buildNotes();
  buildFilters();
  readUrl();
  have = readHave() || have;
  state.hide = readHide(false);
  try { window.localStorage.setItem(HAVE_KEY + '-test', '1'); window.localStorage.removeItem(HAVE_KEY + '-test'); }
  catch (e) { showSaveState(true); }
  showView();
  renderMarks();
  applyFilters();

  search.addEventListener('input', function () {
    state.q = search.value;
    applyFilters();
  });
  filters.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    state.rarity = button.dataset.rarity;
    applyFilters();
  });
  $('clear').addEventListener('click', function () {
    state.q = '';
    state.rarity = '';
    search.value = '';
    applyFilters();
    search.focus();
  });
  checklist.addEventListener('change', function (event) {
    var box = event.target;
    if (box.type !== 'checkbox') return;
    setHave(box.dataset.id, box.checked);
    renderKeepingFocus(box);
  });
  onlyMissing.addEventListener('click', function () {
    state.hide = !state.hide;
    store(HIDE_KEY, state.hide ? '1' : '0');
    renderMarks();
  });
  window.addEventListener('hashchange', showView);
  window.addEventListener('storage', function (event) {
    if (event.key === null || event.key === HAVE_KEY || event.key === HIDE_KEY) refresh();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) refresh();
  });
})();
