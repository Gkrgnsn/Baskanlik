let m2dAnim = null, m2dMin = 0, m2dSpeed = 1, m2dState = null, m2dLastTick = 0;

window.setMatchSpeed = spd => { m2dSpeed = spd; };

window.skipMatch2D = () => {
  if (!m2dState) return;
  while (m2dMin < 90) stepHighlightEngine(true);
};

function startMatch2D(homeTeam, awayTeam, gHome, gAway, homeScorers, awayScorers, onFinish) {
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dSpeed = 1; m2dLastTick = performance.now();

  const homeCol = homeTeam.color || '#38bdf8';
  const awayCol = (!awayTeam.color || awayTeam.color === homeCol) ? '#f8fafc' : awayTeam.color;

  const highlights = [];
  const usedMins = new Set();
  const pickMin = () => {
    let m = 4 + Math.floor(Math.random() * 84);
    while (usedMins.has(m)) m = (m % 88) + 2;
    usedMins.add(m); return m;
  };

  for (let i = 0; i < gHome; i++) highlights.push({ min: pickMin(), side: 'H', outcome: 'GOAL', scorer: homeScorers[i] || 'Golcü', style: Math.random()<0.5?'WING':'THROUGH' });
  for (let i = 0; i < gAway; i++) highlights.push({ min: pickMin(), side: 'A', outcome: 'GOAL', scorer: awayScorers[i] || 'Forvet', style: Math.random()<0.5?'WING':'THROUGH' });
  for (let i = 0; i < 3; i++) highlights.push({ min: pickMin(), side: Math.random()<0.5?'H':'A', outcome: 'SAVE', scorer: 'Kaleci', style: Math.random()<0.5?'WING':'THROUGH' });
  highlights.sort((a, b) => a.min - b.min);

  const mkTeam = (team, isHome) => {
    const slots = [[24,135],[95,38],[95,100],[95,170],[95,232],[185,55],[185,135],[185,215],[285,40],[295,135],[285,230]];
    const sq = (team.squad || []).filter(p => p.tier === 'A').slice(0, 11);
    return slots.map(([x, y], i) => ({
      x: isHome ? x : 440 - x, y: isHome ? y : 270 - y,
      bx: isHome ? x : 440 - x, by: isHome ? y : 270 - y,
      tx: isHome ? x : 440 - x, ty: isHome ? y : 270 - y,
      num: i + 1, name: (sq[i]?.name || `#${i+1}`).split(' ').pop(),
      fullName: sq[i]?.name || `Oyuncu #${i+1}`
    }));
  };

  m2dState = {
    h: homeTeam, a: awayTeam, homeCol, awayCol, sH: 0, sA: 0, highlights, onFinish,
    hPl: mkTeam(homeTeam, true), aPl: mkTeam(awayTeam, false),
    ball: { x: 220, y: 135, vx: 0, vy: 0, trail: [] },
    activeClip: null, holder: null, goalLog: [], banner: "⏱️ Dakikalar akıyor... Önemli pozisyon bekleniyor",
    possH: 50, shotsH: gHome + 2, shotsA: gAway + 2, onTargetH: gHome + 1, onTargetA: gAway + 1,
    cornersH: 2 + Math.floor(Math.random()*5), cornersA: 2 + Math.floor(Math.random()*5),
    netShake: 0, finished: false
  };

  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeCol};font-size:13.5px;font-weight:800">● ${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #334155">0 - 0</span>
    <span style="color:${awayCol};font-size:13.5px;font-weight:800">${awayTeam.name} ●</span>
  </div>`;
  $('mEventsLog').style.height = '110px';
  $('mEventsLog').innerHTML = `<div class="log">🎙️ FM Önemli Pozisyonlar Modu: Kritik ataklar canlı yayınlanacak!</div>`;
  $('mClock').innerText = "0'";

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    if (m2dState.activeClip) {
      updateActiveClip();
      renderFM2D();
    } else {
      const tickMs = m2dSpeed === 3 ? 35 : 95;
      if (now - m2dLastTick >= tickMs && m2dMin < 90) {
        stepHighlightEngine(false);
        m2dLastTick = now;
      }
      renderFM2D();
    }
    if (!m2dState.finished) m2dAnim = requestAnimationFrame(loop);
  };
  m2dAnim = requestAnimationFrame(loop);
}
window.closeMatchReport = () => {
  if (!m2dState) return;
  const cb = m2dState.onFinish;
  m2dState = null;
  $('matchModal').classList.add('hid');
  if (cb) cb();
};

function showPostMatchReport() {
  const st = m2dState;
  st.finished = true;
  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const winSide = st.sH > st.sA ? 'H' : (st.sA > st.sH ? 'A' : (Math.random()<0.5?'H':'A'));
  const mvpGoal = st.goalLog.find(g => g.side === winSide);
  const mvpName = mvpGoal ? mvpGoal.name : (winSide === 'H' ? st.hPl[6].fullName : st.aPl[6].fullName);
  const mvpTeam = winSide === 'H' ? st.h.name : st.a.name;
  const mvpRating = (8.2 + Math.random() * 1.3).toFixed(1);
  const pH = Math.round(st.possH), pA = 100 - pH;

  const statRow = (label, v1, v2) => {
    const tot = (v1 + v2) || 1, w1 = Math.round((v1 / tot) * 100);
    return `<div style="margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px"><b>${v1}</b><span style="color:#94a3b8">${label}</span><b>${v2}</b></div>
      <div style="display:flex;height:6px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${w1}%;background:${st.homeCol}"></div><div style="width:${100-w1}%;background:${st.awayCol}"></div></div>
    </div>`;
  };

  $('mEventsLog').style.height = 'auto';
  $('mEventsLog').innerHTML = `
    <div style="background:rgba(16,185,129,.12);border:1px solid #10b981;border-radius:10px;padding:9px;margin-bottom:10px;text-align:center">
      <div style="font-size:10px;color:#34d399;font-weight:800">⭐ MAÇIN ADAMI (MVP)</div>
      <div style="font-size:14px;font-weight:900;margin-top:2px">${mvpName} <span class="bdg bg-g">${mvpRating}</span></div>
      <div style="font-size:10.5px;color:#cbd5e1">${mvpTeam}</div>
    </div>
    <div style="font-size:11px;margin-bottom:10px;line-height:1.5">
      ${st.goalLog.length ? st.goalLog.map(g => `⚽ <b>${g.min}'</b> ${g.name} (${g.team})`).join('<br>') : '<span style="color:#94a3b8">Maçta gol sesi çıkmadı.</span>'}
    </div>
    ${statRow('Topla Oynama (%)', pH, pA)}
    ${statRow('Toplam Şut', st.shotsH, st.shotsA)}
    ${statRow('İsabetli Şut', st.onTargetH, st.onTargetA)}
    ${statRow('Korner', st.cornersH, st.cornersA)}
    <button class="btn" style="margin-top:8px" onclick="closeMatchReport()">✅ Raporu Kapat & Devam Et</button>`;
}

function stepHighlightEngine(isSkip) {
  if (!m2dState || m2dState.finished) return;
  m2dMin++;
  $('mClock').innerText = m2dMin + "'";
  const st = m2dState;

  if (st.highlights.length && st.highlights[0].min <= m2dMin) {
    const hl = st.highlights.shift();
    if (isSkip) {
      applyHighlightOutcome(hl, true);
    } else {
      launchAttackClip(hl);
      return;
    }
  }
  if (m2dMin >= 90) showPostMatchReport();
}

function launchAttackClip(hl) {
  const st = m2dState, isH = hl.side === 'H';
  const atk = isH ? st.hPl : st.aPl, def = isH ? st.aPl : st.hPl;
  const dir = isH ? 1 : -1;
  const startX = 220 - dir * 30, goalX = isH ? 426 : 14;

  // Orta saha başlatır, kanada veya araya oynar, forvet bitirir
  const mid = atk[6], winger = atk[hl.style === 'WING' ? 8 : 10], striker = atk[9];
  mid.x = startX; mid.y = 135;
  winger.x = startX + dir * 45; winger.y = hl.style === 'WING' ? 42 : 115;
  striker.x = startX + dir * 75; striker.y = 148;
  striker.name = hl.scorer.split(' ').pop();

  // Savunmacıları pozisyona çek
  def[1].x = goalX - dir * 55; def[1].y = 85;
  def[2].x = goalX - dir * 45; def[2].y = 135;
  def[3].x = goalX - dir * 55; def[3].y = 185;
  def[0].x = isH ? 416 : 24; def[0].y = 135;

  st.ball.x = mid.x; st.ball.y = mid.y; st.ball.trail = [];
  st.holder = mid;
  st.banner = `⚡ ${m2dMin}' TEHLİKELİ ATAK! (${isH ? st.h.name : st.a.name})`;
  st.activeClip = { hl, phase: 0, timer: 0, mid, winger, striker, gk: def[0], goalX, dir };
}

function applyHighlightOutcome(hl, isSkip) {
  const st = m2dState;
  const tName = hl.side === 'H' ? st.h.name : st.a.name;
  if (hl.outcome === 'GOAL') {
    if (hl.side === 'H') st.sH++; else st.sA++;
    st.goalLog.push({ min: hl.min, name: hl.scorer, side: hl.side, team: tName });
    st.netShake = 20;
    $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <span style="color:${st.homeCol};font-size:13.5px;font-weight:800">● ${st.h.name}</span>
      <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #34d399">${st.sH} - ${st.sA}</span>
      <span style="color:${st.awayCol};font-size:13.5px;font-weight:800">${st.a.name} ●</span>
    </div>`;
    if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">⚽ <b>${hl.min}' GOOOL! ${tName}</b> — ${hl.scorer} ağları havalandırdı!</div>` + $('mEventsLog').innerHTML;
  } else if (!isSkip) {
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🧤 <b>${hl.min}' İnanılmaz Kurtarış!</b> ${tName} şutunu kaleci uçarak çıkardı!</div>` + $('mEventsLog').innerHTML;
  }
}
function updateActiveClip() {
  const st = m2dState, cl = st.activeClip;
  if (!cl) return;
  cl.timer++;
  const { mid, winger, striker, gk, goalX, dir, hl } = cl;

  if (cl.phase === 0) {
    // 1. Aşama: Orta saha topu sürer ve kanada/araya koşu yoluna pas atar
    mid.x += dir * 1.4;
    winger.x += dir * 2.3;
    striker.x += dir * 1.9;
    st.ball.x = mid.x; st.ball.y = mid.y;
    if (cl.timer >= 24) {
      cl.phase = 1; cl.timer = 0; st.holder = winger;
    }
  } else if (cl.phase === 1) {
    // 2. Aşama: Top koşu yolundaki kanat/ara oyuncusuna gider, çizgiye iner
    winger.x += dir * 2.2;
    striker.x += dir * 1.8;
    striker.y += (135 - striker.y) * 0.08;
    st.ball.x += (winger.x - st.ball.x) * 0.25;
    st.ball.y += (winger.y - st.ball.y) * 0.25;
    if (cl.timer >= 28) {
      cl.phase = 2; cl.timer = 0; st.holder = striker;
    }
  } else if (cl.phase === 2) {
    // 3. Aşama: Ceza sahasına orta / ara pası ve forvetin gelişine şutu
    striker.x += dir * 1.2;
    st.ball.x += (striker.x - st.ball.x) * 0.3;
    st.ball.y += (striker.y - st.ball.y) * 0.3;
    if (cl.timer >= 18) {
      cl.phase = 3; cl.timer = 0;
      cl.shotTargetY = hl.outcome === 'GOAL' ? (122 + Math.random()*26) : 135;
      applyHighlightOutcome(hl, false);
    }
  } else if (cl.phase === 3) {
    // 4. Aşama: Şut anı ve kalecinin uçuşu
    const tx = hl.outcome === 'GOAL' ? (goalX + dir * 6) : (gk.x - dir * 4);
    st.ball.x += (tx - st.ball.x) * 0.28;
    st.ball.y += (cl.shotTargetY - st.ball.y) * 0.28;
    gk.y += ((hl.outcome === 'GOAL' ? (270 - cl.shotTargetY) : cl.shotTargetY) - gk.y) * 0.16;
    if (cl.timer >= 32) {
      st.activeClip = null;
      st.banner = "⏱️ Dakikalar akıyor... Önemli pozisyon bekleniyor";
      st.hPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.aPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.ball.x = 220; st.ball.y = 135; st.ball.trail = [];
      if (m2dMin >= 90) showPostMatchReport();
    }
  }
  st.ball.trail.push({ x: st.ball.x, y: st.ball.y });
  if (st.ball.trail.length > 8) st.ball.trail.shift();
}

function renderFM2D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState) return;
  const ctx = cv.getContext('2d'), st = m2dState;

  ctx.clearRect(0, 0, 440, 270);
  // Çim biçme desenleri
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#166534' : '#15803d';
    ctx.fillRect(i * (440/12), 0, (440/12) + 1, 270);
  }
  // Saha çizgileri
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.strokeRect(14, 12, 412, 246);
  ctx.beginPath(); ctx.moveTo(220, 12); ctx.lineTo(220, 258); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(14, 72, 54, 126); ctx.strokeRect(372, 72, 54, 126);
  ctx.strokeRect(14, 102, 20, 66); ctx.strokeRect(406, 102, 20, 66);

  // Kaleler
  const shake = st.netShake > 0 ? Math.sin(st.netShake * 1.5) * 3 : 0;
  if (st.netShake > 0) st.netShake--;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(4 + shake, 112, 10, 46); ctx.fillRect(426 + shake, 112, 10, 46);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(4 + shake, 112, 10, 46); ctx.strokeRect(426 + shake, 112, 10, 46);

  // Oyuncular (FM 2D Klasik Taşlar)
  const drawPlayers = (list, col) => {
    list.forEach((p, i) => {
      if (!st.activeClip && i > 0) {
        p.x = p.bx + Math.sin((m2dMin + i) * 0.3) * 6;
        p.y = p.by + Math.cos((m2dMin + i) * 0.3) * 5;
      }
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 7.5, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();

      ctx.beginPath(); ctx.arc(p.x, p.y, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#f59e0b' : col; ctx.fill();
      ctx.strokeStyle = st.holder === p ? '#fef08a' : '#0f172a';
      ctx.lineWidth = st.holder === p ? 2.5 : 1.5; ctx.stroke();

      ctx.fillStyle = col === '#f8fafc' ? '#0f172a' : '#ffffff';
      ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.num, p.x, p.y + 3);

      if (st.activeClip && (st.holder === p || i === 9)) {
        ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.fillRect(p.x - 24, p.y - 20, 48, 10);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 7.5px sans-serif';
        ctx.fillText(p.name, p.x, p.y - 12.5);
      }
    });
  };

  drawPlayers(st.hPl, st.homeCol);
  drawPlayers(st.aPl, st.awayCol);

  // Top İzi & Top
  st.ball.trail.forEach((pt, idx) => {
    ctx.beginPath(); ctx.arc(pt.x, pt.y, (idx + 1) * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${(idx + 1) * 0.06})`; ctx.fill();
  });
  ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke();

  // Alt Spiker Durum Çubuğu
  ctx.fillStyle = 'rgba(7,13,25,0.86)'; ctx.fillRect(14, 240, 412, 18);
  ctx.fillStyle = st.activeClip ? '#fbbf24' : '#cbd5e1';
  ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(st.banner, 220, 252);
}
