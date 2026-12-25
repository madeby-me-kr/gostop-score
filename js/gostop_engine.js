/**
 * 고스톱 점수판 핵심 계산·정산·통계 엔진 (GoStopEngine)
 * - 오프라인 가족·친목 화투 놀이용 순수 점수·배수 계산 유틸리티
 * - 2인 맞고 / 3인 고스톱 / 4인(광팔기 포함) 모드 지원
 * - 모든 라운드 및 보너스 기록은 엄격하게 합계 0(Zero-Sum)을 보존합니다.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'gostop_score_commercial_v1';

  var DEFAULT_RULES = {
    go3Mult: true,       // 3고 ×2, 4고 ×4, 5고 ×8
    gwangbak: true,      // 광박 ×2
    pibak: true,         // 피박 ×2
    meongbak: true,      // 멍박 ×2
    shakeMult: true,     // 흔들기/폭탄 1회 ×2, 2회 ×4
    gobakDokbak: true,   // 3·4인 고박 시 독박(몰아내기) 적용 (2인은 ×2)
    nagariMult: true,    // 나가리 시 다음 판 ×2 자동 적용
    gwangSell: true,     // 4인 모드 쉬는 사람 광팔기 점수 반영
    gwangSellPoints: 1   // 광팔기 1장당 기본 점수 (1점 또는 3점 등 커스텀 가능)
  };

  var FAMILY_PRESETS = {
    family: {
      label: '명절 가족',
      names: ['아빠', '엄마', '나', '동생']
    },
    relatives: {
      label: '친척 모임',
      names: ['큰아빠', '고모', '삼촌', '사촌']
    },
    friends: {
      label: '친구 모임',
      names: ['민수', '지영', '현우', '수진']
    }
  };

  var PLAYER_IDS = ['P1', 'P2', 'P3', 'P4'];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultPlayers(mode, presetKey) {
    var count = [2, 3, 4].indexOf(Number(mode)) !== -1 ? Number(mode) : 3;
    var preset = FAMILY_PRESETS[presetKey] || FAMILY_PRESETS.family;
    var list = [];
    for (var i = 0; i < count; i++) {
      list.push({
        id: PLAYER_IDS[i],
        name: preset.names[i] || ('참가자' + (i + 1)),
        score: 0
      });
    }
    return list;
  }

  function createDefaultState(options) {
    options = options || {};
    var mode = [2, 3, 4].indexOf(Number(options.mode)) !== -1 ? Number(options.mode) : 3;
    var preset = options.preset || 'family';
    return {
      version: 1,
      mode: mode,
      unitType: options.unitType === 'won' ? 'won' : 'point', // 기본값: 'point' (P), 선택: 'won' (원 - 가족 간식비 환산)
      pointValue: Math.max(1, Number(options.pointValue) || 100),
      nagariMult: 1,
      rules: Object.assign({}, DEFAULT_RULES, options.rules || {}),
      players: createDefaultPlayers(mode, preset),
      rounds: [] // 최신 기록이 index 0 (unshift)
    };
  }

  function getUnitSuffix(unitType) {
    return unitType === 'won' ? '원' : 'P';
  }

  function formatValue(num, unitType, withSign) {
    var n = Math.round(Number(num) || 0);
    var absStr = Math.abs(n).toLocaleString('ko-KR');
    var suffix = getUnitSuffix(unitType);
    if (n < 0) return '-' + absStr + suffix;
    if (withSign && n > 0) return '+' + absStr + suffix;
    return absStr + suffix;
  }

  function getGoMultiplier(goCount, rules) {
    var g = Math.max(0, Math.min(5, Math.floor(Number(goCount) || 0)));
    if (!rules || !rules.go3Mult) return 1;
    if (g >= 3) return Math.pow(2, g - 2); // 3고: 2, 4고: 4, 5고: 8
    return 1;
  }

  function getShakeMultiplier(shakeCount, rules) {
    var s = Math.max(0, Math.min(2, Math.floor(Number(shakeCount) || 0)));
    if (!rules || !rules.shakeMult) return 1;
    return Math.pow(2, s); // 0: 1, 1: 2, 2: 4
  }

  /**
   * 1라운드 점수 및 배수 실시간 계산
   * @param {Object} state - 전체 게임 상태
   * @param {Object} draft - {
   *   winnerId,
   *   restPlayerId (4인 모드일 때 광팔기/쉬는 사람 ID),
   *   gwangSellCount (0~6, 4인 쉬는 사람이 판 광 매수),
   *   baseScore (기본 점수 >= 1),
   *   goCount (0~5),
   *   shakeCount (0~2),
   *   losers: {
   *     [playerId]: {
   *       baks: { gwangbak, pibak, meongbak, gobak },
   *       extraMult (기본 1, 수동 조정 시 1~16),
   *       dokbak (boolean),
   *       manualAmount (number | null)
   *     }
   *   }
   * }
   */
  function calculateRound(state, draft) {
    var rules = Object.assign({}, DEFAULT_RULES, state.rules || {});
    var players = state.players || [];
    var pointValue = Math.max(1, Number(state.pointValue) || 100);
    var unitType = state.unitType || 'point';
    var baseScore = Math.max(1, Math.floor(Number(draft.baseScore) || 1));
    var goCount = Math.max(0, Math.min(5, Math.floor(Number(draft.goCount) || 0)));
    var shakeCount = Math.max(0, Math.min(2, Math.floor(Number(draft.shakeCount) || 0)));

    var winner = players.find(function (p) { return p.id === draft.winnerId; }) || players[0];
    var restPlayer = null;
    if (state.mode === 4 && players.length === 4) {
      restPlayer = players.find(function (p) { return p.id === draft.restPlayerId && p.id !== winner.id; })
        || players.find(function (p) { return p.id !== winner.id; });
    }

    var activeLosers = players.filter(function (p) {
      if (p.id === winner.id) return false;
      if (restPlayer && p.id === restPlayer.id) return false;
      return true;
    });

    var effectiveBasePoints = baseScore + goCount;
    var goMult = getGoMultiplier(goCount, rules);
    var shakeMult = getShakeMultiplier(shakeCount, rules);
    var activeNagariMult = rules.nagariMult ? Math.max(1, Number(state.nagariMult) || 1) : 1;
    var commonMult = goMult * shakeMult * activeNagariMult;

    var loserDraftMap = draft.losers || {};
    var rawResults = {};
    var dokbakId = null;

    activeLosers.forEach(function (loser) {
      var ld = loserDraftMap[loser.id] || {};
      var baks = Object.assign({ gwangbak: false, pibak: false, meongbak: false, gobak: false }, ld.baks || {});
      var extraMult = Math.max(1, Math.floor(Number(ld.extraMult) || 1));

      var bakMult = 1;
      var tags = [];
      var formulaParts = [];

      // 기본 + 고 표시
      var baseExpr = goCount > 0 ? ('기본 ' + baseScore + '점 + ' + goCount + '고(+' + goCount + ')') : ('기본 ' + baseScore + '점');
      formulaParts.push(baseExpr);

      if (goMult > 1) formulaParts.push(goCount + '고(' + goMult + '배)');
      if (shakeMult > 1) formulaParts.push((shakeCount === 1 ? '흔들기/폭탄' : '흔들기·폭탄 2회') + '(' + shakeMult + '배)');
      if (activeNagariMult > 1) formulaParts.push('나가리(' + activeNagariMult + '배)');

      if (baks.gwangbak && rules.gwangbak) {
        bakMult *= 2;
        tags.push('광박');
        formulaParts.push('광박(2배)');
      }
      if (baks.pibak && rules.pibak) {
        bakMult *= 2;
        tags.push('피박');
        formulaParts.push('피박(2배)');
      }
      if (baks.meongbak && rules.meongbak) {
        bakMult *= 2;
        tags.push('멍박');
        formulaParts.push('멍박(2배)');
      }

      // 고박 처리: 2인 맞고에서는 ×2 배수, 3·4인에서 gobakDokbak 규칙 ON이면 독박 적용 (OFF면 ×2)
      var isGobakDokbak = false;
      if (baks.gobak) {
        tags.push('고박');
        if (activeLosers.length >= 2 && rules.gobakDokbak) {
          isGobakDokbak = true;
        } else {
          bakMult *= 2;
          formulaParts.push('고박(2배)');
        }
      }

      if (extraMult > 1) {
        bakMult *= extraMult;
        tags.push('추가×' + extraMult);
        formulaParts.push('추가(' + extraMult + '배)');
      }

      var totalMult = commonMult * bakMult;
      var calculatedPoints = effectiveBasePoints * totalMult;
      var autoAmount = calculatedPoints * pointValue;
      var manualAmount = (ld.manualAmount !== null && ld.manualAmount !== undefined && ld.manualAmount !== '')
        ? Math.max(0, Math.round(Number(ld.manualAmount)))
        : null;
      var rawAmount = manualAmount !== null ? manualAmount : autoAmount;

      if ((ld.dokbak || isGobakDokbak) && activeLosers.length >= 2 && !dokbakId) {
        dokbakId = loser.id;
      }

      var exprHead = formulaParts[0];
      var exprMults = formulaParts.slice(1);
      var formulaText = exprMults.length
        ? (exprHead + ' × ' + exprMults.join(' × ') + ' = ' + calculatedPoints + '점 → ' + formatValue(rawAmount, unitType, false))
        : (exprHead + ' = ' + calculatedPoints + '점 → ' + formatValue(rawAmount, unitType, false));

      rawResults[loser.id] = {
        id: loser.id,
        name: loser.name,
        baks: baks,
        tags: tags,
        bakMult: bakMult,
        totalMult: totalMult,
        points: calculatedPoints,
        autoAmount: autoAmount,
        rawAmount: rawAmount,
        finalAmount: rawAmount,
        isManual: manualAmount !== null,
        isDokbak: false,
        isExempt: false,
        formulaText: formulaText
      };
    });

    // 독박(몰아내기) 합산 반영
    if (dokbakId && activeLosers.length >= 2) {
      var combined = 0;
      activeLosers.forEach(function (l) {
        combined += rawResults[l.id].rawAmount;
      });
      activeLosers.forEach(function (l) {
        if (l.id === dokbakId) {
          rawResults[l.id].finalAmount = combined;
          rawResults[l.id].isDokbak = true;
          if (rawResults[l.id].tags.indexOf('독박') === -1) rawResults[l.id].tags.push('독박');
          rawResults[l.id].formulaText += ' (독박 합산 → ' + formatValue(combined, unitType, false) + ')';
        } else {
          rawResults[l.id].finalAmount = 0;
          rawResults[l.id].isExempt = true;
          rawResults[l.id].formulaText = '독박 면제 → ' + formatValue(0, unitType, false);
        }
      });
    }

    var grossWinnerGain = 0;
    var deltas = {};
    players.forEach(function (p) { deltas[p.id] = 0; });

    var loserDetails = activeLosers.map(function (l) {
      var r = rawResults[l.id];
      deltas[l.id] = -r.finalAmount;
      grossWinnerGain += r.finalAmount;
      return r;
    });

    deltas[winner.id] = grossWinnerGain;

    // 4인 모드 광팔기 계산 (쉬는 사람이 광을 팔면 승자 득점에서 차감하여 쉬는 사람에게 가산 -> 합계 0 보존)
    var gwangSellCount = (state.mode === 4 && restPlayer && rules.gwangSell)
      ? Math.max(0, Math.min(8, Math.floor(Number(draft.gwangSellCount) || 0)))
      : 0;
    var gwangSellUnitPoints = Math.max(1, Math.floor(Number(rules.gwangSellPoints) || 1));
    var gwangSellAmount = gwangSellCount * gwangSellUnitPoints * pointValue;
    var gwangSellInfo = null;

    if (restPlayer && gwangSellAmount > 0) {
      deltas[winner.id] -= gwangSellAmount;
      deltas[restPlayer.id] += gwangSellAmount;
      gwangSellInfo = {
        playerId: restPlayer.id,
        playerName: restPlayer.name,
        cards: gwangSellCount,
        pointsPerCard: gwangSellUnitPoints,
        amount: gwangSellAmount,
        summaryText: restPlayer.name + ' 광팔기 ' + gwangSellCount + '장(×' + gwangSellUnitPoints + '점) → +' + formatValue(gwangSellAmount, unitType, false)
      };
    }

    var netWinnerGain = deltas[winner.id];

    return {
      winnerId: winner.id,
      winnerName: winner.name,
      restPlayerId: restPlayer ? restPlayer.id : null,
      restPlayerName: restPlayer ? restPlayer.name : null,
      baseScore: baseScore,
      goCount: goCount,
      shakeCount: shakeCount,
      goMult: goMult,
      shakeMult: shakeMult,
      nagariMult: activeNagariMult,
      commonMult: commonMult,
      effectiveBasePoints: effectiveBasePoints,
      dokbakId: dokbakId,
      loserDetails: loserDetails,
      gwangSellInfo: gwangSellInfo,
      grossWinnerGain: grossWinnerGain,
      winnerGain: netWinnerGain,
      deltas: deltas
    };
  }

  /**
   * 특수 보너스 라운드 계산 (총통 / 첫뻑 / 연뻑 / 따닥 / 직접 입력)
   */
  function calculateBonusRound(state, bonusDraft) {
    var players = state.players || [];
    var pointValue = Math.max(1, Number(state.pointValue) || 100);
    var receiver = players.find(function (p) { return p.id === bonusDraft.winnerId; }) || players[0];
    var restPlayerId = state.mode === 4 ? bonusDraft.restPlayerId : null;
    var opponents = players.filter(function (p) {
      return p.id !== receiver.id && p.id !== restPlayerId;
    });

    var pointsPerOpponent = Math.max(1, Math.floor(Number(bonusDraft.pointsPerOpponent) || 3));
    var amountPerOpponent = pointsPerOpponent * pointValue;
    var totalGain = amountPerOpponent * opponents.length;

    var deltas = {};
    players.forEach(function (p) { deltas[p.id] = 0; });
    deltas[receiver.id] = totalGain;
    opponents.forEach(function (op) {
      deltas[op.id] = -amountPerOpponent;
    });

    var reason = String(bonusDraft.reason || '보너스').trim() || '보너스';
    return {
      winnerId: receiver.id,
      winnerName: receiver.name,
      reason: reason,
      pointsPerOpponent: pointsPerOpponent,
      amountPerOpponent: amountPerOpponent,
      winnerGain: totalGain,
      loserDetails: opponents.map(function (op) {
        return {
          id: op.id,
          name: op.name,
          tags: [reason],
          totalMult: 1,
          points: pointsPerOpponent,
          finalAmount: amountPerOpponent
        };
      }),
      deltas: deltas
    };
  }

  /**
   * 연대순 전체 점수 재계산 (Undo / 개별 삭제 / 이름 변경 시 항상 합계 0 및 스냅샷 정합성 보장)
   */
  function recomputeScores(state) {
    var scoreMap = {};
    state.players.forEach(function (p) { scoreMap[p.id] = 0; });

    var chrono = state.rounds.slice().reverse();
    chrono.forEach(function (round) {
      state.players.forEach(function (p) {
        scoreMap[p.id] += Number((round.deltas && round.deltas[p.id]) || 0);
      });
      round.scoresAfter = Object.assign({}, scoreMap);
    });

    state.players.forEach(function (p) {
      p.score = scoreMap[p.id];
    });
    return state;
  }

  /**
   * 최소 정산 계산기 (Greedy Net Settlement)
   * - 복잡한 다자간 점수 차이를 최소 횟수로 묶어 정리
   * - 합계 0 보존 검증 가능
   */
  function computeMinimalSettlement(players) {
    var debtors = [];
    var creditors = [];
    (players || []).forEach(function (p) {
      var s = Math.round(Number(p.score) || 0);
      if (s < 0) debtors.push({ id: p.id, name: p.name, owe: -s });
      else if (s > 0) creditors.push({ id: p.id, name: p.name, get: s });
    });

    debtors.sort(function (a, b) { return b.owe - a.owe || a.id.localeCompare(b.id); });
    creditors.sort(function (a, b) { return b.get - a.get || a.id.localeCompare(b.id); });

    var transfers = [];
    var i = 0;
    var j = 0;
    while (i < debtors.length && j < creditors.length) {
      var amt = Math.min(debtors[i].owe, creditors[j].get);
      if (amt > 0) {
        transfers.push({
          fromId: debtors[i].id,
          fromName: debtors[i].name,
          toId: creditors[j].id,
          toName: creditors[j].name,
          amount: amt
        });
      }
      debtors[i].owe -= amt;
      creditors[j].get -= amt;
      if (debtors[i].owe === 0) i++;
      if (creditors[j].get === 0) j++;
    }
    return transfers;
  }

  /**
   * 순위 및 명예의 전당(최다 승리 · 최다 박 · 최고 단일 득점) 집계
   */
  function computeRankingsAndAwards(state) {
    var players = state.players || [];
    var winCounts = {};
    var bakCounts = {};
    var bestRound = null;

    players.forEach(function (p) {
      winCounts[p.id] = 0;
      bakCounts[p.id] = 0;
    });

    (state.rounds || []).forEach(function (r) {
      if (r.type === 'round' || r.type === 'bonus') {
        if (winCounts[r.winnerId] !== undefined) winCounts[r.winnerId] += 1;
        if (!bestRound || (Number(r.winnerGain) || 0) > bestRound.amount) {
          var wObj = players.find(function (p) { return p.id === r.winnerId; });
          bestRound = {
            playerId: r.winnerId,
            playerName: wObj ? wObj.name : r.winnerName,
            amount: Number(r.winnerGain) || 0,
            score: r.score || r.pointsPerOpponent || 0,
            type: r.type
          };
        }
      }
      if (r.type === 'round' && Array.isArray(r.loserDetails)) {
        r.loserDetails.forEach(function (ld) {
          if (bakCounts[ld.id] === undefined) return;
          var baks = (ld.tags || []).filter(function (t) {
            return t === '광박' || t === '피박' || t === '멍박' || t === '고박';
          }).length;
          bakCounts[ld.id] += baks;
        });
      }
    });

    var ranked = players.map(function (p) {
      return {
        id: p.id,
        name: p.name,
        score: Math.round(Number(p.score) || 0),
        wins: winCounts[p.id] || 0,
        baks: bakCounts[p.id] || 0
      };
    }).sort(function (a, b) {
      return b.score - a.score || b.wins - a.wins || a.id.localeCompare(b.id);
    });

    // 공동 순위 계산
    ranked.forEach(function (item, idx) {
      if (idx > 0 && item.score === ranked[idx - 1].score) {
        item.rank = ranked[idx - 1].rank;
      } else {
        item.rank = idx + 1;
      }
    });

    var mostWins = null;
    var mostBaks = null;
    ranked.forEach(function (p) {
      if (p.wins > 0 && (!mostWins || p.wins > mostWins.wins)) {
        mostWins = { playerId: p.id, name: p.name, wins: p.wins };
      }
      if (p.baks > 0 && (!mostBaks || p.baks > mostBaks.baks)) {
        mostBaks = { playerId: p.id, name: p.name, baks: p.baks };
      }
    });

    return {
      ranked: ranked,
      leader: ranked[0] || null,
      lastPlace: ranked.length > 1 ? ranked[ranked.length - 1] : null,
      mostWins: mostWins,
      mostBaks: mostBaks,
      bestRound: bestRound
    };
  }

  function validateImportedState(parsed) {
    if (!parsed || typeof parsed !== 'object') return null;
    var mode = Number(parsed.mode);
    if ([2, 3, 4].indexOf(mode) === -1) return null;
    if (!Array.isArray(parsed.players) || parsed.players.length !== mode) return null;

    var cleanPlayers = parsed.players.map(function (p, idx) {
      return {
        id: PLAYER_IDS[idx],
        name: String((p && p.name) || ('참가자' + (idx + 1))).trim().slice(0, 14) || ('참가자' + (idx + 1)),
        score: 0
      };
    });

    var cleanState = {
      version: 1,
      mode: mode,
      unitType: parsed.unitType === 'won' ? 'won' : 'point',
      pointValue: Math.max(1, Math.min(100000, Math.floor(Number(parsed.pointValue) || 100))),
      nagariMult: Math.max(1, Math.min(32, Math.floor(Number(parsed.nagariMult) || 1))),
      rules: Object.assign({}, DEFAULT_RULES, parsed.rules || {}),
      players: cleanPlayers,
      rounds: Array.isArray(parsed.rounds) ? parsed.rounds.slice(0, 500) : []
    };

    recomputeScores(cleanState);
    return cleanState;
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_RULES: DEFAULT_RULES,
    FAMILY_PRESETS: FAMILY_PRESETS,
    PLAYER_IDS: PLAYER_IDS,
    createDefaultPlayers: createDefaultPlayers,
    createDefaultState: createDefaultState,
    getUnitSuffix: getUnitSuffix,
    formatValue: formatValue,
    getGoMultiplier: getGoMultiplier,
    getShakeMultiplier: getShakeMultiplier,
    calculateRound: calculateRound,
    calculateBonusRound: calculateBonusRound,
    recomputeScores: recomputeScores,
    computeMinimalSettlement: computeMinimalSettlement,
    computeRankingsAndAwards: computeRankingsAndAwards,
    validateImportedState: validateImportedState
  };

  if (root && typeof root === 'object') root.GoStopEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
