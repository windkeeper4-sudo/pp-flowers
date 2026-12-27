// Helpers shared by the views: saved marks in localStorage, ids and scroll compensation.
(function () {
  var failed = {}; // key -> true while its last write failed

  function showSaveState(unsaved) {
    document.querySelectorAll('.unsaved').forEach(function (p) { p.hidden = !unsaved; });
    document.querySelectorAll('.saved').forEach(function (p) { p.hidden = unsaved; });
  }

  // null means storage can't be read; bad data counts as no marks.
  function readSet(key) {
    var raw;
    try { raw = window.localStorage.getItem(key); } catch (e) { return null; }
    var set = Object.create(null);
    try {
      var list = JSON.parse(raw);
      if (Array.isArray(list)) {
        list.forEach(function (id) { if (typeof id === 'string') set[id] = true; });
      }
    } catch (e) { /* ignore malformed data */ }
    return set;
  }

  // id -> how many, only above 1. Same null and bad-data rules as readSet.
  function readCounts(key) {
    var raw;
    try { raw = window.localStorage.getItem(key); } catch (e) { return null; }
    var counts = Object.create(null);
    try {
      var data = JSON.parse(raw);
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        Object.keys(data).forEach(function (id) {
          var n = data[id];
          if (Number.isInteger(n) && n > 1 && n <= 999) counts[id] = n;
        });
      }
    } catch (e) { /* ignore malformed data */ }
    return counts;
  }

  // Takes what is stored now, unless saving that key has been failing, in which
  // case only memory is up to date. marks is key -> { id: true } and may hold ids
  // this version doesn't know.
  function reload(marks, key, read) {
    if (!failed[key]) marks[key] = (read || readSet)(key) || marks[key];
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, value);
      delete failed[key];
    } catch (e) {
      failed[key] = true;
    }
    showSaveState(Object.keys(failed).length > 0);
  }

  window.PPStore = {
    reload: reload,
    write: write,
    reloadCounts: function (marks, key) { reload(marks, key, readCounts); },
    // n of 1 (or less) removes the entry.
    setCount: function (marks, key, id, n) {
      reload(marks, key, readCounts);
      var next = n > 1 ? Math.min(n, 999) : undefined;
      if (marks[key][id] === next && !failed[key]) return;
      if (next) marks[key][id] = next;
      else delete marks[key][id];
      write(key, JSON.stringify(marks[key]));
    },
    setMark: function (marks, key, id, on) {
      reload(marks, key); // so another tab's marks survive
      if (on) marks[key][id] = true;
      else delete marks[key][id];
      write(key, JSON.stringify(Object.keys(marks[key])));
    },
    failed: function (key) { return !!failed[key]; },
    // A stored string, or fallback when there is none to be had.
    read: function (key, fallback) {
      if (failed[key]) return fallback;
      try {
        var value = window.localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (e) { return fallback; }
    },
    // Shows the "isn't saving" message straight away if storage refuses writes.
    probe: function () {
      try {
        window.localStorage.setItem('pp-flowers-have-test', '1');
        window.localStorage.removeItem('pp-flowers-have-test');
      } catch (e) { showSaveState(true); }
    }
  };

  window.PPUI = {
    slug: function (text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-'); },
    // Runs a redraw that may resize content above el, scrolling so that el stays put on screen.
    keepStill: function (el, redraw) {
      var before = el.getBoundingClientRect().top;
      redraw();
      var moved = el.getBoundingClientRect().top - before;
      if (moved) window.scrollBy(0, moved);
    }
  };
})();
