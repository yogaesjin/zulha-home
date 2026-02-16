(function () {
  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function mountHost() {
    var host = document.getElementById('book-mini-games');
    if (!host) {
      host = createEl('section');
      host.id = 'book-mini-games';
    }

    var booksSection = q('#books');
    if (booksSection && booksSection.parentNode) {
      var next = booksSection.nextElementSibling;
      if (next !== host) {
        booksSection.parentNode.insertBefore(host, booksSection.nextSibling);
      }
    } else if (!host.parentNode) {
      document.body.appendChild(host);
    }

    return host;
  }

  function safeBooks(data) {
    return Array.isArray(data) ? data : [];
  }

  function renderPoopGame(mount) {
    var wrap = createEl('div', 'mg-game');
    wrap.appendChild(createEl('p', 'mg-game-title', '숨은 장점 레이더'));
    wrap.appendChild(createEl('p', 'mg-line', '20초 안에 반짝 아이콘을 많이 찾아보세요.'));

    var hud = createEl('div', 'mg-hud');
    var scoreText = createEl('span', 'mg-pill', '점수 0');
    var timeText = createEl('span', 'mg-pill', '시간 20초');
    hud.appendChild(scoreText);
    hud.appendChild(timeText);

    var grid = createEl('div', 'mg-grid-cells');
    var result = createEl('div', 'mg-status', '게임 시작을 눌러주세요.');
    var start = createEl('button', 'mg-btn', '시작');
    start.type = 'button';

    var timer = null;
    var score = 0;
    var left = 20;
    var running = false;

    function makeBoard() {
      grid.innerHTML = '';
      var special = new Set();
      while (special.size < 5) special.add(Math.floor(Math.random() * 16));
      for (var i = 0; i < 16; i += 1) {
        var cell = createEl('button', 'mg-cell', '❔');
        cell.type = 'button';
        cell.dataset.hit = special.has(i) ? '1' : '0';
        cell.addEventListener('click', function () {
          if (!running || this.disabled) return;
          if (this.dataset.hit === '1') {
            this.textContent = '✨';
            score += 12;
          } else {
            this.textContent = '🧻';
            score -= 4;
          }
          this.disabled = true;
          scoreText.textContent = '점수 ' + score;
        });
        grid.appendChild(cell);
      }
    }

    function stopGame() {
      running = false;
      clearInterval(timer);
      timer = null;
      start.disabled = false;
      result.textContent = '종료! 최종 점수: ' + score + '점';
    }

    start.addEventListener('click', function () {
      if (running) return;
      score = 0;
      left = 20;
      running = true;
      scoreText.textContent = '점수 0';
      timeText.textContent = '시간 20초';
      result.textContent = '반짝 아이콘을 찾아주세요!';
      start.disabled = true;
      makeBoard();
      timer = setInterval(function () {
        left -= 1;
        timeText.textContent = '시간 ' + left + '초';
        if (left <= 0) stopGame();
      }, 1000);
    });

    wrap.appendChild(hud);
    wrap.appendChild(start);
    wrap.appendChild(grid);
    wrap.appendChild(result);
    mount.appendChild(wrap);
  }

  function renderClinicGame(mount) {
    var wrap = createEl('div', 'mg-game');
    wrap.appendChild(createEl('p', 'mg-game-title', '마음 처방 조합소'));
    wrap.appendChild(createEl('p', 'mg-line', '차차 좋아질 거야. 상태 + 에너지 + 날씨를 고르면 오늘의 다정한 처방이 나와요.'));

    var row1 = createEl('div', 'mg-row');
    var row2 = createEl('div', 'mg-row');
    var row3 = createEl('div', 'mg-row');

    var state = '';
    var energy = '';
    var weather = '';

    var output = createEl('div', 'mg-status', '차차 좋아질 거야. 천천히 세 가지를 골라볼까요?');

    function makePickRow(row, list, key) {
      list.forEach(function (item) {
        var btn = createEl('button', 'mg-choice', item.label);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          var buttons = row.querySelectorAll('.mg-choice');
          buttons.forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          if (key === 'state') state = item.value;
          if (key === 'energy') energy = item.value;
          if (key === 'weather') weather = item.value;

          if (state && energy && weather) {
            output.textContent =
              '차차 좋아질 거야. 오늘의 처방은 ' + state + ' 마음에 ' + weather + ' 산책, 그리고 ' + energy + ' 리듬의 음악 한 곡이에요.';
          }
        });
        row.appendChild(btn);
      });
    }

    makePickRow(row1, [
      { label: '🙂 보통', value: '잔잔한' },
      { label: '😥 우울', value: '따뜻한' },
      { label: '😡 예민', value: '천천한' },
      { label: '🤩 신남', value: '유쾌한' }
    ], 'state');

    makePickRow(row2, [
      { label: '⚡ 고에너지', value: '빠른' },
      { label: '🪫 저에너지', value: '느린' },
      { label: '🔋 중간', value: '안정적' }
    ], 'energy');

    makePickRow(row3, [
      { label: '☀ 맑음', value: '햇빛' },
      { label: '🌧 비', value: '빗소리' },
      { label: '🌙 밤', value: '달빛' }
    ], 'weather');

    var randomTip = createEl('button', 'mg-btn mg-btn-sub', '차차 응원 받기');
    randomTip.type = 'button';
    randomTip.addEventListener('click', function () {
      var tips = [
        '차차 좋아질 거야, 차차 좋아질 거야. 지금도 충분히 잘하고 있어요.',
        '차차 좋아질 거야. 작은 한 걸음이면 오늘은 충분해요.',
        '차차 좋아질 거야. 마음의 날씨는 지나가고, 당신은 그대로 빛나요.',
        '차차 좋아질 거야. 토닥토닥, 지금은 숨을 고르는 시간이에요.',
        '차차 좋아질 거야. 괜찮아질 때까지 내가 곁에서 다독여줄게요.'
      ];
      output.textContent = tips[Math.floor(Math.random() * tips.length)];
    });

    wrap.appendChild(row1);
    wrap.appendChild(row2);
    wrap.appendChild(row3);
    wrap.appendChild(randomTip);
    wrap.appendChild(output);
    mount.appendChild(wrap);
  }

  function renderDonutGame(mount) {
    var wrap = createEl('div', 'mg-game');
    wrap.appendChild(createEl('p', 'mg-game-title', '도넛 히어로 챌린지'));
    wrap.appendChild(createEl('p', 'mg-line', '도넛은 +점수, 모기는 -점수! 15초 최고점 도전.'));

    var hud = createEl('div', 'mg-hud');
    var scoreText = createEl('span', 'mg-pill', '점수 0');
    var comboText = createEl('span', 'mg-pill', '콤보 x1');
    var timeText = createEl('span', 'mg-pill', '시간 15초');
    hud.appendChild(scoreText);
    hud.appendChild(comboText);
    hud.appendChild(timeText);

    var start = createEl('button', 'mg-btn', '시작');
    start.type = 'button';

    var stage = createEl('div', 'mg-donut-stage');
    var donut = createEl('button', 'mg-target good', '🍩');
    var bug = createEl('button', 'mg-target bad', '🦟');
    donut.type = 'button';
    bug.type = 'button';
    donut.style.display = 'none';
    bug.style.display = 'none';
    stage.appendChild(donut);
    stage.appendChild(bug);

    var status = createEl('div', 'mg-status', '시작 버튼을 눌러주세요.');

    var score = 0;
    var combo = 1;
    var left = 15;
    var run = false;
    var tick = null;
    var mover = null;

    function moveTarget(node) {
      var maxX = Math.max(0, stage.clientWidth - 64);
      var maxY = Math.max(0, stage.clientHeight - 64);
      node.style.left = Math.floor(Math.random() * (maxX + 1)) + 'px';
      node.style.top = Math.floor(Math.random() * (maxY + 1)) + 'px';
    }

    function syncHud() {
      scoreText.textContent = '점수 ' + score;
      comboText.textContent = '콤보 x' + combo;
      timeText.textContent = '시간 ' + left + '초';
    }

    function finish() {
      run = false;
      clearInterval(tick);
      clearInterval(mover);
      tick = null;
      mover = null;
      start.disabled = false;
      donut.style.display = 'none';
      bug.style.display = 'none';
      status.textContent = '종료! 최종 점수: ' + score + '점';
    }

    start.addEventListener('click', function () {
      if (run) return;
      run = true;
      score = 0;
      combo = 1;
      left = 15;
      start.disabled = true;
      donut.style.display = 'block';
      bug.style.display = 'block';
      moveTarget(donut);
      moveTarget(bug);
      syncHud();
      status.textContent = '도넛을 빠르게 눌러주세요!';

      tick = setInterval(function () {
        left -= 1;
        syncHud();
        if (left <= 0) finish();
      }, 1000);

      mover = setInterval(function () {
        if (!run) return;
        moveTarget(donut);
        moveTarget(bug);
      }, 650);
    });

    donut.addEventListener('click', function () {
      if (!run) return;
      score += 5 * combo;
      combo = clamp(combo + 1, 1, 8);
      status.textContent = '좋아요! 콤보 상승';
      moveTarget(donut);
      syncHud();
    });

    bug.addEventListener('click', function () {
      if (!run) return;
      score -= 8;
      combo = 1;
      status.textContent = '앗! 모기 맞음';
      moveTarget(bug);
      syncHud();
    });

    wrap.appendChild(hud);
    wrap.appendChild(start);
    wrap.appendChild(stage);
    wrap.appendChild(status);
    mount.appendChild(wrap);
  }

  function chooseGame(title, mount) {
    var text = String(title || '');
    if (text.indexOf('슈퍼 똥 파워') !== -1) return renderPoopGame(mount);
    if (text.indexOf('맘고쳐') !== -1) return renderClinicGame(mount);
    if (text.indexOf('도넛') !== -1) return renderDonutGame(mount);
    return renderClinicGame(mount);
  }

  function renderGames(books) {
    var host = mountHost();
    var wrap = createEl('div', 'mg-wrap');

    var head = createEl('div', 'mg-head');
    head.appendChild(createEl('h3', 'mg-title', '출간도서 미니 게임 체험존'));
    head.appendChild(createEl('p', 'mg-sub', '책마다 분위기가 다른 인터랙티브 게임을 즐겨보세요.'));
    wrap.appendChild(head);

    var grid = createEl('div', 'mg-grid');
    books.slice().sort(function (a, b) {
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    }).forEach(function (book) {
      var card = createEl('article', 'mg-card');
      var cover = createEl('img', 'mg-cover');
      cover.src = book.imageUrl || '';
      cover.alt = book.title || 'book cover';
      card.appendChild(cover);
      card.appendChild(createEl('h4', 'mg-book-title', book.title || '책'));
      chooseGame(book.title, card);
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    host.innerHTML = '';
    host.appendChild(wrap);
  }

  function boot() {
    fetch('/api/books')
      .then(function (res) { return res.json(); })
      .then(function (data) { renderGames(safeBooks(data)); })
      .catch(function () {
        renderGames([
          { title: '슈퍼 똥 파워', imageUrl: '/images/book-1.png', sortOrder: 1 },
          { title: '맘고쳐 한의원', imageUrl: '/images/book-2.png', sortOrder: 2 },
          { title: '도넛 쏘고 슈퍼 히어로', imageUrl: '/images/book-3.png', sortOrder: 3 }
        ]);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var booksSection = q('#books');
      if (booksSection || tries > 30) {
        clearInterval(timer);
        boot();
      }
    }, 200);
  });
})();
