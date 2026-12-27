// The weekly market view. Times in data-market.js are server-local; servers never shift for daylight saving.
(function () {
  var store = window.PPStore;
  // Crops with a picture in img/crops; any other name gets window.ingredient(name).
  var PICTURES = ['Potato', 'Rice', 'Cabbage', 'Corn', 'Pineapple', 'Pepper', 'Melon', 'Wheat', 'Tomato',
    'Strawberry', 'Carrot', 'Eggplant', 'Cucumber'];
  var SERVER_KEY = 'pp-market-server';
  var OFFSETS = { america: -5, europe: 1, asia: 8, tw: 8 };
  var HOUR = 3600000, DAY = 24 * HOUR, REVEAL = 48 * HOUR;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // 'YYYY-MM-DD HH:MM:SS' on a server's clock -> epoch ms, without the browser's time zone.
  function toMs(text, offset) {
    var n = text.split(/\D+/).map(Number);
    return Date.UTC(n[0], n[1] - 1, n[2], n[3], n[4], n[5]) - offset * HOUR;
  }

  function week(row, offset) {
    // close is the last second of the week, so the week ends one second later.
    return { id: row[0], open: toMs(row[1], offset), close: toMs(row[2], offset), end: toMs(row[2], offset) + 1000, groups: row[3] };
  }

  function marketAt(nowMs, offsetHours) {
    var current = null, next = null;
    for (var i = 0; i < window.PP_MARKET.length && !next; i++) {
      var w = week(window.PP_MARKET[i], offsetHours);
      if (w.open > nowMs) next = w;
      else if (nowMs < w.end) current = w;
    }
    var revealAt = next ? next.open - REVEAL : null;
    return { current: current, next: next, showNext: !!next && nowMs >= revealAt, revealAt: revealAt };
  }
  window.marketAt = marketAt;

  // ?now=2027-01-01T11:00:00Z starts the clock there, for testing. A time zone is required.
  var given = (new URLSearchParams(location.search).get('now') || '').replace(' ', '+');
  var start = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(given) ? Date.parse(given) : NaN;
  var skew = isNaN(start) ? 0 : start - Date.now();
  function now() { return Date.now() + skew; }

  function guessServer() {
    var zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* keep the default */ }
    if (/^(Europe|Africa)\//.test(zone)) return 'europe';
    if (/^(Asia|Australia|Pacific)\//.test(zone)) return 'asia';
    return 'america';
  }

  function $(id) { return document.getElementById(id); }
  var view = $('view-market'), select = $('server'), thisWeek = $('this-week'), nextWeek = $('next-week');
  var server = guessServer();
  var shape = '';        // what the cards were last built from
  var lastWeek;          // id of the week last shown as current
  var timer = null;

  function readServer() {
    var saved = store.read(SERVER_KEY, server);
    if (OFFSETS.hasOwnProperty(saved)) server = saved;
    select.value = server;
  }

  // Wall-clock parts of an instant: on the server's clock, or the viewer's when offset is null.
  function wall(ms, offset) {
    var d = new Date(offset === null ? ms : ms + offset * HOUR);
    var get = function (part) { return d[(offset === null ? 'get' : 'getUTC') + part](); };
    return { y: get('FullYear'), mo: get('Month'), d: get('Date'), day: get('Day'), h: get('Hours'), mi: get('Minutes') };
  }
  function date(p) { return MONTHS[p.mo] + ' ' + p.d; }
  function when(p) {
    return DAYS[p.day] + ', ' + date(p) + ' at ' + (p.h % 12 || 12) + ':' + (p.mi < 10 ? '0' : '') + p.mi + ' ' + (p.h < 12 ? 'AM' : 'PM');
  }
  // "server time", plus the viewer's own time when their clock differs.
  function times(ms, offset) {
    var differs = -new Date(ms).getTimezoneOffset() !== offset * 60;
    return when(wall(ms, offset)) + ' server time' + (differs ? ' <span class="yours">(' + when(wall(ms, null)) + ' your time)</span>' : '');
  }

  function range(w, offset) {
    var a = wall(w.open, offset), b = wall(w.close, offset);
    return '<p class="range">' + date(a) + ' to ' + date(b) + ' <span>' + (a.y === b.y ? a.y : a.y + ' to ' + b.y) + '</span></p>';
  }

  function picture(name) {
    if (PICTURES.indexOf(name) === -1) return window.ingredient(name);
    return '<img class="crop-pic" src="img/crops/' + window.PPUI.slug(name) +
      '.webp" width="208" height="208" alt="" decoding="async" loading="lazy">';
  }

  function crops(groups) {
    return groups.map(function (group) {
      return '<ul class="crops">' + group.map(function (name) {
        return '<li><span class="crop" aria-hidden="true">' + picture(name) + '</span><b>' + name + '</b></li>';
      }).join('') + '</ul>';
    }).join('<p class="or">or</p>');
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  // Time left as [main, detail].
  function parts(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    if (d) return [plural(d, 'day'), plural(h, 'hour') + ' ' + plural(m, 'minute')];
    if (h) return [plural(h, 'hour') + ' ' + plural(m, 'minute'), ''];
    return [plural(m, 'minute') + ' ' + plural(s % 60, 'second'), ''];
  }

  // "1 day 4 hours", "5 hours 3 minutes" or "4 minutes 9 seconds".
  function brief(ms) {
    if (ms < DAY) return parts(ms)[0];
    var h = Math.floor(ms / HOUR) % 24;
    return parts(ms)[0] + (h ? ' ' + plural(h, 'hour') : '');
  }

  function setText(el, text) { if (el && el.textContent !== text) el.textContent = text; }

  function lastEnd(offset) {
    var rows = window.PP_MARKET;
    var p = wall(week(rows[rows.length - 1], offset).end, offset);
    return 'The schedule ends on ' + date(p) + ', ' + p.y + '.';
  }

  function build(state, offset) {
    var current = state.current, next = state.next;
    var head = '<h2 id="h-this">This week</h2>';
    if (current) {
      thisWeek.innerHTML = head + range(current, offset) + crops(current.groups) +
        '<p class="left"><time></time><span></span></p>' +
        '<div class="bar" aria-hidden="true"><div></div></div>' +
        '<p class="ends">Ends ' + times(current.end, offset) + '</p>';
    } else if (next) {
      thisWeek.innerHTML = head + '<p class="gap">' + (next.id === window.PP_MARKET[0][0]
          ? 'The market schedule hasn\'t started yet' : 'The market is between weeks') + '</p>' +
        '<p class="left"><time></time><span></span></p>' +
        '<p class="ends">Opens ' + times(next.open, offset) + '</p>';
    } else {
      thisWeek.innerHTML = head + '<p class="gap">' + lastEnd(offset) + ' New weeks need to be added.</p>';
    }

    nextWeek.hidden = !next && !current;
    var title = '<h2 id="h-next">Next week</h2>';
    if (!next) {
      nextWeek.innerHTML = title + '<p class="note">No later week is listed yet. ' + lastEnd(offset) + '</p>';
    } else if (state.showNext) {
      nextWeek.innerHTML = title + range(next, offset) + crops(next.groups) + '<p class="starts"><time></time></p>';
    } else {
      nextWeek.innerHTML = title + range(next, offset) + '<p class="note">Next week\'s crops appear on ' +
        times(state.revealAt, offset) + '</p>';
    }
  }

  function render() {
    var at = now(), offset = OFFSETS[server];
    var state = marketAt(at, offset);
    var current = state.current, next = state.next;
    var key = [server, current && current.id, next && next.id, state.showNext].join();
    if (key !== shape) {
      shape = key;
      build(state, offset);
    }

    var id = current ? current.id : null;
    if (lastWeek !== undefined && id !== lastWeek) {
      setText($('market-announce'), current
        ? 'A new market week has started: ' + current.groups.map(function (g) { return g.join(', '); }).join(' or ') + '.'
        : 'The market week has ended.');
    }
    lastWeek = id;

    var target = current ? current.end : next ? next.open : null;
    var time = thisWeek.querySelector('.left time');
    if (time) {
      var ms = target - at, left = parts(ms);
      var main = current ? (ms >= DAY ? left[0] + ' left' : 'Ends in ' + left[0]) : 'Opens in ' + left[0];
      setText(time, main);
      setText(time.nextElementSibling, left[1]);
      time.setAttribute('datetime', 'PT' + Math.floor(ms / 60000) + 'M');
    }
    if (current) thisWeek.querySelector('.bar div').style.width = ((at - current.open) / (current.end - current.open) * 100).toFixed(2) + '%';
    var starts = nextWeek.querySelector('.starts time');
    if (starts) setText(starts, 'Starts in ' + brief(next.open - at));
  }

  // Ticks on each whole second, only while the view can be seen.
  function tick() {
    clearTimeout(timer);
    timer = null;
    if (view.hidden || document.hidden) return;
    render();
    timer = setTimeout(tick, 1000 - (now() % 1000) + 5);
  }

  function refresh() {
    readServer();
    tick();
  }

  readServer();
  tick();
  select.addEventListener('change', function () {
    server = select.value;
    store.write(SERVER_KEY, server);
    tick();
  });
  window.addEventListener('hashchange', tick);
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('storage', function (event) {
    if (event.key === null || event.key === SERVER_KEY) refresh();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) refresh();
  });
})();
