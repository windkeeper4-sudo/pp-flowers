(function () {
  var species = window.PP_DATA.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var LABEL = { blue: 'Blue', purple: 'Purple', gold: 'Gold' };
  var RANK = { blue: 1, purple: 2, gold: 3 };
  // view -> [name in the browser title, second line of the heading, subtitle]
  var VIEWS = {
    breeding: ['Breeding chart', 'Flower crossbreeding chart', '14 flowers, 51 hybrids and their rarity'],
    checklist: ['My checklist', 'Flower checklist', '93 flower colors across 14 species'],
    food: ['Food cookbook', 'Food cookbook', '153 foods in four groups'],
    market: ['Weekly market', 'Weekly market', 'Crops in the market this week and next']
  };
  var store = window.PPStore, slug = window.PPUI.slug, keepStill = window.PPUI.keepStill;
  var HAVE_KEY = 'pp-flowers-have';
  var HIDE_KEY = 'pp-flowers-hide';
  var BREED_KEY = 'pp-flowers-breeding';
  var COUNT_KEY = 'pp-flowers-counts';
  var MAX_COUNT = 999;
  var GOAL = 8; // a hybrid with this many is marked
  var ARROW = '<svg class="arrow" viewBox="0 0 20 16" focusable="false"><path d="M2 8h15M11 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var state = { q: '', rarity: '', hide: false };
  var rows = [];  // breeding chart, one per species
  var tiles = []; // checklist, one per starter or hybrid
  var cards = []; // checklist, one per species
  // Saved marks, key -> { id: true }, or { id: n } for counts. May hold ids this version doesn't know.
  var marks = {};
  marks[HAVE_KEY] = Object.create(null);
  marks[BREED_KEY] = Object.create(null);
  marks[COUNT_KEY] = Object.create(null);
  var recipeById = Object.create(null); // breeding recipe id -> what the panel shows
  var panelItems = Object.create(null); // breeding recipe id -> its <li> in the panel
  var view = '';

  function $(id) { return document.getElementById(id); }
  var search = $('search'), filters = $('filters'), result = $('result'), empty = $('empty');
  var checklist = $('view-checklist'), onlyMissing = $('only-missing');
  var panel = $('now'), nowList = $('now-list'), nowTitle = $('h-now'), nowEmpty = $('now-empty');

  function rowId(sp, color) { return slug(sp) + '--' + slug(color); }
  // Parents are sorted so that reordering them in data.js keeps saved marks.
  function recipeId(sp, r) { return rowId(sp, r.color) + '--' + r.parents.map(slug).sort().join('--'); }
  function fromText(parents) { return parents[0] === parents[1] ? 'two ' + parents[0] : parents[0] + ' and ' + parents[1]; }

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
    var text = solid(a) + (a === b ? '\u00a0×\u00a02' : '\u00a0× ' + solid(b));
    return '<li class="' + cls + '">' +
      '<span class="sr-only">' + r.color + ', ' + r.rarity + ', from ' + fromText(r.parents) +
        (r.note ? ', unconfirmed' : '') + '<span class="mine"></span></span>' +
      '<span class="viz" aria-hidden="true">' +
        '<span class="parents"><span class="pair">' + disc(sp, a, rarityOf(sp, a)) + '<span class="times">×</span>' +
          disc(sp, b, rarityOf(sp, b)) + '</span><span class="from">' + text + '</span></span>' +
        ARROW +
        '<span class="result-flower">' + disc(sp, r.color, r.rarity, ' big') +
          '<span class="about"><b>' + r.color + '</b><span class="word ' + r.rarity + '">' + LABEL[r.rarity] + '</span>' +
          '<span class="ready-word" hidden>Ready</span>' +
          '<span class="goal-word" hidden>' + GOAL + ' reached</span>' +
          (r.note ? '<span class="unconfirmed">Unconfirmed</span>' : '') + '</span></span>' +
      '</span>' +
      '<button type="button" class="pick" data-id="' + recipeId(sp.name, r) + '" aria-pressed="false" aria-label="Breeding ' +
        r.color + ' ' + sp.name + ' from ' + fromText(r.parents) + '"></button></li>';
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
      var id = recipeId(sp.name, r);
      recipeById[id] = { sp: sp, r: r, resultId: rowId(sp.name, r.color) };
      return {
        el: el,
        id: id,
        pick: el.querySelector('.pick'),
        r: r,
        discs: el.querySelectorAll('.disc'), // parent, parent, result
        colors: r.parents.concat(r.color),
        mine: el.querySelector('.mine'),
        word: el.querySelector('.ready-word'),
        goal: el.querySelector('.goal-word')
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

  function stepButton(step, label, path) {
    return '<button type="button" data-step="' + step + '" aria-label="' + label + '">' +
      '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + path +
      '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
  }

  // Sits outside the tile's label so that using it doesn't toggle the checkbox.
  function stepperHtml(name) {
    return '<div class="stepper" hidden>' + stepButton(-1, 'One less ' + name, 'M3 8h10') +
      '<input type="text" inputmode="numeric" autocomplete="off" aria-label="How many ' + name + ' you have">' +
      stepButton(1, 'One more ' + name, 'M3 8h10M8 3v10') + '</div>';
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
          '<span class="meta"><span class="word ' + f.rarity + '" id="r-' + id + '">' + (LABEL[f.rarity] || 'Starter') + '</span>' +
          (f.rarity === 'starter' ? '<span id="b-' + id + '"></span>' : '<span class="ready" id="b-' + id + '"></span>') +
        '</span></label>' + (f.rarity === 'starter' ? '' : stepperHtml(f.color + ' ' + sp.name)) + '</li>';
      }).join('') + '</ul>';
    $('cards').appendChild(section);

    var items = section.querySelectorAll('li');
    var own = flowers.map(function (f, i) {
      return {
        el: items[i],
        box: items[i].querySelector('input'),
        name: f.color + ' ' + sp.name,
        hybrid: f.rarity !== 'starter',
        stepper: items[i].querySelector('.stepper'),
        field: items[i].querySelector('.stepper input'),
        steps: items[i].querySelectorAll('.stepper button'), // less, more
        ready: items[i].querySelector('.ready'),
        id: rowId(sp.name, f.color),
        // One [parent id, parent id] pair per recipe that makes this flower.
        pairs: recipes.filter(function (r) { return r.color === f.color; }).map(function (r) {
          return r.parents.map(function (p) { return rowId(sp.name, p); });
        }),
        recipeIds: recipes.filter(function (r) { return r.color === f.color; })
          .map(function (r) { return recipeId(sp.name, r); })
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
    // Shown only when it says something the filter buttons don't.
    result.classList.toggle('sr-only', !q && !state.rarity);
    filters.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.rarity === state.rarity));
    });
    saveUrl();
  }

  // Ready to breed: both parents are owned and the result isn't.
  function canBreed(resultId, parentIds) {
    var have = marks[HAVE_KEY];
    return !have[resultId] && parentIds.every(function (id) { return have[id]; });
  }

  // Shows the saved marks on the breeding chart. Display only.
  function renderChartMarks() {
    var have = marks[HAVE_KEY];
    rows.forEach(function (row) {
      row.recipes.forEach(function (item) {
        var ids = item.colors.map(function (c) { return rowId(row.data.name, c); });
        // How many of each of the three, for owned hybrids only; starters are never counted.
        var counts = ids.map(function (id, i) {
          return have[id] && !item.discs[i].classList.contains('starter') ? countOf(id) : 1;
        });
        ids.forEach(function (id, i) {
          var el = item.discs[i];
          el.classList.toggle('own', !!have[id]);
          el.classList.toggle('num', counts[i] > 1);
          el.classList.toggle('full', counts[i] >= GOAL);
          if (counts[i] > 1) el.dataset.count = counts[i];
          else delete el.dataset.count;
        });
        var reached = counts[2] >= GOAL;
        item.goal.hidden = !reached;
        var ready = canBreed(ids[2], ids.slice(0, 2));
        var breeding = !!marks[BREED_KEY][item.id];
        item.el.classList.toggle('can-breed', ready);
        item.el.classList.toggle('breeding', breeding);
        item.pick.setAttribute('aria-pressed', String(breeding));
        item.word.hidden = !ready && !breeding;
        item.word.textContent = breeding ? 'Breeding' : 'Ready';

        var mine = item.colors.map(function (c, i) {
          if (!have[ids[i]] || item.colors.indexOf(c) !== i) return '';
          return counts[i] > 1 ? c + ' (' + counts[i] + ')' : c;
        });
        // The result is read first when it is one of them.
        mine.unshift(mine.pop());
        mine = mine.filter(Boolean);
        var names = mine.length > 1 ? mine.slice(0, -1).join(', ') + ' and ' + mine[mine.length - 1] : mine[0];
        var owns = mine.length ? ' You have ' + names + '.' + (reached ? ' ' + GOAL + ' reached.' : '') : '';
        var text = breeding ? '. Breeding now.' + owns : ready ? '. Ready to breed.' : owns ? '.' + owns : '';
        if (item.mine.textContent !== text) item.mine.textContent = text;
      });
    });
  }

  function panelItem(id) {
    if (panelItems[id]) return panelItems[id];
    var info = recipeById[id], sp = info.sp, r = info.r;
    var a = r.parents[0], b = r.parents[1];
    var name = r.color + ' ' + sp.name;
    var spoken = name + ', from ' + fromText(r.parents);
    var li = document.createElement('li');
    li.dataset.id = id;
    li.innerHTML = '<span class="trio" aria-hidden="true">' + disc(sp, a, rarityOf(sp, a)) + '<span class="times">×</span>' +
        disc(sp, b, rarityOf(sp, b)) + ARROW + disc(sp, r.color, r.rarity) + '</span>' +
      '<span class="what-pair"><b>' + name + '</b><span>' + solid(a) + '\u00a0× ' + solid(b) + '</span></span>' +
      '<span class="acts">' +
        '<button type="button" class="got" aria-label="Got it: ' + spoken + '">Got it</button>' +
        '<button type="button" class="drop" aria-label="Remove: ' + spoken + '"><span>Remove</span>' +
          '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span>';
    panelItems[id] = li;
    return li;
  }

  // Lists the marked pairs, oldest first. Items already in place aren't moved, so they keep focus.
  function renderPanel() {
    var ids = Object.keys(marks[BREED_KEY]).filter(function (id) { return recipeById[id]; });
    var hadFocus = panel.contains(document.activeElement);
    Array.prototype.slice.call(nowList.children).forEach(function (li) {
      if (ids.indexOf(li.dataset.id) === -1) nowList.removeChild(li);
    });
    ids.forEach(function (id, i) {
      var li = panelItem(id);
      if (nowList.children[i] !== li) nowList.insertBefore(li, nowList.children[i] || null);
    });
    nowEmpty.hidden = ids.length > 0;
    nowTitle.hidden = nowList.hidden = !ids.length;
    $('now-count').textContent = ids.length;
    document.querySelector('.key .bred').hidden = !ids.length;
    if (hadFocus && !panel.contains(document.activeElement)) (ids.length ? nowTitle : nowEmpty).focus();
  }

  function renderMarks() {
    var have = marks[HAVE_KEY];
    var owned = 0, hybrids = 0, extras = false, full = 0;
    cards.forEach(function (card) {
      var mine = 0, shown = 0;
      card.tiles.forEach(function (t) {
        var got = !!have[t.id];
        t.box.checked = got;
        if (got) mine++;
        t.el.hidden = state.hide && got;
        if (!t.el.hidden) shown++;
        if (t.hybrid) {
          var n = countOf(t.id);
          var lost = !got && t.stepper.contains(document.activeElement);
          t.stepper.hidden = !got;
          if (lost) t.box.focus();
          // Leaves a half-typed number alone unless the count itself changed.
          if (document.activeElement !== t.field || t.n !== n) t.field.value = n;
          t.n = n;
          t.steps[0].setAttribute('aria-disabled', String(n <= 1));
          t.steps[1].setAttribute('aria-disabled', String(n >= MAX_COUNT));
          if (got) { hybrids += n; if (n > 1) extras = true; if (n >= GOAL) full++; }
        }
        if (t.ready) {
          var breeding = !got && t.recipeIds.some(function (id) { return marks[BREED_KEY][id]; });
          var ready = t.pairs.some(function (pair) { return canBreed(t.id, pair); });
          var reached = got && countOf(t.id) >= GOAL;
          var text = reached ? GOAL + ' reached' : breeding ? 'Breeding' : ready ? 'Ready' : '';
          t.ready.classList.toggle('bred', breeding);
          t.ready.classList.toggle('full', reached);
          if (t.ready.textContent !== text) t.ready.textContent = text;
        }
      });
      card.count.textContent = mine + ' of ' + card.tiles.length;
      card.el.hidden = !shown;
      owned += mine;
    });
    var message = 'You have ' + owned + ' of ' + tiles.length;
    if ($('count').textContent !== message) $('count').textContent = message;
    $('total').hidden = !extras;
    $('total').textContent = extras ? hybrids + ' hybrids in total' + (full ? ', ' + full + ' at ' + GOAL + ' or more' : '') : '';
    $('bar').style.width = (owned / tiles.length * 100) + '%';
    $('all-done').hidden = owned < tiles.length;
    document.querySelectorAll('.key .marked').forEach(function (li) { li.hidden = !owned; });
    document.querySelector('.key .numbered').hidden = !extras;
    document.querySelector('.key .at-goal').hidden = !full;
    renderChartMarks();
    renderPanel();
    onlyMissing.setAttribute('aria-pressed', String(state.hide));
  }

  function reload(key) { store.reload(marks, key); }
  function setMark(key, id, on) { store.setMark(marks, key, id, on); }
  function reloadCounts() { store.reloadCounts(marks, COUNT_KEY); }
  function countOf(id) { return marks[COUNT_KEY][id] || 1; }
  function setCount(id, n) { store.setCount(marks, COUNT_KEY, id, n); }

  // A flower starts at one when first marked, and unmarking it forgets the count.
  function setHave(id, on) {
    reload(HAVE_KEY);
    var had = !!marks[HAVE_KEY][id];
    setMark(HAVE_KEY, id, on);
    if (!on || !had) setCount(id, 1);
  }

  function tileOf(el) {
    var li = el.closest('li');
    return tiles.filter(function (t) { return t.el === li; })[0];
  }

  // What an announcement adds when a count has just reached the goal.
  function goalText(before, after) { return before < GOAL && after >= GOAL ? '. ' + GOAL + ' reached.' : ''; }

  // Saves a tile's new count, unless another tab has unmarked the flower. Returns
  // goalText for the change. The stepper is held still: "8 reached" can add a line above it.
  function changeCount(t, next) {
    var reached = '';
    keepStill(t.stepper, function () {
      reload(HAVE_KEY);
      reloadCounts();
      var before = countOf(t.id);
      if (marks[HAVE_KEY][t.id]) setCount(t.id, next(before));
      reached = goalText(before, countOf(t.id));
      renderMarks();
    });
    return reached;
  }

  function announceCount(t, reached) { $('count-announce').textContent = t.name + ': ' + countOf(t.id) + reached; }

  // Takes a typed number, clamped; anything else goes back to the saved count.
  function commitField(field) {
    var t = tileOf(field), text = field.value.trim();
    if (/^\d+$/.test(text) && Number(text) !== t.n) {
      var reached = changeCount(t, function () { return Math.max(1, Math.min(MAX_COUNT, Number(text))); });
      // Typing is only announced when it reaches the goal.
      $('count-announce').textContent = '';
      if (reached) announceCount(t, reached);
    }
    field.value = countOf(t.id);
  }

  function readHide(fallback) { return store.read(HIDE_KEY, fallback ? '1' : '0') === '1'; }

  function announce(message) { $('announce').textContent = message; }

  function flowerName(info) { return info.r.color + ' ' + info.sp.name; }

  // "Got it" and "Remove" in the panel: focus goes to the same button on the next pair.
  function leavePanel(button) {
    var li = button.closest('li');
    var id = li.dataset.id, info = recipeById[id];
    var next = li.nextElementSibling;
    var got = button.className === 'got';
    var more = 0, reached = '';
    if (got) {
      reload(HAVE_KEY);
      if (marks[HAVE_KEY][info.resultId]) {
        reloadCounts();
        var before = countOf(info.resultId);
        setCount(info.resultId, before + 1);
        more = countOf(info.resultId);
        reached = goalText(before, more);
      } else setHave(info.resultId, true);
    }
    setMark(BREED_KEY, id, false);
    renderMarks();
    var target = next && next.isConnected ? next.querySelector('.' + button.className)
      : nowList.children.length ? nowTitle : nowEmpty;
    target.focus();
    announce(flowerName(info) + (more ? ': you now have ' + more + (reached || '.') + ' Removed from Breeding now.'
      : got ? ' marked as yours and removed from Breeding now.' : ' removed from Breeding now.'));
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
    reload(HAVE_KEY);
    reload(BREED_KEY);
    reloadCounts();
    state.hide = readHide(state.hide);
    var redraw = function () { renderKeepingFocus(document.activeElement); };
    var chart = $('chart');
    // Someone reading further down the chart shouldn't see it move.
    if (view === 'breeding' && chart.getBoundingClientRect().top < 0) keepStill(chart, redraw);
    else redraw();
  }

  function saveUrl() {
    try {
      var params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.rarity) params.set('rarity', state.rarity);
      var clock = new URLSearchParams(location.search).get('now'); // the market view's test clock
      if (clock) params.set('now', clock);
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
    var hash = location.hash.slice(1);
    var next = VIEWS.hasOwnProperty(hash) ? hash : 'breeding';
    var lost = view && $('view-' + view).contains(document.activeElement);
    view = next;
    Object.keys(VIEWS).forEach(function (name) {
      $('view-' + name).hidden = name !== view;
    });
    document.querySelectorAll('.views a').forEach(function (a) {
      if (a.dataset.view === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = VIEWS[view][0] + ' · Petit Planet' + (view === 'breeding' || view === 'checklist' ? ' flowers' : '');
    document.querySelector('h1 .what').textContent = VIEWS[view][1];
    $('subtitle').textContent = VIEWS[view][2];
    document.querySelectorAll('footer [data-for]').forEach(function (el) {
      el.hidden = el.dataset.for.split(' ').indexOf(view) === -1;
    });
    if (lost) document.querySelector('.views a[aria-current]').focus();
  }

  species.forEach(buildChartRow);
  species.forEach(buildCard);
  buildNotes();
  buildFilters();
  readUrl();
  reload(HAVE_KEY);
  reload(BREED_KEY);
  reloadCounts();
  state.hide = readHide(false);
  store.probe();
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
    if (box.type !== 'checkbox') return commitField(box);
    var redraw = function () {
      setHave(box.dataset.id, box.checked);
      renderKeepingFocus(box);
    };
    // With missing only, a newly marked tile disappears, so there is nothing to hold still.
    if (state.hide) redraw();
    else keepStill(box, redraw);
  });
  checklist.addEventListener('click', function (event) {
    var button = event.target.closest('.stepper button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    var t = tileOf(button), step = Number(button.dataset.step);
    announceCount(t, changeCount(t, function (n) { return n + step; }));
  });
  checklist.addEventListener('focusin', function (event) {
    if (event.target.type === 'text') event.target.select();
  });
  // Junk that leaves the text as it was fires no change event.
  checklist.addEventListener('focusout', function (event) {
    if (event.target.type === 'text') commitField(event.target);
  });
  $('chart').addEventListener('click', function (event) {
    var pick = event.target.closest('.pick');
    if (!pick) return;
    var id = pick.dataset.id;
    var on = pick.getAttribute('aria-pressed') !== 'true';
    keepStill(pick, function () {
      setMark(BREED_KEY, id, on);
      renderMarks();
    });
    announce(flowerName(recipeById[id]) + (on ? ' added to' : ' removed from') + ' Breeding now.');
  });
  panel.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (button) leavePanel(button);
  });
  onlyMissing.addEventListener('click', function () {
    state.hide = !state.hide;
    store.write(HIDE_KEY, state.hide ? '1' : '0');
    renderMarks();
  });
  window.addEventListener('hashchange', showView);
  window.addEventListener('storage', function (event) {
    if (event.key === null || event.key === HAVE_KEY || event.key === BREED_KEY ||
        event.key === COUNT_KEY || event.key === HIDE_KEY) refresh();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) refresh();
  });
})();
