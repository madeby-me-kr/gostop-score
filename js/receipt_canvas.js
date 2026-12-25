/**
 * 1080×1350 명절 고스톱 결산 영수증 카드 Canvas 2D 렌더러 (GoStopReceiptCanvas)
 * - 100% 오프라인 Canvas 2D 생성 (외부 폰트/CDN 의존성 0건)
 * - 단톡방 공유 및 고화질 PNG 저장 지원
 */
(function (root) {
  'use strict';

  var CARD_WIDTH = 1080;
  var CARD_HEIGHT = 1350;
  var FONT_STACK = '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';

  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawReceiptPaper(ctx, x, y, w, h) {
    var toothW = 24;
    var toothH = 12;
    var count = Math.floor(w / toothW);
    var actualToothW = w / count;

    ctx.save();
    ctx.shadowColor = 'rgba(27, 38, 59, 0.16)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 14;

    ctx.beginPath();
    ctx.moveTo(x, y + toothH);
    for (var i = 0; i < count; i++) {
      var tx = x + i * actualToothW;
      ctx.lineTo(tx + actualToothW / 2, y);
      ctx.lineTo(tx + actualToothW, y + toothH);
    }
    ctx.lineTo(x + w, y + h - toothH);
    for (var j = count - 1; j >= 0; j--) {
      var bx = x + j * actualToothW;
      ctx.lineTo(bx + actualToothW / 2, y + h);
      ctx.lineTo(bx, y + h - toothH);
    }
    ctx.closePath();
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.restore();

    // Subtle paper border
    ctx.save();
    ctx.strokeStyle = '#E6DCCB';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawDashedLine(ctx, x1, y, x2) {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = '#D5C7B2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawBarcode(ctx, x, y, w, h, seedText) {
    var hash = 2166136261;
    for (var i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    var bars = 54;
    var cursor = x;
    var unit = w / 118;
    ctx.save();
    ctx.fillStyle = '#1B263B';
    for (var b = 0; b < bars; b++) {
      hash = Math.imul(hash ^ (b * 37), 16777619);
      var barUnits = (Math.abs(hash) % 3 === 0) ? 2.4 : 1.2;
      var gapUnits = (Math.abs(hash >> 4) % 2 === 0) ? 1.1 : 1.8;
      if (cursor + barUnits * unit > x + w) break;
      ctx.fillRect(cursor, y, Math.max(2, barUnits * unit), h);
      cursor += (barUnits + gapUnits) * unit;
    }
    ctx.restore();
  }

  function getDateString(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var days = ['일', '월', '화', '수', '목', '금', '토'];
    return y + '.' + m + '.' + day + ' (' + days[d.getDay()] + ')';
  }

  function getModeLabel(mode) {
    if (mode === 2) return '2인 맞고';
    if (mode === 4) return '4인 고스톱 (광팔기)';
    return '3인 고스톱';
  }

  function truncateText(ctx, text, maxW) {
    var s = String(text || '');
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) {
      s = s.slice(0, -1);
    }
    return s + '…';
  }

  function renderReceiptCanvas(canvas, state, engine) {
    var eng = engine || (root && root.GoStopEngine);
    if (!canvas || !eng) return null;

    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    var ctx = canvas.getContext('2d');

    // 1. Warm Holiday Background
    var bgGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
    bgGrad.addColorStop(0, '#1B263B');
    bgGrad.addColorStop(0.55, '#24344D');
    bgGrad.addColorStop(1, '#141D2E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    // Subtle decorative corner motifs
    ctx.save();
    ctx.fillStyle = 'rgba(212, 155, 42, 0.08)';
    ctx.beginPath();
    ctx.arc(980, 120, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(200, 35, 51, 0.09)';
    ctx.beginPath();
    ctx.arc(100, 1230, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Thermal Receipt Paper
    var paperX = 68;
    var paperY = 44;
    var paperW = CARD_WIDTH - 136; // 944
    var paperH = CARD_HEIGHT - 88; // 1262
    drawReceiptPaper(ctx, paperX, paperY, paperW, paperH);

    var padX = paperX + 54;
    var innerW = paperW - 108; // 836
    var y = paperY + 56;

    // 3. Receipt Header
    // Brand pill
    drawRoundedRect(ctx, padX, y, 332, 42, 21);
    ctx.fillStyle = '#1B263B';
    ctx.fill();
    ctx.fillStyle = '#F6D365';
    ctx.font = '700 20px ' + FONT_STACK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('불편해서만듦 · 고스톱 점수판', padX + 166, y + 21);

    // Mode pill on right
    var modeTxt = getModeLabel(state.mode);
    drawRoundedRect(ctx, padX + innerW - 220, y, 220, 40, 20);
    ctx.fillStyle = '#FDF2F2';
    ctx.fill();
    ctx.strokeStyle = '#FECACA';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.font = '800 20px ' + FONT_STACK;
    ctx.textAlign = 'center';
    ctx.fillText(modeTxt, padX + innerW - 110, y + 20);

    y += 70;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1B263B';
    ctx.font = '900 48px ' + FONT_STACK;
    ctx.fillText('명절 고스톱 결산 영수증', padX, y + 36);

    y += 60;
    ctx.fillStyle = '#5C677D';
    ctx.font = '600 23px ' + FONT_STACK;
    var unitStr = '점당 ' + eng.formatValue(state.pointValue, state.unitType, false);
    var roundStr = '총 ' + (state.rounds ? state.rounds.length : 0) + '판 진행';
    ctx.fillText(getDateString(new Date()) + '   ·   ' + roundStr + '   ·   ' + unitStr, padX, y + 18);

    y += 42;
    drawDashedLine(ctx, padX, y, padX + innerW);
    y += 28;

    // Compute stats
    var awards = eng.computeRankingsAndAwards(state);
    var transfers = eng.computeMinimalSettlement(state.players);
    var leader = awards.leader;

    // 4. Today's Champion Highlight Box
    drawRoundedRect(ctx, padX, y, innerW, 146, 22);
    var champGrad = ctx.createLinearGradient(padX, y, padX + innerW, y + 146);
    champGrad.addColorStop(0, '#FFF7E6');
    champGrad.addColorStop(1, '#FCECC8');
    ctx.fillStyle = champGrad;
    ctx.fill();
    ctx.strokeStyle = '#E5B852';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#9A6700';
    ctx.font = '800 22px ' + FONT_STACK;
    ctx.textAlign = 'left';
    ctx.fillText('🏆 오늘의 1위 (최고 득점자)', padX + 30, y + 44);

    var leaderName = leader ? truncateText(ctx, leader.name, 360) : '-';
    var leaderScoreStr = leader ? eng.formatValue(leader.score, state.unitType, true) : eng.formatValue(0, state.unitType, false);
    ctx.fillStyle = '#1B263B';
    ctx.font = '900 46px ' + FONT_STACK;
    ctx.fillText(leaderName, padX + 30, y + 108);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 46px ' + FONT_STACK;
    ctx.fillText(leaderScoreStr, padX + innerW - 30, y + 98);

    ctx.fillStyle = '#6B5322';
    ctx.font = '700 20px ' + FONT_STACK;
    ctx.fillText(leader ? ('승리 ' + leader.wins + '회') : '기록 대기', padX + innerW - 30, y + 130);

    y += 170;

    // 5. Hall of Fame (2 Cards)
    var cardGap = 20;
    var halfW = (innerW - cardGap) / 2;
    var hofH = 112;

    // Card 1: Most Wins
    drawRoundedRect(ctx, padX, y, halfW, hofH, 18);
    ctx.fillStyle = '#F5F7FA';
    ctx.fill();
    ctx.strokeStyle = '#DCE3EC';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#4A5B75';
    ctx.font = '800 20px ' + FONT_STACK;
    ctx.fillText('👑 최다 승리왕', padX + 24, y + 40);
    ctx.fillStyle = '#1B263B';
    ctx.font = '900 30px ' + FONT_STACK;
    var mostWinTxt = awards.mostWins
      ? (truncateText(ctx, awards.mostWins.name, 190) + ' · ' + awards.mostWins.wins + '승')
      : '기록 없음';
    ctx.fillText(mostWinTxt, padX + 24, y + 86);

    // Card 2: Most Baks (or Best Single Round)
    var rightX = padX + halfW + cardGap;
    drawRoundedRect(ctx, rightX, y, halfW, hofH, 18);
    ctx.fillStyle = '#FDF4F4';
    ctx.fill();
    ctx.strokeStyle = '#F7D2D2';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#991B1B';
    ctx.font = '800 20px ' + FONT_STACK;
    if (awards.mostBaks) {
      ctx.fillText('💥 최다 박 명예의 전당', rightX + 24, y + 40);
      ctx.fillStyle = '#1B263B';
      ctx.font = '900 30px ' + FONT_STACK;
      ctx.fillText(truncateText(ctx, awards.mostBaks.name, 190) + ' · ' + awards.mostBaks.baks + '박', rightX + 24, y + 86);
    } else {
      ctx.fillText('⚡ 최고 단일 득점', rightX + 24, y + 40);
      ctx.fillStyle = '#1B263B';
      ctx.font = '900 28px ' + FONT_STACK;
      var bestTxt = awards.bestRound
        ? (truncateText(ctx, awards.bestRound.playerName, 140) + ' ' + eng.formatValue(awards.bestRound.amount, state.unitType, true))
        : '기록 없음';
      ctx.fillText(bestTxt, rightX + 24, y + 86);
    }

    y += hofH + 34;

    // 6. Final Ranking Table
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1B263B';
    ctx.font = '900 26px ' + FONT_STACK;
    ctx.fillText('최종 점수 순위', padX, y);
    y += 18;

    var rowH = awards.ranked.length >= 4 ? 64 : 74;
    awards.ranked.forEach(function (p, idx) {
      var rowY = y + idx * (rowH + 10);
      drawRoundedRect(ctx, padX, rowY, innerW, rowH, 14);
      ctx.fillStyle = idx === 0 ? '#FFF9EC' : '#F8F6F2';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? '#F0D48F' : '#ECE3D5';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Rank badge
      var rankEmoji = p.rank === 1 ? '1위' : (p.rank + '위');
      drawRoundedRect(ctx, padX + 18, rowY + (rowH - 38) / 2, 66, 38, 10);
      ctx.fillStyle = p.rank === 1 ? '#D49B2A' : (idx === awards.ranked.length - 1 && p.score < 0 ? '#94A3B8' : '#1B263B');
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 20px ' + FONT_STACK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rankEmoji, padX + 51, rowY + rowH / 2);

      // Name + wins/baks meta
      ctx.textAlign = 'left';
      ctx.fillStyle = '#1B263B';
      ctx.font = '800 27px ' + FONT_STACK;
      ctx.fillText(truncateText(ctx, p.name, 260), padX + 104, rowY + rowH / 2);

      ctx.fillStyle = '#64748B';
      ctx.font = '600 20px ' + FONT_STACK;
      ctx.fillText(p.wins + '승 · ' + p.baks + '박', padX + 390, rowY + rowH / 2);

      // Score
      ctx.textAlign = 'right';
      ctx.fillStyle = p.score > 0 ? '#0F766E' : (p.score < 0 ? '#B91C1C' : '#64748B');
      ctx.font = '900 30px ' + FONT_STACK;
      ctx.fillText(eng.formatValue(p.score, state.unitType, true), padX + innerW - 24, rowY + rowH / 2);
      ctx.textBaseline = 'alphabetic';
    });

    y += awards.ranked.length * (rowH + 10) + 20;
    drawDashedLine(ctx, padX, y, padX + innerW);
    y += 38;

    // 7. Minimal Settlement Summary
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1B263B';
    ctx.font = '900 26px ' + FONT_STACK;
    ctx.fillText('최소 정산 요약', padX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px ' + FONT_STACK;
    ctx.fillText('점수 차액 자동 정리', padX + innerW, y);
    y += 18;

    var maxLines = Math.min(3, transfers.length);
    if (maxLines === 0) {
      drawRoundedRect(ctx, padX, y, innerW, 64, 14);
      ctx.fillStyle = '#F5F7FA';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#64748B';
      ctx.font = '700 22px ' + FONT_STACK;
      ctx.fillText('모든 참가자의 점수가 0으로 균형을 이루고 있습니다.', padX + innerW / 2, y + 32);
      ctx.textBaseline = 'alphabetic';
    } else {
      var settleH = maxLines === 3 ? 56 : 64;
      for (var tIdx = 0; tIdx < maxLines; tIdx++) {
        var tr = transfers[tIdx];
        var sy = y + tIdx * (settleH + 8);
        drawRoundedRect(ctx, padX, sy, innerW, settleH, 14);
        ctx.fillStyle = '#F0FDF9';
        ctx.fill();
        ctx.strokeStyle = '#99F6E4';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#1B263B';
        ctx.font = '800 24px ' + FONT_STACK;
        ctx.fillText(
          truncateText(ctx, tr.fromName, 200) + '  →  ' + truncateText(ctx, tr.toName, 200),
          padX + 24,
          sy + settleH / 2
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = '#0F766E';
        ctx.font = '900 27px ' + FONT_STACK;
        ctx.fillText(eng.formatValue(tr.amount, state.unitType, false), padX + innerW - 24, sy + settleH / 2);
        ctx.textBaseline = 'alphabetic';
      }
    }

    // 8. Barcode & Utility Disclaimer Footer (anchored cleanly near bottom of paper)
    var footerTop = paperY + paperH - 156;
    drawDashedLine(ctx, padX, footerTop, padX + innerW);

    var barcodeW = 460;
    var barcodeX = paperX + (paperW - barcodeW) / 2;
    drawBarcode(
      ctx,
      barcodeX,
      footerTop + 20,
      barcodeW,
      54,
      'GOSTOP-' + state.mode + '-' + (state.rounds ? state.rounds.length : 0) + '-' + state.pointValue
    );

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1B263B';
    ctx.font = '800 22px ' + FONT_STACK;
    ctx.fillText('불편해서만듦 · 고스톱 점수판', paperX + paperW / 2, footerTop + 104);

    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px ' + FONT_STACK;
    ctx.fillText('가족·친목 화투 놀이용 단순 점수 계산기 (@madeby_me_kr)', paperX + paperW / 2, footerTop + 132);

    return canvas;
  }

  var api = {
    CARD_WIDTH: CARD_WIDTH,
    CARD_HEIGHT: CARD_HEIGHT,
    renderReceiptCanvas: renderReceiptCanvas
  };

  if (root && typeof root === 'object') root.GoStopReceiptCanvas = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
