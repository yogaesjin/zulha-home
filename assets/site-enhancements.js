(function () {
  var YES24_DEFAULT = 'https://www.yes24.com/';
  var BUY_LABEL = '구매';
  var FIXED_PURCHASE_URLS = {
    '/images/book-1.png': 'https://www.yes24.com/product/goods/138957593',
    '/images/book-2.png': 'https://www.yes24.com/product/goods/146871297'
  };

  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function openUrl(url) {
    window.open(url || YES24_DEFAULT, '_blank', 'noopener');
  }

  function applyPurchaseLinkToCard(card, url) {
    if (!card || !url || card.dataset.purchaseLinked === '1') return;

    card.dataset.purchaseLinked = '1';
    card.classList.add('book-purchase-card');

    var cover = q('img', card);
    if (cover && !cover.closest('a')) {
      var coverLink = document.createElement('a');
      coverLink.className = 'book-cover-link';
      coverLink.href = url;
      coverLink.target = '_blank';
      coverLink.rel = 'noopener noreferrer';
      cover.parentNode.insertBefore(coverLink, cover);
      coverLink.appendChild(cover);
    }

    var cta = document.createElement('a');
    cta.className = 'book-purchase-cta';
    cta.href = url;
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    cta.textContent = BUY_LABEL;
    card.appendChild(cta);

    card.addEventListener('click', function (e) {
      if (e.target.closest('a,button,input,select,textarea,label')) return;
      openUrl(url);
    });
  }

  function wireBookCards(rows) {
    var booksSection = q('#books');
    if (!booksSection) return false;

    var cards = qa('article', booksSection);
    if (!cards.length) return false;

    var books = (Array.isArray(rows) ? rows : [])
      .filter(function (r) { return r && r.purchaseUrl; })
      .sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); });

    if (!books.length) return false;

    books.forEach(function (book, idx) {
      var card = cards[idx];
      if (!card) return;
      applyPurchaseLinkToCard(card, book.purchaseUrl);
    });

    return true;
  }

  function wireBookCardsFallback() {
    var booksSection = q('#books');
    if (!booksSection) return false;

    var cards = qa('article', booksSection);
    if (!cards.length) return false;

    cards.forEach(function (card) {
      if (card.dataset.purchaseLinked === '1') return;
      var img = q('img', card);
      if (!img || !img.getAttribute('src')) return;
      var src = img.getAttribute('src');
      var url = FIXED_PURCHASE_URLS[src];
      if (!url) return;
      applyPurchaseLinkToCard(card, url);
    });

    return true;
  }

  function injectAboutHistory() {
    var about = q('#about');
    if (!about) return false;

    var old = q('#about-extra-profile', about);
    if (old) old.remove();

    var instagram = q('[data-testid="link-sns-instagram"]', about);
    if (!instagram) return false;

    var snsWrap = instagram.parentElement;
    if (!snsWrap || !snsWrap.parentElement) return false;

    var existing = q('#about-project-history', about);
    if (existing) return true;

    var box = document.createElement('div');
    box.id = 'about-project-history';
    box.className = 'about-project-history';
    box.innerHTML =
      '<p class="about-project-history-line">남양주 N티스트 페스티벌 &lt;맘고쳐 한의원:마음약 처방소&gt; 기획 및 운영</p>' +
      '<p class="about-project-history-line">너나들이 축제 &lt;예술융합프로그램:힐링 하우스&gt; 기획 및 운영</p>' +
      '<p class="about-project-history-line">남양주 마을 공동체 사업 참여</p>' +
      '<p class="about-project-history-line">수리단길 아트피크닉 기획 및 참여</p>' +
      '<p class="about-project-history-line">문화예술교육 &lt;환상의 초콜릿 공장&gt; 기획 및 운영</p>';

    snsWrap.parentElement.insertBefore(box, snsWrap);
    return true;
  }

  function injectGeureolSong(rows) {
    var section = q('#activities');
    if (!section) return false;

    var song = (Array.isArray(rows) ? rows : []).find(function (item) {
      return item && item.id === 'geureolmandu-song-2026';
    });
    if (!song) return false;

    var cards = qa('article', section).filter(function (card) {
      if (!card || card.id === 'featured-geureol-song') return false;
      if (card.classList.contains('worksheet-card')) return false;
      return !!q('img', card);
    });

    var hostGrid = cards.length ? cards[cards.length - 1].parentElement : null;
    if (!hostGrid) {
      var container = q('.max-w-6xl', section) || section;
      hostGrid = q('.featured-geureol-song-grid', container);
      if (!hostGrid) {
        hostGrid = document.createElement('div');
        hostGrid.className = 'featured-geureol-song-grid';
        container.appendChild(hostGrid);
      }
    }

    var old = q('#featured-geureol-song', hostGrid);
    if (old) old.remove();

    var host = document.createElement('article');
    host.id = 'featured-geureol-song';
    host.className = (cards[0] && cards[0].className) || 'featured-geureol-song-card';
    host.classList.add('featured-geureol-song-card');

    var img = document.createElement('img');
    img.className = 'featured-geureol-song-cover';
    img.src = song.imageUrl || '/images/book-4.png?v=20260426';
    img.alt = song.title || 'song cover';

    var body = document.createElement('div');
    body.className = 'featured-geureol-song-body';

    var eyebrow = document.createElement('p');
    eyebrow.className = 'featured-geureol-song-eyebrow';
    eyebrow.textContent = '그럴만두 SONG';

    var title = document.createElement('h3');
    title.className = 'featured-geureol-song-title';
    title.textContent = song.title || '그럴 만두 노래';

    var desc = document.createElement('p');
    desc.className = 'featured-geureol-song-desc';
    desc.textContent = '만두만두 그럴만두의 따끈하고 유쾌한 노래를 들어보세요.';

    body.appendChild(eyebrow);
    body.appendChild(title);
    body.appendChild(desc);

    if (song.audioUrl) {
      var audio = document.createElement('audio');
      audio.className = 'featured-geureol-song-audio';
      audio.controls = true;
      audio.preload = 'none';
      audio.src = song.audioUrl;
      body.appendChild(audio);
    }

    if (song.lyrics) {
      var lyricsTitle = document.createElement('h4');
      lyricsTitle.className = 'featured-geureol-song-lyrics-title';
      lyricsTitle.textContent = '가사';
      body.appendChild(lyricsTitle);

      var lyrics = document.createElement('pre');
      lyrics.className = 'featured-geureol-song-lyrics';
      lyrics.textContent = song.lyrics;
      body.appendChild(lyrics);
    }

    host.appendChild(img);
    host.appendChild(body);
    hostGrid.appendChild(host);
    return true;
  }

  function watchGeureolSong(rows) {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (injectGeureolSong(rows) || tries >= 60) clearInterval(timer);
    }, 500);

    var root = document.getElementById('root') || document.body;
    if (!root || root.dataset.geureolSongObserved === '1') return;
    root.dataset.geureolSongObserved = '1';

    var observer = new MutationObserver(function () {
      injectGeureolSong(rows);
    });
    observer.observe(root, { childList: true, subtree: true });
  }

  function boot() {
    var booksReady = false;
    var historyReady = false;
    var songReady = false;
    var tries = 0;

    fetch('/api/books')
      .then(function (res) { return res.json(); })
      .then(function (rows) {
        var timer = setInterval(function () {
          tries += 1;
          if (!booksReady) booksReady = wireBookCards(rows);
          if (!booksReady) booksReady = wireBookCardsFallback();
          if (!historyReady) historyReady = injectAboutHistory();

          if ((booksReady && historyReady) || tries >= 20) {
            clearInterval(timer);
          }
        }, 300);
      })
      .catch(function () {
        var timer = setInterval(function () {
          tries += 1;
          if (!booksReady) booksReady = wireBookCardsFallback();
          if (!historyReady) historyReady = injectAboutHistory();
          if ((booksReady && historyReady) || tries >= 20) clearInterval(timer);
        }, 300);
      });

    fetch('/api/activities?v=20260426c')
      .then(function (res) { return res.json(); })
      .then(function (rows) {
        watchGeureolSong(rows);
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
