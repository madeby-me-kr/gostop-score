/**
 * 고스톱 점수판 메인 앱 UI 컨트롤러 (app.js)
 * - 오프라인 localStorage 영구 저장 + JSON 백업/복원
 * - 2/3/4인 원탭 전환, 실시간 계산식 미리보기, 나가리, 총통/뻑 보너스, 직전 판 취소
 * - 1080×1350 명절 결산 영수증 PNG 생성·저장·공유
 * - Capacitor Android 하드웨어 뒤로가기 & AdMob 하단 적응형 배너 연동
 */
(function () {
  'use strict';

  var E = window.GoStopEngine;
  var Receipt = window.GoStopReceiptCanvas;
  var AdMob = window.GoStopAdMob;

  var RULE_META = [
    { key: 'go3Mult', title: '3고 이상 배수 적용', desc: '3고 ×2 · 4고 ×4 · 5고 ×8 자동 계산' },
    { key: 'gwangbak', title: '광박 2배', desc: '승자 3광 이상·패자 무광 시 ×2' },
    { key: 'pibak', title: '피박 2배', desc: '패자 피 기준 미달 시 ×2' },
    { key: 'meongbak', title: '멍박 2배', desc: '승자 열끗 7장 이상 시 ×2' },
    { key: 'shakeMult', title: '흔들기 / 폭탄 2배', desc: '1회 ×2 · 2회 ×4 배수 적용' },
    { key: 'gobakDokbak', title: '고박(독박) 적용', desc: '3·4인에서 고박 선택 시 전액 독박 (해제 시 ×2)' },
    { key: 'nagariMult', title: '나가리 다음 판 2배', desc: '나가리 기록 시 다음 판 배수 자동 ×2' },
    { key: 'gwangSell', title: '4인 광팔기 점수 계산', desc: '4인 모드에서 쉬는 사람 광팔기 점수 반영' }
  ];

  var state = loadState();
  var activeTab = 'input';
  var lastBackPress = 0;

  var draft = {
    winnerId: state.players[0].id,
    restPlayerId: state.mode === 4 ? state.players[3].id : null,
    gwangSellCount: 0,
    baseScore: 3,
    goCount: 0,
    shakeCount: 0,
    losers: {}
  };

  var bonusState = {
    winnerId: state.players[0].id,
    reason: '총통',
    pointsPerOpponent: 10
  };

  var tempSettings = {
    unitType: state.unitType,
    gwangSellPoints: state.rules.gwangSellPoints || 1
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(E.STORAGE_KEY);
      if (!raw) return E.createDefaultState({ mode: 3, pointValue: 100, unitType: 'point' });
      var parsed = E.validateImportedState(JSON.parse(raw));
      return parsed || E.createDefaultState({ mode: 3, pointValue: 100, unitType: 'point' });
    } catch (_e) {
      return E.createDefaultState({ mode: 3, pointValue: 100, unitType: 'point' });
    }
  }

  function saveState() {
    try {
      localStorage.setItem(E.STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__gostopToastTimer);
    window.__gostopToastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2200);
  }

  function ensureDraftIntegrity() {
    var ids = state.players.map(function (p) { return p.id; });
    if (ids.indexOf(draft.winnerId) === -1) {
      draft.winnerId = state.players[0].id;
    }
    if (state.mode === 4 && state.players.length === 4) {
      if (!draft.restPlayerId || ids.indexOf(draft.restPlayerId) === -1 || draft.restPlayerId === draft.winnerId) {
        var candidate = state.players.slice().reverse().find(function (p) { return p.id !== draft.winnerId; });
        draft.restPlayerId = candidate ? candidate.id : state.players[3].id;
      }
    } else {
      draft.restPlayerId = null;
      draft.gwangSellCount = 0;
    }

    var activeLosers = state.players.filter(function (p) {
      return p.id !== draft.winnerId && p.id !== draft.restPlayerId;
    });
    var nextLosers = {};
    activeLosers.forEach(function (l) {
      nextLosers[l.id] = draft.losers[l.id] || {
        baks: { gwangbak: false, pibak: false, meongbak: false, gobak: false },
        extraMult: 1,
        dokbak: false,
        manualAmount: null
      };
    });
    draft.losers = nextLosers;
  }

  function resetDraftForNextRound() {
    draft.baseScore = 3;
    draft.goCount = 0;
    draft.shakeCount = 0;
    draft.gwangSellCount = 0;
    draft.losers = {};
    var scoreInput = document.getElementById('baseScoreInput');
    if (scoreInput) scoreInput.value = '3';
    var memoInput = document.getElementById('roundMemoInput');
    if (memoInput) memoInput.value = '';
    ensureDraftIntegrity();
  }

  function clearManualAmounts() {
    Object.keys(draft.losers).forEach(function (id) {
      draft.losers[id].manualAmount = null;
    });
  }

  function renderAll() {
    E.recomputeScores(state);
    ensureDraftIntegrity();

    // Header mode pills & unit button
    document.querySelectorAll('#modePills .mode-pill').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.mode) === state.mode);
    });
    var unitLabel = E.formatValue(state.pointValue, state.unitType, false);
    document.getElementById('unitSummaryBtn').textContent = '점당 ' + unitLabel + ' ›';
    document.getElementById('inlinePointVal').textContent = unitLabel;
    document.getElementById('roundBadgeText').textContent = (state.rounds.length + 1) + '판째';
    document.getElementById('tabRoundCount').textContent = String(state.rounds.length);
    document.getElementById('summaryRoundBadge').textContent = state.rounds.length + '판 누적';

    // Mode guide text
    var guide = state.mode === 2
      ? '2인 맞고 · 1대1 점수 계산'
      : (state.mode === 4 ? '4인 모드 · 쉬는 사람 광팔기 포함' : '3인 고스톱 · 패자별 개별 배수');
    document.getElementById('modeGuideText').textContent = guide;

    // Nagari banner
    var nagariBanner = document.getElementById('nagariBanner');
    if (state.nagariMult > 1 && state.rules.nagariMult) {
      nagariBanner.style.display = 'flex';
      document.getElementById('nagariMultText').textContent = '×' + state.nagariMult;
    } else {
      nagariBanner.style.display = 'none';
    }

    renderScoreboard();
    renderWinnerAndGwangSell();
    renderGoAndShake();
    renderLoserPanels();
    renderPreview();
    renderSummaryTab();
    renderHistoryTab();
  }

  function renderScoreboard() {
    var grid = document.getElementById('scoreboardGrid');
    grid.className = 'scoreboard-grid cols-' + state.mode;
    var awards = E.computeRankingsAndAwards(state);
    var rankById = {};
    awards.ranked.forEach(function (r) { rankById[r.id] = r; });

    var hasScores = state.rounds.length > 0;
    var minScore = awards.lastPlace ? awards.lastPlace.score : 0;

    grid.innerHTML = state.players.map(function (p) {
      var info = rankById[p.id] || { rank: 1, wins: 0 };
      var isLeader = hasScores && info.rank === 1 && p.score > 0;
      var isLast = hasScores && p.score === minScore && p.score < 0;
      var badge = isLeader ? '👑 1위' : (isLast ? '💧 꼴찌' : (info.rank + '위'));
      var scoreClass = p.score > 0 ? 'score-pos' : (p.score < 0 ? 'score-neg' : 'score-zero');
      return (
        '<div class="player-card ' + (isLeader ? 'is-leader' : '') + ' ' + (isLast ? 'is-last' : '') + '" data-open-settings="1">' +
          '<div class="player-card-top">' +
            '<span class="rank-tag">' + badge + '</span>' +
            '<span class="player-wins">' + info.wins + '승</span>' +
          '</div>' +
          '<div class="player-name">' + escapeHtml(p.name) + '</div>' +
          '<div class="player-score ' + scoreClass + '">' + E.formatValue(p.score, state.unitType, true) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderWinnerAndGwangSell() {
    var wGrid = document.getElementById('winnerGrid');
    wGrid.className = 'winner-grid cols-' + state.mode;
    wGrid.innerHTML = state.players.map(function (p) {
      return (
        '<button type="button" class="winner-btn ' + (draft.winnerId === p.id ? 'active' : '') + '" data-winner="' + p.id + '">' +
          escapeHtml(p.name) +
        '</button>'
      );
    }).join('');

    var gBox = document.getElementById('gwangSellBox');
    if (state.mode === 4) {
      gBox.style.display = 'block';
      var restChips = document.getElementById('restPlayerChips');
      restChips.innerHTML = state.players
        .filter(function (p) { return p.id !== draft.winnerId; })
        .map(function (p) {
          return (
            '<button type="button" class="chip ' + (draft.restPlayerId === p.id ? 'active' : '') + '" data-rest="' + p.id + '">' +
              escapeHtml(p.name) +
            '</button>'
          );
        }).join('');

      var countRow = document.getElementById('gwangSellCountRow');
      countRow.style.display = state.rules.gwangSell ? 'flex' : 'none';
      document.getElementById('gwangUnitLabel').textContent = (state.rules.gwangSellPoints || 1) + '점/장';
      var countChips = document.getElementById('gwangCountChips');
      countChips.innerHTML = [0, 1, 2, 3, 4].map(function (n) {
        return (
          '<button type="button" class="chip ' + (draft.gwangSellCount === n ? 'active-red' : '') + '" data-gcount="' + n + '">' +
            (n === 0 ? '없음' : (n + '장')) +
          '</button>'
        );
      }).join('');
    } else {
      gBox.style.display = 'none';
    }
  }

  function renderGoAndShake() {
    document.querySelectorAll('#goGrid .go-btn').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.go) === draft.goCount);
    });
    var goMult = E.getGoMultiplier(draft.goCount, state.rules);
    var goTag = draft.goCount === 0
      ? '없음'
      : (draft.goCount + '고 (+' + draft.goCount + '점' + (goMult > 1 ? ', ×' + goMult + '배' : '') + ')');
    document.getElementById('goSummaryTag').textContent = goTag;

    document.querySelectorAll('#shakeGrid .chip').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.shake) === draft.shakeCount);
    });
    var shakeMult = E.getShakeMultiplier(draft.shakeCount, state.rules);
    document.getElementById('shakeSummaryTag').textContent = draft.shakeCount === 0
      ? '없음'
      : (draft.shakeCount + '회 (×' + shakeMult + '배)');
  }

  function renderLoserPanels() {
    var calc = E.calculateRound(state, draft);
    var wrap = document.getElementById('losersWrap');
    var unitSuffix = E.getUnitSuffix(state.unitType);
    var canDokbak = calc.loserDetails.length >= 2;

    var bakDefs = [
      { key: 'gwangbak', label: '광박', sub: state.rules.gwangbak ? '×2' : 'OFF' },
      { key: 'pibak', label: '피박', sub: state.rules.pibak ? '×2' : 'OFF' },
      { key: 'meongbak', label: '멍박', sub: state.rules.meongbak ? '×2' : 'OFF' },
      { key: 'gobak', label: '고박', sub: (canDokbak && state.rules.gobakDokbak) ? '독박' : '×2' }
    ];

    wrap.innerHTML = calc.loserDetails.map(function (ld) {
      var rawDraft = draft.losers[ld.id];
      return (
        '<div class="loser-panel ' + (ld.isDokbak ? 'is-dokbak' : '') + ' ' + (ld.isExempt ? 'is-exempt' : '') + '">' +
          '<div class="loser-top">' +
            '<div class="loser-name-group">' +
              '<span>' + escapeHtml(ld.name) + '</span>' +
              '<span class="mult-pill ' + (ld.totalMult > 1 ? 'boosted' : '') + '">총 ×' + ld.totalMult + '배</span>' +
            '</div>' +
            (canDokbak
              ? ('<label class="dokbak-label"><input type="checkbox" data-dokbak="' + ld.id + '" ' + (ld.isDokbak ? 'checked' : '') + ' /> 독박(몰아내기)</label>')
              : '<span style="font-size:11px;font-weight:700;color:var(--text-sub);">맞고 상대</span>') +
          '</div>' +
          '<div class="bak-grid">' +
            bakDefs.map(function (b) {
              return (
                '<button type="button" class="bak-btn ' + (rawDraft.baks[b.key] ? 'selected' : '') + '" data-bak-loser="' + ld.id + '" data-bak-key="' + b.key + '">' +
                  b.label + '<small>' + b.sub + '</small>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="loser-formula" id="formula_' + ld.id + '">' + escapeHtml(ld.formulaText) + '</div>' +
          '<div class="loser-bottom">' +
            '<div class="manual-step">' +
              '<span style="font-size:11px;font-weight:700;color:var(--text-sub);">추가배수</span>' +
              '<button type="button" class="mini-step-btn" data-mult-loser="' + ld.id + '" data-mult-delta="-1">−</button>' +
              '<span style="min-width:30px;text-align:center;font-size:12px;font-weight:900;">×' + rawDraft.extraMult + '</span>' +
              '<button type="button" class="mini-step-btn" data-mult-loser="' + ld.id + '" data-mult-delta="1">+</button>' +
            '</div>' +
            '<div class="manual-input-wrap">' +
              '<span>차감</span>' +
              '<input type="number" class="manual-amt-input" data-manual-loser="' + ld.id + '" id="manual_' + ld.id + '" value="' + ld.finalAmount + '" step="100" inputmode="numeric" />' +
              '<span>' + unitSuffix + '</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderPreview(skipInputSync) {
    var calc = E.calculateRound(state, draft);

    if (!skipInputSync) {
      calc.loserDetails.forEach(function (ld) {
        var inp = document.getElementById('manual_' + ld.id);
        if (inp) inp.value = String(ld.finalAmount);
        var fEl = document.getElementById('formula_' + ld.id);
        if (fEl) fEl.textContent = ld.formulaText;
      });
    }

    var lines = calc.loserDetails.map(function (ld) {
      var tagStr = ld.tags.length ? ' [' + ld.tags.join('·') + ']' : '';
      return (
        '<div class="preview-line">' +
          '<span><strong>' + escapeHtml(ld.name) + '</strong> (' + ld.points + '점' + escapeHtml(tagStr) + ')</span>' +
          '<span style="color:var(--red);font-weight:900;">-' + E.formatValue(ld.finalAmount, state.unitType, false) + '</span>' +
        '</div>'
      );
    }).join('');

    var gwangLine = calc.gwangSellInfo
      ? ('<div class="preview-line">' +
          '<span style="color:#92400E;">🎴 ' + escapeHtml(calc.gwangSellInfo.summaryText) + '</span>' +
          '<span style="color:var(--teal);font-weight:900;">+' + E.formatValue(calc.gwangSellInfo.amount, state.unitType, false) + '</span>' +
        '</div>')
      : '';

    document.getElementById('previewBox').innerHTML =
      lines +
      gwangLine +
      '<div class="preview-total">' +
        '<span>🏆 ' + escapeHtml(calc.winnerName) + ' 이번 판 최종 득점</span>' +
        '<span>' + E.formatValue(calc.winnerGain, state.unitType, true) + '</span>' +
      '</div>';
  }

  function renderSummaryTab() {
    var awards = E.computeRankingsAndAwards(state);
    var transfers = E.computeMinimalSettlement(state.players);

    var hofGrid = document.getElementById('hofGrid');
    hofGrid.innerHTML =
      '<div class="hof-card">' +
        '<div class="hof-label">👑 최다 승리왕</div>' +
        '<div class="hof-value">' + (awards.mostWins ? (escapeHtml(awards.mostWins.name) + ' · ' + awards.mostWins.wins + '승') : '기록 대기') + '</div>' +
      '</div>' +
      '<div class="hof-card">' +
        '<div class="hof-label">' + (awards.mostBaks ? '💥 최다 박' : '⚡ 최고 한 판') + '</div>' +
        '<div class="hof-value">' +
          (awards.mostBaks
            ? (escapeHtml(awards.mostBaks.name) + ' · ' + awards.mostBaks.baks + '박')
            : (awards.bestRound ? (escapeHtml(awards.bestRound.playerName) + ' ' + E.formatValue(awards.bestRound.amount, state.unitType, true)) : '기록 대기')) +
        '</div>' +
      '</div>';

    var rankingList = document.getElementById('rankingList');
    rankingList.innerHTML = awards.ranked.map(function (p, idx) {
      var emoji = p.rank === 1 && state.rounds.length > 0 ? '🏆 ' : (idx === awards.ranked.length - 1 && p.score < 0 ? '💧 ' : '');
      var color = p.score > 0 ? 'var(--teal)' : (p.score < 0 ? 'var(--red)' : 'var(--text-sub)');
      return (
        '<div class="settle-row">' +
          '<div>' +
            '<span>' + emoji + p.rank + '위 ' + escapeHtml(p.name) + '</span>' +
            '<span style="font-size:11px;color:var(--text-sub);margin-left:6px;">(' + p.wins + '승 · ' + p.baks + '박)</span>' +
          '</div>' +
          '<span style="color:' + color + ';font-weight:900;">' + E.formatValue(p.score, state.unitType, true) + '</span>' +
        '</div>'
      );
    }).join('');

    var settleList = document.getElementById('settlementList');
    if (!transfers.length) {
      settleList.innerHTML = '<div class="empty-state">정리할 점수 차액이 없습니다. 점수를 먼저 기록해 주세요!</div>';
    } else {
      settleList.innerHTML = transfers.map(function (tr) {
        return (
          '<div class="settle-row highlight">' +
            '<span><strong>' + escapeHtml(tr.fromName) + '</strong> → <strong>' + escapeHtml(tr.toName) + '</strong></span>' +
            '<span style="color:var(--teal);font-weight:900;">' + E.formatValue(tr.amount, state.unitType, false) + '</span>' +
          '</div>'
        );
      }).join('');
    }
  }

  function getPlayerName(id, fallback) {
    var found = state.players.find(function (p) { return p.id === id; });
    return found ? found.name : (fallback || id);
  }

  function renderHistoryTab() {
    var list = document.getElementById('historyList');
    if (!state.rounds.length) {
      list.innerHTML = '<div class="empty-state">아직 기록된 판이 없습니다.<br />[점수 입력] 탭에서 첫 판을 기록해 보세요!</div>';
      return;
    }

    var total = state.rounds.length;
    list.innerHTML = state.rounds.map(function (r, idx) {
      var num = total - idx;
      var badge = r.type === 'bonus'
        ? (num + '회 · ⚡ ' + escapeHtml(r.reason))
        : (num + '판 · ' + r.baseScore + '점' + (r.goCount > 0 ? ('+' + r.goCount + '고') : '') + (r.nagariMult > 1 ? ' · 나가리×' + r.nagariMult : ''));

      var lines = (r.loserDetails || []).map(function (ld) {
        var tags = ld.tags && ld.tags.length ? ' (' + ld.tags.join('·') + ')' : '';
        return (
          '<div class="h-line">' +
            '<span>' + escapeHtml(getPlayerName(ld.id, ld.name)) + ' · ×' + (ld.totalMult || 1) + '배' + escapeHtml(tags) + '</span>' +
            '<span style="color:var(--red);font-weight:800;">-' + E.formatValue(ld.finalAmount, state.unitType, false) + '</span>' +
          '</div>'
        );
      }).join('');

      var gwangHtml = r.gwangSellInfo
        ? ('<div class="h-line"><span style="color:#92400E;">🎴 ' + escapeHtml(getPlayerName(r.gwangSellInfo.playerId, r.gwangSellInfo.playerName)) + ' 광팔기 ' + r.gwangSellInfo.cards + '장</span><span style="color:var(--teal);font-weight:800;">+' + E.formatValue(r.gwangSellInfo.amount, state.unitType, false) + '</span></div>')
        : '';

      var snap = r.scoresAfter || {};
      var snapText = state.players.map(function (p) {
        return escapeHtml(p.name) + ' ' + E.formatValue(snap[p.id] || 0, state.unitType, true);
      }).join(' · ');

      return (
        '<div class="history-item">' +
          '<div class="h-top">' +
            '<div>' +
              '<span class="h-badge">' + badge + '</span>' +
              '<span class="h-winner">🏆 ' + escapeHtml(getPlayerName(r.winnerId, r.winnerName)) + ' ' + E.formatValue(r.winnerGain, state.unitType, true) + '</span>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<span style="font-size:11px;color:var(--text-sub);">' + escapeHtml(r.time || '') + '</span>' +
              '<button type="button" class="del-btn" data-delete-round="' + r.id + '">삭제</button>' +
            '</div>' +
          '</div>' +
          (r.memo ? ('<div class="h-memo">📝 ' + escapeHtml(r.memo) + '</div>') : '') +
          lines +
          gwangHtml +
          '<div class="h-snap"><span>판 후 누적</span><span>' + snapText + '</span></div>' +
        '</div>'
      );
    }).join('');
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.main-tab-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.getElementById('tabInputSection').style.display = tab === 'input' ? 'block' : 'none';
    document.getElementById('tabSummarySection').style.display = tab === 'summary' ? 'block' : 'none';
    document.getElementById('tabHistorySection').style.display = tab === 'history' ? 'block' : 'none';
  }

  function switchMode(newMode) {
    if (newMode === state.mode) return;
    if (state.rounds.length > 0) {
      if (!confirm(newMode + '인 모드로 전환하면 현재 진행 중인 판 기록이 초기화됩니다. 계속할까요?')) return;
    }
    var oldNames = state.players.map(function (p) { return p.name; });
    var presetNames = E.FAMILY_PRESETS.family.names;
    state.mode = newMode;
    state.nagariMult = 1;
    state.rounds = [];
    state.players = [];
    for (var i = 0; i < newMode; i++) {
      state.players.push({
        id: E.PLAYER_IDS[i],
        name: oldNames[i] || presetNames[i] || ('참가자' + (i + 1)),
        score: 0
      });
    }
    draft.winnerId = state.players[0].id;
    resetDraftForNextRound();
    saveState();
    renderAll();
    showToast(newMode + '인 모드로 전환되었습니다.');
  }

  function submitRound() {
    var calc = E.calculateRound(state, draft);
    var memo = (document.getElementById('roundMemoInput').value || '').trim();
    var nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

    state.rounds.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: 'round',
      time: nowTime,
      winnerId: calc.winnerId,
      winnerName: calc.winnerName,
      baseScore: calc.baseScore,
      goCount: calc.goCount,
      shakeCount: calc.shakeCount,
      nagariMult: calc.nagariMult,
      pointValue: state.pointValue,
      memo: memo,
      winnerGain: calc.winnerGain,
      gwangSellInfo: calc.gwangSellInfo,
      loserDetails: calc.loserDetails.map(function (ld) {
        return {
          id: ld.id,
          name: ld.name,
          tags: ld.tags,
          totalMult: ld.totalMult,
          points: ld.points,
          finalAmount: ld.finalAmount
        };
      }),
      deltas: calc.deltas
    });

    state.nagariMult = 1;
    E.recomputeScores(state);
    resetDraftForNextRound();
    saveState();
    renderAll();
    showToast(calc.winnerName + ' ' + E.formatValue(calc.winnerGain, state.unitType, true) + ' 기록 완료!');
  }

  function applyNagari() {
    if (!state.rules.nagariMult) {
      showToast('설정에서 나가리 2배 규칙이 꺼져 있습니다.');
      return;
    }
    state.nagariMult = Math.min(32, (state.nagariMult || 1) * 2);
    saveState();
    renderAll();
    showToast('나가리! 다음 판 배수 ×' + state.nagariMult + ' 적용');
  }

  function undoLastRound() {
    if (!state.rounds.length) {
      showToast('취소할 직전 판 기록이 없습니다.');
      return;
    }
    state.rounds.shift();
    E.recomputeScores(state);
    saveState();
    renderAll();
    showToast('직전 판 기록을 취소했습니다.');
  }

  function deleteRound(roundId) {
    var idx = state.rounds.findIndex(function (r) { return String(r.id) === String(roundId); });
    if (idx === -1) return;
    state.rounds.splice(idx, 1);
    E.recomputeScores(state);
    saveState();
    renderAll();
    showToast('선택한 기록을 삭제하고 점수를 다시 계산했습니다.');
  }

  /* Settings Modal */
  function openSettingsModal() {
    tempSettings.unitType = state.unitType;
    tempSettings.gwangSellPoints = state.rules.gwangSellPoints || 1;
    document.getElementById('setupPointValue').value = String(state.pointValue);

    var namesGrid = document.getElementById('setupNamesGrid');
    namesGrid.innerHTML = state.players.map(function (p, i) {
      return '<input type="text" class="form-input" id="setupName_' + p.id + '" value="' + escapeHtml(p.name) + '" placeholder="참가자 ' + (i + 1) + '" maxlength="12" />';
    }).join('');

    document.querySelectorAll('#unitToggleGrid .unit-opt-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.unit === tempSettings.unitType);
    });

    var rulesList = document.getElementById('rulesSwitchList');
    rulesList.innerHTML = RULE_META.map(function (rm) {
      var checked = state.rules[rm.key] ? 'checked' : '';
      return (
        '<div class="switch-row">' +
          '<div>' +
            '<div class="switch-title">' + rm.title + '</div>' +
            '<div class="switch-desc">' + rm.desc + '</div>' +
          '</div>' +
          '<label class="toggle-switch">' +
            '<input type="checkbox" id="ruleToggle_' + rm.key + '" ' + checked + ' />' +
            '<span class="toggle-slider"></span>' +
          '</label>' +
        '</div>'
      );
    }).join('');

    document.querySelectorAll('#gwangUnitChips .chip').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.gunit) === tempSettings.gwangSellPoints);
    });

    document.getElementById('settingsModal').classList.add('open');
  }

  function saveSettings() {
    var ptVal = Math.max(1, Math.min(100000, Math.floor(Number(document.getElementById('setupPointValue').value) || 100)));
    state.pointValue = ptVal;
    state.unitType = tempSettings.unitType;

    state.players.forEach(function (p, idx) {
      var el = document.getElementById('setupName_' + p.id);
      var val = el ? el.value.trim() : '';
      p.name = val || ('참가자' + (idx + 1));
    });

    RULE_META.forEach(function (rm) {
      var cb = document.getElementById('ruleToggle_' + rm.key);
      if (cb) state.rules[rm.key] = Boolean(cb.checked);
    });
    state.rules.gwangSellPoints = tempSettings.gwangSellPoints;

    saveState();
    closeModal('settingsModal');
    renderAll();
    showToast('설정이 저장되었습니다.');
  }

  /* Bonus Modal */
  function openBonusModal() {
    bonusState.winnerId = draft.winnerId;
    renderBonusModal();
    document.getElementById('bonusModal').classList.add('open');
  }

  function renderBonusModal() {
    var grid = document.getElementById('bonusWinnerGrid');
    grid.className = 'winner-grid cols-' + state.mode;
    grid.innerHTML = state.players.map(function (p) {
      return (
        '<button type="button" class="winner-btn ' + (bonusState.winnerId === p.id ? 'active' : '') + '" data-bonus-winner="' + p.id + '">' +
          escapeHtml(p.name) +
        '</button>'
      );
    }).join('');
    document.getElementById('bonusPointsInput').value = String(bonusState.pointsPerOpponent);
  }

  function submitBonus() {
    var pts = Math.max(1, Math.floor(Number(document.getElementById('bonusPointsInput').value) || 3));
    bonusState.pointsPerOpponent = pts;
    var calc = E.calculateBonusRound(state, {
      winnerId: bonusState.winnerId,
      restPlayerId: draft.restPlayerId,
      reason: bonusState.reason,
      pointsPerOpponent: pts
    });

    state.rounds.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: 'bonus',
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      winnerId: calc.winnerId,
      winnerName: calc.winnerName,
      reason: calc.reason,
      pointsPerOpponent: calc.pointsPerOpponent,
      winnerGain: calc.winnerGain,
      loserDetails: calc.loserDetails,
      deltas: calc.deltas
    });

    E.recomputeScores(state);
    saveState();
    closeModal('bonusModal');
    renderAll();
    showToast(calc.winnerName + ' ' + calc.reason + ' ' + E.formatValue(calc.winnerGain, state.unitType, true) + ' 반영!');
  }

  /* Receipt Modal */
  function openReceiptModal() {
    var canvas = document.getElementById('receiptCanvas');
    Receipt.renderReceiptCanvas(canvas, state, E);
    document.getElementById('receiptModal').classList.add('open');
  }

  function downloadReceiptPng() {
    var canvas = document.getElementById('receiptCanvas');
    Receipt.renderReceiptCanvas(canvas, state, E);
    var a = document.createElement('a');
    var dateStr = new Date().toISOString().slice(0, 10);
    a.download = 'gostop-receipt-' + dateStr + '.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('결산 영수증 PNG(1080×1350)를 저장했습니다!');
  }

  function shareReceiptPng() {
    var canvas = document.getElementById('receiptCanvas');
    Receipt.renderReceiptCanvas(canvas, state, E);
    canvas.toBlob(function (blob) {
      if (!blob) {
        downloadReceiptPng();
        return;
      }
      var file = new File([blob], 'gostop-receipt.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          title: '명절 고스톱 결산 영수증',
          text: '고스톱 점수판으로 정리한 오늘의 가족 고스톱 결산 영수증입니다!',
          files: [file]
        }).catch(function () {});
      } else {
        downloadReceiptPng();
      }
    }, 'image/png');
  }

  /* Text Copy & JSON Backup */
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        showToast('복사에 실패했습니다. 다시 시도해 주세요.');
      });
    } else {
      showToast(successMsg);
    }
  }

  function copySummaryText() {
    var awards = E.computeRankingsAndAwards(state);
    var transfers = E.computeMinimalSettlement(state.players);
    var lines = [
      '🎴 [고스톱 점수판 결산 요약] (총 ' + state.rounds.length + '판 · 점당 ' + E.formatValue(state.pointValue, state.unitType, false) + ')'
    ];
    awards.ranked.forEach(function (p) {
      lines.push(p.rank + '위 ' + p.name + ': ' + E.formatValue(p.score, state.unitType, true) + ' (' + p.wins + '승)');
    });
    if (transfers.length) {
      lines.push('--- 최소 정산 요약 ---');
      transfers.forEach(function (tr) {
        lines.push('• ' + tr.fromName + ' → ' + tr.toName + ': ' + E.formatValue(tr.amount, state.unitType, false));
      });
    }
    lines.push('※ 불편해서만듦 · 고스톱 점수판 (가족·친목 화투 놀이용 단순 점수 계산기)');
    copyText(lines.join('\n'), '결산 요약 텍스트를 복사했습니다!');
  }

  function copyHistoryText() {
    var lines = ['📜 [고스톱 점수판 전체 기록] (총 ' + state.rounds.length + '판)'];
    state.rounds.slice().reverse().forEach(function (r, idx) {
      var num = idx + 1;
      var wName = getPlayerName(r.winnerId, r.winnerName);
      var head = r.type === 'bonus'
        ? (num + '회 [' + r.reason + '] ' + wName + ' ' + E.formatValue(r.winnerGain, state.unitType, true))
        : (num + '판 (' + r.baseScore + '점' + (r.goCount ? '+' + r.goCount + '고' : '') + ') ' + wName + ' ' + E.formatValue(r.winnerGain, state.unitType, true));
      lines.push('- ' + head + (r.memo ? ' # ' + r.memo : ''));
    });
    copyText(lines.join('\n'), '전체 기록을 복사했습니다!');
  }

  function exportJsonBackup() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'gostop-score-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('JSON 백업 파일을 저장했습니다.');
  }

  function importJsonBackup(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var valid = E.validateImportedState(parsed);
        if (!valid) {
          showToast('올바른 고스톱 점수판 백업 파일이 아닙니다.');
          return;
        }
        state = valid;
        draft.winnerId = state.players[0].id;
        resetDraftForNextRound();
        saveState();
        renderAll();
        showToast('백업 기록(' + state.rounds.length + '판)을 복원했습니다!');
      } catch (_e) {
        showToast('백업 파일을 읽지 못했습니다.');
      }
    };
    reader.readAsText(file);
  }

  function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function bindEvents() {
    // Mode switching
    document.getElementById('modePills').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-mode]');
      if (!btn) return;
      switchMode(Number(btn.dataset.mode));
    });

    // Header actions
    document.getElementById('openSettingsBtn').addEventListener('click', openSettingsModal);
    document.getElementById('unitSummaryBtn').addEventListener('click', openSettingsModal);
    document.getElementById('newGameBtn').addEventListener('click', function () {
      if (!confirm('모든 판 기록을 초기화하고 0점부터 새 게임을 시작할까요?\n(플레이어 이름과 규칙 설정은 유지됩니다)')) return;
      state.rounds = [];
      state.nagariMult = 1;
      E.recomputeScores(state);
      resetDraftForNextRound();
      saveState();
      renderAll();
      showToast('새 게임을 시작했습니다!');
    });

    document.getElementById('scoreboardGrid').addEventListener('click', function (ev) {
      if (ev.target.closest('[data-open-settings]')) openSettingsModal();
    });

    document.getElementById('resetNagariBtn').addEventListener('click', function () {
      state.nagariMult = 1;
      saveState();
      renderAll();
      showToast('나가리 배수를 해제했습니다.');
    });

    // Main tabs
    document.querySelectorAll('.main-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.tab);
      });
    });

    // Winner selection
    document.getElementById('winnerGrid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-winner]');
      if (!btn) return;
      draft.winnerId = btn.dataset.winner;
      draft.losers = {};
      ensureDraftIntegrity();
      renderAll();
    });

    // 4-player rest & gwang sell
    document.getElementById('restPlayerChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-rest]');
      if (!btn) return;
      draft.restPlayerId = btn.dataset.rest;
      draft.losers = {};
      ensureDraftIntegrity();
      renderAll();
    });

    document.getElementById('gwangCountChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-gcount]');
      if (!btn) return;
      draft.gwangSellCount = Number(btn.dataset.gcount);
      renderWinnerAndGwangSell();
      renderPreview();
    });

    // Base score stepper & chips
    var scoreInput = document.getElementById('baseScoreInput');
    document.getElementById('scoreMinusBtn').addEventListener('click', function () {
      draft.baseScore = Math.max(1, draft.baseScore - 1);
      scoreInput.value = String(draft.baseScore);
      clearManualAmounts();
      renderPreview();
    });
    document.getElementById('scorePlusBtn').addEventListener('click', function () {
      draft.baseScore = Math.min(999, draft.baseScore + 1);
      scoreInput.value = String(draft.baseScore);
      clearManualAmounts();
      renderPreview();
    });
    scoreInput.addEventListener('input', function () {
      draft.baseScore = Math.max(1, Math.min(999, Math.floor(Number(scoreInput.value) || 1)));
      clearManualAmounts();
      renderPreview();
    });
    document.getElementById('scoreQuickChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-add]');
      if (!btn) return;
      draft.baseScore = Math.min(999, draft.baseScore + Number(btn.dataset.add));
      scoreInput.value = String(draft.baseScore);
      clearManualAmounts();
      renderPreview();
    });

    // Go & Shake
    document.getElementById('goGrid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-go]');
      if (!btn) return;
      draft.goCount = Number(btn.dataset.go);
      clearManualAmounts();
      renderGoAndShake();
      renderLoserPanels();
      renderPreview();
    });

    document.getElementById('shakeGrid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-shake]');
      if (!btn) return;
      draft.shakeCount = Number(btn.dataset.shake);
      clearManualAmounts();
      renderGoAndShake();
      renderLoserPanels();
      renderPreview();
    });

    // Loser panel interactions
    var losersWrap = document.getElementById('losersWrap');
    losersWrap.addEventListener('click', function (ev) {
      var bakBtn = ev.target.closest('[data-bak-loser]');
      if (bakBtn) {
        var lid = bakBtn.dataset.bakLoser;
        var key = bakBtn.dataset.bakKey;
        var lDraft = draft.losers[lid];
        if (!lDraft) return;
        lDraft.baks[key] = !lDraft.baks[key];
        if (key === 'gobak' && state.rules.gobakDokbak && Object.keys(draft.losers).length >= 2) {
          Object.keys(draft.losers).forEach(function (id) {
            draft.losers[id].dokbak = (id === lid) ? lDraft.baks.gobak : false;
            if (id !== lid) draft.losers[id].baks.gobak = false;
          });
        }
        lDraft.manualAmount = null;
        renderLoserPanels();
        renderPreview();
        return;
      }

      var stepBtn = ev.target.closest('[data-mult-loser]');
      if (stepBtn) {
        var sid = stepBtn.dataset.multLoser;
        var delta = Number(stepBtn.dataset.multDelta);
        var sDraft = draft.losers[sid];
        if (!sDraft) return;
        sDraft.extraMult = Math.max(1, Math.min(16, sDraft.extraMult + delta));
        sDraft.manualAmount = null;
        renderLoserPanels();
        renderPreview();
      }
    });

    losersWrap.addEventListener('change', function (ev) {
      var cb = ev.target.closest('[data-dokbak]');
      if (!cb) return;
      var targetId = cb.dataset.dokbak;
      var checked = Boolean(cb.checked);
      Object.keys(draft.losers).forEach(function (id) {
        draft.losers[id].dokbak = (id === targetId) ? checked : false;
        if (!checked && id === targetId && state.rules.gobakDokbak) {
          draft.losers[id].baks.gobak = false;
        }
      });
      renderLoserPanels();
      renderPreview();
    });

    losersWrap.addEventListener('input', function (ev) {
      var inp = ev.target.closest('[data-manual-loser]');
      if (!inp) return;
      var mid = inp.dataset.manualLoser;
      if (!draft.losers[mid]) return;
      var parsed = parseInt(inp.value, 10);
      draft.losers[mid].manualAmount = isNaN(parsed) ? 0 : Math.max(0, parsed);
      renderPreview(true);
    });

    // Primary round actions
    document.getElementById('submitRoundBtn').addEventListener('click', submitRound);
    document.getElementById('nagariBtn').addEventListener('click', applyNagari);
    document.getElementById('bonusBtn').addEventListener('click', openBonusModal);
    document.getElementById('undoBtn').addEventListener('click', undoLastRound);

    // Summary & History actions
    document.getElementById('openReceiptBtn').addEventListener('click', openReceiptModal);
    document.getElementById('copySummaryBtn').addEventListener('click', copySummaryText);
    document.getElementById('copyHistoryBtn').addEventListener('click', copyHistoryText);
    document.getElementById('exportJsonBtn').addEventListener('click', exportJsonBackup);
    document.getElementById('importJsonBtn').addEventListener('click', function () {
      document.getElementById('importJsonInput').click();
    });
    document.getElementById('importJsonInput').addEventListener('change', function (ev) {
      importJsonBackup(ev.target.files && ev.target.files[0]);
      ev.target.value = '';
    });

    document.getElementById('historyList').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-delete-round]');
      if (!btn) return;
      deleteRound(btn.dataset.deleteRound);
    });

    // Settings Modal interactions
    document.getElementById('presetChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-preset]');
      if (!btn) return;
      var preset = E.FAMILY_PRESETS[btn.dataset.preset];
      if (!preset) return;
      state.players.forEach(function (p, i) {
        var inp = document.getElementById('setupName_' + p.id);
        if (inp) inp.value = preset.names[i] || ('참가자' + (i + 1));
      });
      showToast(preset.label + ' 프리셋 이름을 적용했습니다.');
    });

    document.getElementById('pointPresetChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-pt]');
      if (!btn) return;
      document.getElementById('setupPointValue').value = btn.dataset.pt;
    });

    document.getElementById('unitToggleGrid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-unit]');
      if (!btn) return;
      tempSettings.unitType = btn.dataset.unit;
      document.querySelectorAll('#unitToggleGrid .unit-opt-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.unit === tempSettings.unitType);
      });
    });

    document.getElementById('gwangUnitChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-gunit]');
      if (!btn) return;
      tempSettings.gwangSellPoints = Number(btn.dataset.gunit);
      document.querySelectorAll('#gwangUnitChips .chip').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.gunit) === tempSettings.gwangSellPoints);
      });
    });

    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);

    // Bonus Modal interactions
    document.getElementById('bonusWinnerGrid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-bonus-winner]');
      if (!btn) return;
      bonusState.winnerId = btn.dataset.bonusWinner;
      renderBonusModal();
    });

    document.getElementById('bonusReasonChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-reason]');
      if (!btn) return;
      bonusState.reason = btn.dataset.reason;
      bonusState.pointsPerOpponent = Number(btn.dataset.pts) || 3;
      document.querySelectorAll('#bonusReasonChips .chip').forEach(function (c) {
        c.classList.toggle('active', c === btn);
      });
      document.getElementById('bonusPointsInput').value = String(bonusState.pointsPerOpponent);
    });

    document.getElementById('submitBonusBtn').addEventListener('click', submitBonus);

    // Receipt Modal interactions
    document.getElementById('downloadReceiptBtn').addEventListener('click', downloadReceiptPng);
    document.getElementById('shareReceiptBtn').addEventListener('click', shareReceiptPng);

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.close);
      });
    });
    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) backdrop.classList.remove('open');
      });
    });
  }

  function initNativeAndPwa() {
    // Service Worker for Offline PWA
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }

    // Capacitor Android AdMob Bottom Banner (silently skips on web)
    if (AdMob && typeof AdMob.initAndShowBottomBanner === 'function') {
      AdMob.initAndShowBottomBanner().catch(function () {});
    }

    // Capacitor Android Hardware Back Button
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      window.Capacitor.Plugins.App.addListener('backButton', function () {
        var openModals = ['receiptModal', 'bonusModal', 'settingsModal'];
        for (var i = 0; i < openModals.length; i++) {
          var m = document.getElementById(openModals[i]);
          if (m && m.classList.contains('open')) {
            m.classList.remove('open');
            return;
          }
        }
        if (activeTab !== 'input') {
          switchTab('input');
          return;
        }
        var now = Date.now();
        if (now - lastBackPress < 2000) {
          window.Capacitor.Plugins.App.exitApp();
        } else {
          lastBackPress = now;
          showToast('뒤로가기 버튼을 한 번 더 누르면 종료됩니다.');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    renderAll();
    initNativeAndPwa();
  });
})();
