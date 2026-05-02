(function () {
  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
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

    var footer = document.querySelector('[data-testid="footer"]');
    if (footer && footer.parentNode) {
      if (host.parentNode !== footer.parentNode || host.nextSibling !== footer) {
        footer.parentNode.insertBefore(host, footer);
      }
    } else {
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
            this.textContent = '💨';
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
      result.textContent = '종료! 최종 점수: ' + score;
    }

    start.addEventListener('click', function () {
      if (running) return;
      score = 0;
      left = 20;
      running = true;
      scoreText.textContent = '점수 0';
      timeText.textContent = '시간 20초';
      result.textContent = '반짝 아이콘을 찾아주세요.';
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
    wrap.appendChild(createEl('p', 'mg-line', '상태 + 에너지 + 날씨를 고르면 오늘의 다정한 처방이 나와요.'));

    var row1 = createEl('div', 'mg-row');
    var row2 = createEl('div', 'mg-row');
    var row3 = createEl('div', 'mg-row');

    var state = '';
    var energy = '';
    var weather = '';

    var output = createEl('div', 'mg-status', '천천히 세 가지를 골라볼까요?');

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
              '오늘의 처방: ' + state + ' 마음에 ' + weather + ' 분위기, 그리고 ' + energy + ' 에너지를 더해보세요.';
          }
        });
        row.appendChild(btn);
      });
    }

    makePickRow(row1, [
      { label: '조금 울적', value: '포근한' },
      { label: '조금 예민', value: '느긋한' },
      { label: '많이 지침', value: '천천한' },
      { label: '은근 설렘', value: '반짝이는' }
    ], 'state');

    makePickRow(row2, [
      { label: '충전 필요', value: '부드러운' },
      { label: '힘이 넘침', value: '활기찬' },
      { label: '중간 정도', value: '안정적인' }
    ], 'energy');

    makePickRow(row3, [
      { label: '맑은 날', value: '햇살 같은' },
      { label: '비 오는 날', value: '빗소리 같은' },
      { label: '밤의 공기', value: '고요한' }
    ], 'weather');

    var randomTip = createEl('button', 'mg-btn mg-btn-sub', '차차 응원 받기');
    randomTip.type = 'button';
    randomTip.addEventListener('click', function () {
      var tips = [
        '차차 좋아질 거야. 지금도 충분히 잘하고 있어요.',
        '조금만 쉬어도 마음의 온도가 달라질 수 있어요.',
        '오늘의 속도로 걸어도 괜찮아요.',
        '마음은 천천히 고쳐져도 괜찮아요.',
        '당신만의 리듬을 믿어보세요.'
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
    wrap.appendChild(createEl('p', 'mg-line', '도넛은 +점수, 모기는 -점수! 15초 최고점에 도전해요.'));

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
      status.textContent = '종료! 최종 점수: ' + score;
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
      status.textContent = '도넛을 빠르게 눌러주세요.';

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
      status.textContent = '앗, 모기를 눌렀어요.';
      moveTarget(bug);
      syncHud();
    });

    wrap.appendChild(hud);
    wrap.appendChild(start);
    wrap.appendChild(stage);
    wrap.appendChild(status);
    mount.appendChild(wrap);
  }

  function renderGeureolGame(mount) {
    var wrap = createEl('div', 'mg-game mg-game-geureol');
    wrap.appendChild(createEl('p', 'mg-game-title', '그럴만두 운세 뒤집기'));
    wrap.appendChild(createEl('p', 'mg-line', '세 장의 만두 카드 중 하나를 골라 오늘의 모험 운을 확인해요. 대성공은 낮은 확률로 나와요!'));

    var badge = createEl('div', 'mg-geureol-badge', '오늘의 운을 골라보세요');
    var board = createEl('div', 'mg-geureol-board');
    var output = createEl('div', 'mg-status', '카드를 한 장 눌러보세요.');
    var retry = createEl('button', 'mg-btn mg-btn-sub', '다시 섞기');
    retry.type = 'button';

    var revealed = false;
    var rewards = [];

    function buildDeck() {
      var pool = [
        { tier: 'success', icon: '✨', label: '대성공', desc: '그럴 기운 폭발! 오늘은 뭐든 술술 풀릴지도 몰라요.', weight: 1 },
        { tier: 'good', icon: '🥟', label: '행운', desc: '따끈한 행운 도착! 기분 좋은 일이 생길 확률이 높아요.', weight: 3 },
        { tier: 'good', icon: '🌈', label: '웃음 운', desc: '엉뚱한 웃음이 터지는 날! 친구들과 즐거운 순간이 찾아와요.', weight: 3 },
        { tier: 'normal', icon: '🧭', label: '모험 운', desc: '천천히 가도 괜찮아요. 작은 용기가 좋은 방향을 알려줘요.', weight: 5 },
        { tier: 'normal', icon: '💛', label: '따끈 운', desc: '마음이 몽글몽글해지는 하루! 다정한 한마디가 힘이 돼요.', weight: 5 },
        { tier: 'oops', icon: '💨', label: '앗차상', desc: '조금 엉뚱한 날! 서두르지 말고 한 번 더 확인하면 괜찮아요.', weight: 3 }
      ];

      var weighted = [];
      pool.forEach(function (item) {
        for (var i = 0; i < item.weight; i += 1) weighted.push(item);
      });

      rewards = [];
      while (rewards.length < 3) {
        rewards.push(weighted[Math.floor(Math.random() * weighted.length)]);
      }
      revealed = false;
    }

    function renderCards() {
      board.innerHTML = '';
      rewards.forEach(function (reward, idx) {
        var card = createEl('button', 'mg-geureol-card');
        card.type = 'button';
        card.dataset.idx = String(idx);
        card.innerHTML =
          '<span class="mg-geureol-card-mark">?</span>' +
          '<span class="mg-geureol-card-label">만두 카드</span>';

        card.addEventListener('click', function () {
          if (revealed) return;
          revealed = true;
          var chosen = rewards[idx];

          board.querySelectorAll('.mg-geureol-card').forEach(function (node, cardIdx) {
            var current = rewards[cardIdx];
            node.classList.add('is-revealed');
            if (cardIdx === idx) node.classList.add('is-picked');
            node.innerHTML =
              '<span class="mg-geureol-card-mark">' + current.icon + '</span>' +
              '<span class="mg-geureol-card-label">' + current.label + '</span>';
          });

          badge.textContent = '결과 공개';
          output.textContent = chosen.desc;
        });

        board.appendChild(card);
      });
    }

    retry.addEventListener('click', function () {
      badge.textContent = '오늘의 운을 골라보세요';
      output.textContent = '카드를 한 장 눌러보세요.';
      buildDeck();
      renderCards();
    });

    buildDeck();
    renderCards();

    wrap.appendChild(badge);
    wrap.appendChild(board);
    wrap.appendChild(retry);
    wrap.appendChild(output);
    mount.appendChild(wrap);
  }

  function chooseGame(title, mount) {
    var text = String(title || '');
    if (text.indexOf('슈퍼 똥 파워') !== -1) return renderPoopGame(mount);
    if (text.indexOf('맘고쳐') !== -1) return renderClinicGame(mount);
    if (text.indexOf('도넛') !== -1) return renderDonutGame(mount);
    if (text.indexOf('그럴만두') !== -1 || text.indexOf('만두만두') !== -1) return renderGeureolGame(mount);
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
          { title: '도넛 쏘고 슈퍼 히어로', imageUrl: '/images/book-3.png', sortOrder: 3 },
          { title: '만두만두 그럴만두', imageUrl: '/images/book-4.png?v=20260426', sortOrder: 4 }
        ]);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    boot();
  });
})();
