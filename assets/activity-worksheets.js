(function () {
  var LABELS = {
    zoneTitle: '\uD65C\uB3D9\uC9C0 \uBBF8\uB9AC\uBCF4\uAE30 \uBC0F \uB2E4\uC6B4\uB85C\uB4DC',
    zoneSub: '\uD544\uC694\uD55C \uD65C\uB3D9\uC9C0\uB97C \uBA3C\uC800 \uBBF8\uB9AC\uBCF4\uACE0, PDF\uB85C \uB2E4\uC6B4\uB85C\uB4DC\uD558\uC138\uC694.',
    preview: '\uBBF8\uB9AC\uBCF4\uAE30',
    download: 'PDF \uB2E4\uC6B4\uB85C\uB4DC'
  };

  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function create(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  function worksheetTitle(item) {
    if (!item) return 'Worksheet';
    if (item.linkUrl === '/assets/worksheets/super-ddong-power.pdf') return '\uC288\uD37C \uB625 \uD30C\uC6CC \uD65C\uB3D9\uC9C0';
    if (item.linkUrl === '/assets/worksheets/mamgochyo-worksheet.pdf') return '\uB9D8\uACE0\uCCD0 \uD55C\uC758\uC6D0 \uD65C\uB3D9\uC9C0';
    return (item.title || 'Worksheet') + ' \uD65C\uB3D9\uC9C0';
  }

  function ensureHost() {
    var section = q('#activities');
    if (!section) return null;

    var host = q('#worksheet-zone-host', section);
    if (!host) {
      host = create('div');
      host.id = 'worksheet-zone-host';
    }

    var container = q('.max-w-6xl', section) || section;
    var tabs = q('[role="tablist"]', container);

    if (tabs && tabs.parentNode) {
      var anchor = tabs.parentNode.nextSibling;
      if (anchor !== host) tabs.parentNode.parentNode.insertBefore(host, anchor);
    } else if (host.parentNode !== container) {
      container.appendChild(host);
    }

    return host;
  }

  function updateTabVisibility(zone, section) {
    if (!zone || !section) return;

    var worksheetTab = qa('button,[role="tab"]', section).find(function (el) {
      return /\uD65C\uB3D9\uC9C0/.test((el.textContent || '').trim());
    });

    var isActive = true;
    if (worksheetTab) {
      var aria = worksheetTab.getAttribute('aria-selected');
      var dataState = worksheetTab.getAttribute('data-state');
      isActive = aria === 'true' || dataState === 'active' || worksheetTab.classList.contains('active');
    }

    zone.style.display = isActive ? '' : 'none';
  }

  function render(rows) {
    var section = q('#activities');
    var host = ensureHost();
    if (!host || !section) return false;

    var activities = (Array.isArray(rows) ? rows : [])
      .filter(function (r) { return r && r.type === 'activity' && r.linkUrl; })
      .sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); });

    if (!activities.length) return true;

    var old = q('#worksheet-zone', host);
    if (old) old.remove();

    var zone = create('section', 'worksheet-zone');
    zone.id = 'worksheet-zone';

    var head = create('div', 'worksheet-zone-head');
    head.appendChild(create('h3', 'worksheet-zone-title', LABELS.zoneTitle));
    head.appendChild(create('p', 'worksheet-zone-sub', LABELS.zoneSub));
    zone.appendChild(head);

    var list = create('div', 'worksheet-zone-list');

    activities.forEach(function (item) {
      var card = create('article', 'worksheet-card');
      card.appendChild(create('h4', 'worksheet-title', worksheetTitle(item)));
      card.appendChild(create('p', 'worksheet-desc', item.description || ''));

      var frame = create('iframe', 'worksheet-preview-frame');
      frame.src = item.linkUrl + '#view=FitH';
      frame.loading = 'lazy';
      frame.title = worksheetTitle(item) + ' \uBBF8\uB9AC\uBCF4\uAE30';
      card.appendChild(frame);

      var actions = create('div', 'worksheet-actions');

      var preview = create('a', 'worksheet-btn worksheet-btn-preview', LABELS.preview);
      preview.href = item.linkUrl;
      preview.target = '_blank';
      preview.rel = 'noopener noreferrer';

      var download = create('a', 'worksheet-btn worksheet-btn-download', LABELS.download);
      download.href = item.linkUrl;
      download.setAttribute('download', '');

      actions.appendChild(preview);
      actions.appendChild(download);
      card.appendChild(actions);
      list.appendChild(card);
    });

    zone.appendChild(list);
    host.appendChild(zone);

    updateTabVisibility(zone, section);

    qa('button,[role="tab"]', section).forEach(function (btn) {
      if (btn.dataset.worksheetBound === '1') return;
      btn.dataset.worksheetBound = '1';
      btn.addEventListener('click', function () {
        updateTabVisibility(zone, section);
      });
    });

    return true;
  }

  function boot() {
    fetch('/api/activities')
      .then(function (res) { return res.json(); })
      .then(function (rows) {
        var tries = 0;
        var timer = setInterval(function () {
          tries += 1;
          if (render(rows) || tries >= 20) clearInterval(timer);
        }, 300);
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
