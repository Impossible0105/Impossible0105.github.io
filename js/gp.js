/* GitHubPlay skin interactions: pill tabs, quick search, light/dark toggle. */
(function () {
  'use strict';

  var themeKey = 'theme';

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'light';
  }

  function syncThemeButton() {
    var btn = document.getElementById('gpThemeToggle');
    if (!btn) return;
    var dark = currentTheme() === 'dark';
    btn.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    btn.innerHTML = dark
      ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  }

  function setTheme(value) {
    document.documentElement.setAttribute('data-theme', value);
    try { localStorage.setItem(themeKey, value); } catch (e) {}
    syncThemeButton();
  }

  function closeSearch() {
    var panel = document.getElementById('gpSearchPanel');
    var toggle = document.getElementById('gpSearchToggle');
    if (panel) panel.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function applySearch(query) {
    var q = (query || '').trim().toLowerCase();
    var scope = document.getElementById('swup') || document;
    var items = scope.querySelectorAll('.gp-card, .gp-news-card');
    var shown = 0;
    Array.prototype.forEach.call(items, function (item) {
      var text = (item.textContent || '').toLowerCase();
      var ok = !q || text.indexOf(q) > -1;
      item.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    var hint = document.getElementById('gpSearchHint');
    if (hint) hint.textContent = q ? ('找到 ' + shown + ' 条结果') : '输入关键词即时筛选页面上的卡片与文章';
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    // Pill tab filtering
    var pill = target.closest('.gp-pill[data-gp-tab]');
    if (pill) {
      var group = pill.closest('[data-gp-tabs]');
      var name = group && group.getAttribute('data-gp-tabs');
      var value = pill.getAttribute('data-gp-tab');
      if (group && name) {
        Array.prototype.forEach.call(group.querySelectorAll('.gp-pill'), function (p) {
          p.classList.toggle('is-active', p === pill);
        });
        var panel = document.querySelector('[data-gp-tab-panel="' + name + '"]');
        if (panel) {
          Array.prototype.forEach.call(panel.querySelectorAll('[data-gp-tab-item]'), function (item) {
            var tokens = (item.getAttribute('data-gp-tab-item') || '').split(/\s+/);
            item.style.display = tokens.indexOf(value) > -1 ? '' : 'none';
          });
        }
      }
      return;
    }

    // Light / dark switch
    if (target.closest('#gpThemeToggle')) {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
      return;
    }

    // Search panel toggle
    if (target.closest('#gpSearchToggle')) {
      var panel = document.getElementById('gpSearchPanel');
      var toggle = document.getElementById('gpSearchToggle');
      if (!panel) return;
      var opening = panel.hidden;
      panel.hidden = !opening;
      if (toggle) toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (opening) {
        var input = document.getElementById('gpSearchInput');
        if (input) input.focus();
      } else {
        var input2 = document.getElementById('gpSearchInput');
        if (input2) input2.value = '';
        applySearch('');
      }
      return;
    }

    if (!target.closest('#gpSearchPanel')) closeSearch();
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'gpSearchInput') applySearch(e.target.value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSearch();
      if (e.target && e.target.id === 'gpSearchInput') e.target.blur();
    }
    // Let the drawer label work from the keyboard too.
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList &&
        e.target.classList.contains('gp-menu-btn')) {
      e.preventDefault();
      var box = document.getElementById('my-drawer');
      if (box) box.checked = !box.checked;
    }
  });

  // Theme can also be changed from the sidebar picker; keep the icon in sync.
  document.addEventListener('click', function () {
    window.setTimeout(syncThemeButton, 0);
  });

  syncThemeButton();
})();
