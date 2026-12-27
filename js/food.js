// The food cookbook view: cooked marks, a selection, and the ingredients the selection needs.
(function () {
  var store = window.PPStore, keepStill = window.PPUI.keepStill;
  var COOKED_KEY = 'pp-foods-cooked';
  var SELECTED_KEY = 'pp-foods-selected';
  var HIDE_KEY = 'pp-foods-hide';
  var GROUPS = ['Simple', 'Signature', 'Banquet', 'Secret'];
  var QUALITY = { '': { word: '', disc: 'starter' }, R: { word: 'Rare', disc: 'purple' }, S: { word: 'Stellar', disc: 'gold' } };
  var RANK = { '': 0, R: 1, S: 2 };
  // Ingredients that stand for a whole kind of thing. Coloured fruit and vegetables count too.
  var FLEXIBLE = /^(Any Ingredient|Fruit|Vegetable|Grain|Fish|Freshwater Fish|Saltwater Fish|Seafood|Shellfish|Flower|Fruit or Flower|(Red|Green|Yellow|Blue) (Fruit|Vegetable))$/;

  function $(id) { return document.getElementById(id); }
  var view = $('view-food'), menu = $('menu'), search = $('food-search'), filters = $('food-filters');
  var onlyUncooked = $('only-uncooked'), pantry = $('pantry'), title = $('h-pantry'), none = $('pantry-empty');
  var sum = $('sum'), picked = $('picked'), foodbar = $('foodbar');

  var state = { q: '', group: '', hide: false };
  var marks = {};
  marks[COOKED_KEY] = Object.create(null);
  marks[SELECTED_KEY] = Object.create(null);
  var foods = [];
  var byId = Object.create(null);
  var pickedItems = Object.create(null); // food id -> its <li> in the panel
  var sections = [];

  function slug(text) { return window.PPUI.slug(text).replace(/^-+|-+$/g, ''); }

  function parse(text) {
    var m = /^([RS]):(.*)$/.exec(text);
    return m ? { q: m[1], name: m[2] } : { q: '', name: text };
  }

  // "Rare Wheat" on a food card.
  function label(ing) {
    var word = QUALITY[ing.q].word;
    if (ing.name === 'Any Ingredient') return word ? 'Any ' + word + ' ingredient' : 'Any ingredient';
    return (word ? word + ' ' : '') + ing.name;
  }

  // The same in the combined list, where kinds read as "Any fish".
  function sumLabel(ing) {
    if (!FLEXIBLE.test(ing.name) || ing.name === 'Any Ingredient') return label(ing);
    var word = QUALITY[ing.q].word;
    return 'Any ' + (word ? word + ' ' : '') + ing.name.toLowerCase();
  }

  function disc(ing) {
    return '<span class="disc ' + QUALITY[ing.q].disc + '">' + window.ingredient(ing.name) + '</span>';
  }

  // Repeats are folded together: [{q, name, n}] in recipe order.
  function count(list, into) {
    into = into || [];
    list.forEach(function (ing) {
      var found = into.filter(function (x) { return x.q === ing.q && x.name === ing.name; })[0];
      if (found) found.n += ing.n || 1;
      else into.push({ q: ing.q, name: ing.name, n: ing.n || 1 });
    });
    return into;
  }

  // Sized by the attributes and CSS, so nothing shifts when a picture arrives.
  function picture(food, size) {
    var box = '" width="' + size + '" height="' + size + '"';
    if (window.PP_FOODS_NO_PICTURE.indexOf(food.id) !== -1) {
      return '<svg class="pic none' + box + ' viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<path d="M13 43a19 19 0 0 1 38 0M7 43h50M16 50h32M32 24v-4M28 19h8" fill="none" stroke="currentColor" ' +
        'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<img class="pic' + box + ' src="img/food/' + food.id + '.webp" alt="" loading="lazy" decoding="async">';
  }

  function foodHtml(food) {
    var note = food.note === '?' ? '<span class="unconfirmed">Unconfirmed</span>'
      : food.note ? '<span class="source">' + food.note + '</span>' : '';
    return '<div class="food-head">' + picture(food, 64) + '<div><p class="food-name"><b>' + food.name + '</b></p>' +
        '<p class="food-meta"><span>' + food.appliance + '</span>' + note + '</p></div></div>' +
      '<ul class="ings" aria-label="Ingredients">' + food.parts.map(function (ing) {
        var discs = '';
        for (var i = 0; i < ing.n; i++) discs += disc(ing);
        return '<li><span class="discs" aria-hidden="true">' + discs + '</span><span>' + label(ing) +
          (ing.n > 1 ? '\u00a0×\u00a0' + ing.n : '') + '</span></li>';
      }).join('') + '</ul>' +
      '<div class="food-acts"><label class="cook"><input type="checkbox" autocomplete="off" aria-label="Cooked: ' + food.name + '">' +
        '<span aria-hidden="true">Cooked</span></label>' +
      '<button type="button" class="select" aria-pressed="false" aria-label="Select ' + food.name + ' for ingredients">Select</button></div>';
  }

  function build() {
    GROUPS.forEach(function (group) {
      var section = document.createElement('section');
      section.className = 'course';
      section.setAttribute('aria-labelledby', 'f-' + slug(group));
      var own = window.PP_FOODS.filter(function (row) { return row[0] === group; }).map(function (row) {
        var list = row[3].map(parse);
        var food = { id: slug(row[1]), name: row[1], appliance: row[2], note: row[4], list: list, parts: count(list), group: group };
        food.free = list.some(function (ing) { return ing.name === 'Any Ingredient'; });
        food.text = [food.name].concat(food.parts.map(label), food.parts.map(sumLabel)).join('\n').toLowerCase();
        return food;
      });
      section.innerHTML = '<div class="course-head"><h2 id="f-' + slug(group) + '">' + group + '</h2><p></p></div>' +
        (own.some(function (f) { return f.note === '?'; })
          ? '<p class="course-note">Unconfirmed foods may not be in the live game yet.</p>' : '') +
        '<ul class="foods"></ul>' +
        (own.some(function (f) { return f.free; })
          ? '<div class="freestyle"><h3>Freestyle, any ingredients</h3><ul class="foods"></ul></div>' : '');
      var lists = section.querySelectorAll('.foods');
      own.forEach(function (food) {
        var li = document.createElement('li');
        li.className = 'food';
        li.dataset.id = food.id;
        li.innerHTML = foodHtml(food);
        lists[food.free ? 1 : 0].appendChild(li);
        food.el = li;
        food.box = li.querySelector('input');
        food.button = li.querySelector('.select');
        byId[food.id] = food;
        foods.push(food);
      });
      menu.appendChild(section);
      sections.push({ el: section, group: group, foods: own, count: section.querySelector('.course-head p') });
    });

    filters.innerHTML = [''].concat(GROUPS).map(function (g) {
      var n = foods.filter(function (f) { return !g || f.group === g; }).length;
      return '<button type="button" data-group="' + g + '" aria-pressed="false">' + (g || 'All') + ' <span>' + n + '</span></button>';
    }).join('');
  }

  // Selected foods this version knows, oldest selection first.
  function selection() {
    return Object.keys(marks[SELECTED_KEY]).filter(function (id) { return byId[id]; }).map(function (id) { return byId[id]; });
  }

  function pickedItem(food) {
    if (!pickedItems[food.id]) {
      var li = document.createElement('li');
      li.dataset.id = food.id;
      li.innerHTML = picture(food, 28) + '<span>' + food.name + '</span><button type="button" aria-label="Remove ' + food.name + ' from ingredients">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';
      pickedItems[food.id] = li;
    }
    return pickedItems[food.id];
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  function renderPantry() {
    var chosen = selection();
    var hadFocus = pantry.contains(document.activeElement);
    var totals = [], total = 0;
    chosen.forEach(function (food) { count(food.parts, totals); total += food.list.length; });
    totals.sort(function (a, b) {
      return (FLEXIBLE.test(a.name) - FLEXIBLE.test(b.name)) || a.name.localeCompare(b.name) || RANK[a.q] - RANK[b.q];
    });
    sum.innerHTML = totals.map(function (ing) {
      return '<li><span aria-hidden="true">' + disc(ing) + '</span><span class="sum-name">' + sumLabel(ing) +
        '</span> <b>×' + ing.n + '</b></li>';
    }).join('');

    Array.prototype.slice.call(picked.children).forEach(function (li) {
      if (!marks[SELECTED_KEY][li.dataset.id]) picked.removeChild(li);
    });
    chosen.forEach(function (food, i) {
      var li = pickedItem(food);
      if (picked.children[i] !== li) picked.insertBefore(li, picked.children[i] || null);
    });

    none.hidden = chosen.length > 0;
    $('pantry-full').hidden = !chosen.length;
    title.textContent = chosen.length ? 'Ingredients for ' + plural(chosen.length, 'food') : '';
    $('pantry-total').textContent = plural(total, 'ingredient') + ' in total';
    $('foodbar-count').textContent = plural(chosen.length, 'food') + ' selected';
    if (hadFocus && !pantry.contains(document.activeElement)) (chosen.length ? title : none).focus();
  }

  // The bottom bar shows once the panel has scrolled off the top of the screen.
  function placeBar() {
    var some = !view.hidden && selection().length > 0;
    document.documentElement.classList.toggle('has-foodbar', some);
    foodbar.hidden = !some || pantry.getBoundingClientRect().bottom > 0;
  }

  function applyFilters() {
    var q = state.q.trim().toLowerCase().replace(/\s+/g, ' ');
    var cooked = marks[COOKED_KEY];
    var total = 0;
    sections.forEach(function (section) {
      var shown = 0, shownFree = 0, done = 0;
      section.foods.forEach(function (food) {
        var match = (!state.group || state.group === food.group) && (!q || food.text.indexOf(q) !== -1) &&
          !(state.hide && cooked[food.id]);
        food.el.hidden = !match;
        if (match) { shown++; if (food.free) shownFree++; }
        if (cooked[food.id]) done++;
      });
      section.el.hidden = !shown;
      var free = section.el.querySelector('.freestyle');
      if (free) free.hidden = !shownFree;
      section.count.textContent = done + ' of ' + section.foods.length + ' cooked';
      total += shown;
    });
    $('food-empty').hidden = total > 0;
    var message = plural(total, 'food') + ' shown';
    if ($('food-result').textContent !== message) $('food-result').textContent = message;
    filters.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.group === state.group));
    });
    onlyUncooked.setAttribute('aria-pressed', String(state.hide));
  }

  function render() {
    var owned = 0;
    foods.forEach(function (food) {
      var cooked = !!marks[COOKED_KEY][food.id], selected = !!marks[SELECTED_KEY][food.id];
      if (cooked) owned++;
      food.box.checked = cooked;
      food.el.classList.toggle('cooked', cooked);
      food.el.classList.toggle('selected', selected);
      food.button.setAttribute('aria-pressed', String(selected));
      food.button.textContent = selected ? 'Selected' : 'Select';
    });
    var message = 'Cooked ' + owned + ' of ' + foods.length;
    if ($('food-count').textContent !== message) $('food-count').textContent = message;
    $('food-bar').style.width = (owned / foods.length * 100) + '%';
    applyFilters();
    renderPantry();
    placeBar();
  }

  // Redraw, and if that hid the card the person was on, move to the next visible one.
  function renderKeepingFocus(el) {
    var card = el && menu.contains(el) ? el.closest('.food') : null;
    render();
    if (!card || view.hidden || !el.closest('[hidden]')) return;
    var next = foods.filter(function (f) {
      return (card.compareDocumentPosition(f.el) & Node.DOCUMENT_POSITION_FOLLOWING) && !f.el.closest('[hidden]');
    })[0];
    (next ? next.box : onlyUncooked).focus();
  }

  function readHide() { state.hide = store.read(HIDE_KEY, state.hide ? '1' : '0') === '1'; }

  function setHide(on) {
    state.hide = on;
    store.write(HIDE_KEY, on ? '1' : '0');
  }

  function refresh() {
    store.reload(marks, COOKED_KEY);
    store.reload(marks, SELECTED_KEY);
    readHide();
    var redraw = function () { renderKeepingFocus(document.activeElement); };
    // Someone reading further down shouldn't see the list move.
    if (!view.hidden && menu.getBoundingClientRect().top < 0) keepStill(menu, redraw);
    else redraw();
  }

  function setSelected(id, on) { store.setMark(marks, SELECTED_KEY, id, on); }

  function announce(message) {
    var n = selection().length;
    $('food-announce').textContent = message + ' ' + (n ? plural(n, 'food') : 'No foods') + ' selected.';
  }

  build();
  store.reload(marks, COOKED_KEY);
  store.reload(marks, SELECTED_KEY);
  readHide();
  render();

  search.addEventListener('input', function () {
    state.q = search.value;
    applyFilters();
  });
  filters.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    state.group = button.dataset.group;
    applyFilters();
  });
  onlyUncooked.addEventListener('click', function () {
    setHide(!state.hide);
    render();
  });
  $('food-clear').addEventListener('click', function () {
    state.q = state.group = search.value = '';
    if (state.hide) setHide(false);
    render();
    search.focus();
  });
  menu.addEventListener('change', function (event) {
    var box = event.target;
    if (box.type !== 'checkbox') return;
    store.setMark(marks, COOKED_KEY, box.closest('.food').dataset.id, box.checked);
    renderKeepingFocus(box);
  });
  menu.addEventListener('click', function (event) {
    var button = event.target.closest('.select');
    if (!button) return;
    var id = button.closest('.food').dataset.id;
    var on = button.getAttribute('aria-pressed') !== 'true';
    keepStill(button, function () {
      setSelected(id, on);
      render();
    });
    announce(byId[id].name + (on ? ' selected.' : ' removed.'));
  });
  picked.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    var li = button.parentNode, id = li.dataset.id;
    var next = li.nextElementSibling || li.previousElementSibling;
    setSelected(id, false);
    render();
    (next && next.isConnected ? next.querySelector('button') : selection().length ? title : none).focus();
    announce(byId[id].name + ' removed.');
  });
  $('pantry-clear').addEventListener('click', function () {
    selection().forEach(function (food) { setSelected(food.id, false); });
    render();
    none.focus();
    announce('Selection cleared.');
  });
  $('see-ingredients').addEventListener('click', function () {
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    title.focus({ preventScroll: true });
    pantry.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });
  window.addEventListener('scroll', placeBar, { passive: true });
  window.addEventListener('resize', placeBar);
  window.addEventListener('hashchange', placeBar);
  window.addEventListener('storage', function (event) {
    if (event.key === null || event.key === COOKED_KEY || event.key === SELECTED_KEY || event.key === HIDE_KEY) refresh();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) refresh();
  });
})();
