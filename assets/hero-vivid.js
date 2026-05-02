(function () {
  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function create(tag, className) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  function mountHeroBooks() {
    var hero = q('[data-testid="section-hero"]');
    if (!hero) return false;

    var layer = q('#hero-floating-books', hero);
    if (!layer) {
      layer = create('div');
      layer.id = 'hero-floating-books';
      hero.appendChild(layer);
    }

    if (layer.childElementCount > 0) return true;

    var books = [
      { kind: 'image', src: '/images/book-1.png', cls: 'is-a', rot: '-11deg', dur: '8.2s', hue: '10deg' },
      { kind: 'image', src: '/images/book-2.png', cls: 'is-b', rot: '9deg', dur: '9.4s', hue: '-4deg' },
      { kind: 'image', src: '/images/book-3.png', cls: 'is-c', rot: '10deg', dur: '8.8s', hue: '16deg' },
      { kind: 'image', src: '/images/book-4.png?v=20260426', cls: 'is-d', rot: '-8deg', dur: '9.1s', hue: '0deg' }
    ];

    books.forEach(function (item) {
      var img = create('img', 'hero-book hero-book-image ' + item.cls);
      img.src = item.src;
      img.alt = 'floating book';
      img.style.setProperty('--rot', item.rot);
      img.style.setProperty('--float-dur', item.dur);
      img.style.setProperty('--book-hue', item.hue || '0deg');
      layer.appendChild(img);
    });

    var seam = q('#hero-seam', hero);
    if (!seam) {
      seam = create('div');
      seam.id = 'hero-seam';
      hero.appendChild(seam);
    }

    return true;
  }

  function boot() {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (mountHeroBooks() || tries > 40) {
        clearInterval(timer);
      }
    }, 180);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
