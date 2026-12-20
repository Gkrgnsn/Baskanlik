let m2dAnim = null, m2dMin = 0, m2dSpeed = 1, m2dState = null, m2dLastTick = 0;

window.setMatchSpeed = spd => { m2dSpeed = spd; };

window.skipMatch2D = () => {
  if (!m2dState) return;
  while (m2dMin < 90) advanceMinute(true);
};

function startMatch2D(homeTeam, awayTeam, gHome, gAway, homeScorers, awayScorers, onFinish) {
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dSpeed = 1; m2dLastTick = performance.now();

  const homeCol = homeTeam.color || '#38bdf8';
  const awayCol = (!awayTeam.color || awayTeam.color === homeCol) ? '#f8fafc' : awayTeam.color;
  const awayShort = awayCol === '#f8fafc' ? '#0f172a' : '#f8fafc';

  const events = [];
  const addEv = (cnt, side, list, type) => {
    for (let i = 0; i < cnt; i++) {
      events.push({ min: 4 + Math.floor(Math.random() * 84), type, side, name: list[i] || 'Golcü' });
    }
  };
  addEv(gHome, 'H', homeScorers, 'GOAL');
  addEv(gAway, 'A', awayScorers, 'GOAL');
  for (let i = 0; i < 4; i++) events.push({ min: 8 + Math.floor(Math.random()*78), type: 'SHOT', side: Math.random()<0.5?'H':'A', name: 'Kaleci Kurtardı' });
  if (Math.random() < 0.5) events.push({ min: 15 + Math.floor(Math.random()*68), type: 'CARD', side: Math.random()<0.5?'H':'A', name: 'Sarı Kart' });
  events.sort((a, b) => a.min - b.min);

  const mkPlayers = (team, isHome) => {
    const form = [[26,135],[92,42],[92,102],[92,168],[92,228],[172,52],[172,135],[172,218],[262,45],[282,135],[262,225]];
    const sq = (team.squad || []).filter(p => p.tier === 'A').slice(0, 11);
    return form.map(([x, y], i) => ({
      x: isHome ? x : 440 - x, y: isHome ? y : 270 - y,
      bx: isHome ? x : 440 - x, by: isHome ? y : 270 - y,
      num: i + 1, name: (sq[i]?.name || `#${i+1}`).split(' ').pop(),
      fullName: sq[i]?.name || `Oyuncu #${i+1}`, phase: Math.random() * 6
    }));
  };

  m2dState = {
    h: homeTeam, a: awayTeam, homeCol, awayCol, awayShort, sH: 0, sA: 0, events, onFinish,
    hPl: mkPlayers(homeTeam, true), aPl: mkPlayers(awayTeam, false),
    ball: { x: 220, y: 135, z: 0, tx: 220, ty: 135, tz: 0 },
    passFrom: null, poss: 'H', holder: null, netShake: 0, slowMo: 0, confetti: [],
    possH: 50, shotsH: gHome + 2, shotsA: gAway + 2, onTargetH: gHome + 1, onTargetA: gAway + 1,
    cornersH: 2 + Math.floor(Math.random()*5), cornersA: 2 + Math.floor(Math.random()*5),
    goalLog: [], banner: "", finished: false
  };
  m2dState.holder = m2dState.hPl[6];

  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeCol};font-size:13.5px;font-weight:800">● ${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #334155">0 - 0</span>
    <span style="color:${awayCol};font-size:13.5px;font-weight:800">${awayTeam.name} ●</span>
  </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">Topla Oynama: %50 - %50 • Şut: 0 - 0</div>`;
  $('mEventsLog').innerHTML = `<div class="log">🎙️ Hakem ilk düdüğü çaldı ve dev maç başladı!</div>`;
  $('mClock').innerText = "0'";

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    const baseMs = m2dState.slowMo > 0 ? 320 : (m2dSpeed === 3 ? 55 : 175);
    if (now - m2dLastTick >= baseMs && m2dMin < 90) {
      advanceMinute(false);
      m2dLastTick = now;
    }
    if (!m2dState.finished) renderStadium25D();
    m2dAnim = requestAnimationFrame(loop);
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
  const mvpRating = (8.1 + Math.random() * 1.4).toFixed(1);
  const pH = Math.round(st.possH), pA = 100 - pH;

  const statRow = (label, v1, v2) => {
    const tot = (v1 + v2) || 1;
    const w1 = Math.round((v1 / tot) * 100);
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

function advanceMinute(isSkip) {
  if (!m2dState || m2dState.finished) return;
  m2dMin++;
  $('mClock').innerText = m2dMin + "'";
  const st = m2dState;
  if (st.slowMo > 0) st.slowMo--;
  if (st.poss === 'H') st.possH = Math.min(68, +(st.possH + 0.15).toFixed(1));
  else st.possH = Math.max(32, +(st.possH - 0.15).toFixed(1));

  while (st.events.length && st.events[0].min <= m2dMin) {
    const ev = st.events.shift();
    if (ev.type === 'GOAL') {
      st.poss = ev.side;
      const teamPl = ev.side === 'H' ? st.hPl : st.aPl;
      st.holder = teamPl[9];
      st.passFrom = { x: st.holder.x, y: st.holder.y };
      st.ball.x = st.holder.x; st.ball.y = st.holder.y; st.ball.z = 2;
      st.ball.tx = ev.side === 'H' ? 426 : 14;
      st.ball.ty = 122 + Math.random() * 26;
      st.ball.tz = 14;
      st.netShake = 22; st.slowMo = 4;
      if (ev.side === 'H') st.sH++; else st.sA++;
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      st.goalLog.push({ min: m2dMin, name: ev.name, side: ev.side, team: tName });
      st.banner = `⚽ GOOOL! ${ev.name} (${m2dMin}')`;
      for (let c = 0; c < 35; c++) st.confetti.push({ x: 220, y: 110, vx: (Math.random()-0.5)*9, vy: -2 - Math.random()*5, col: ev.side==='H'?st.homeCol:st.awayCol, life: 45 });
      $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <span style="color:${st.homeCol};font-size:13.5px;font-weight:800">● ${st.h.name}</span>
        <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #34d399">${st.sH} - ${st.sA}</span>
        <span style="color:${st.awayCol};font-size:13.5px;font-weight:800">${st.a.name} ●</span>
      </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">Topla Oynama: %${Math.round(st.possH)} - %${100-Math.round(st.possH)}</div>`;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">⚽ <b>${m2dMin}' GOOOL! ${tName}</b> — ${ev.name} ağları sarstı!</div>` + $('mEventsLog').innerHTML;
    } else if (ev.type === 'SHOT' && !isSkip) {
      st.ball.tx = ev.side === 'H' ? 418 : 22; st.ball.ty = 135; st.ball.tz = 18;
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🧤 <b>${m2dMin}' Kurtarış!</b> ${tName} şutunu kaleci son anda çıkardı!</div>` + $('mEventsLog').innerHTML;
    } else if (ev.type === 'CARD' && !isSkip) {
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Sarı Kart:</b> ${tName} oyuncusu kart gördü.</div>` + $('mEventsLog').innerHTML;
    }
  }

  if (m2dMin % 2 === 0 && st.netShake <= 0) {
    st.banner = "";
    st.passFrom = { x: st.ball.x, y: st.ball.y };
    if (Math.random() < 0.22) st.poss = st.poss === 'H' ? 'A' : 'H';
    const pool = st.poss === 'H' ? st.hPl : st.aPl;
    const isCross = Math.random() < 0.28;
    const nextIdx = isCross ? (8 + Math.floor(Math.random()*3)) : (1 + Math.floor(Math.random()*9));
    st.holder = pool[nextIdx];
    st.ball.tx = st.holder.x + (Math.random()*10 - 5);
    st.ball.ty = st.holder.y + (Math.random()*10 - 5);
    st.ball.tz = isCross ? 22 : 3;
    if (!isSkip && $('mSubStat')) $('mSubStat').innerText = `Topla Oynama: %${Math.round(st.possH)} - %${100-Math.round(st.possH)}`;
  }

  if (m2dMin >= 90) showPostMatchReport();
}
function proj25(x, y) {
  const nx = x / 440, ny = y / 270;
  const topW = 340, botW = 424, topY = 34, botY = 256;
  const curY = topY + ny * (botY - topY);
  const curW = topW + ny * (botW - topW);
  const curX = (440 - curW) / 2 + nx * curW;
  const scale = 0.78 + ny * 0.34;
  return { sx: curX, sy: curY, sc: scale };
}

function renderStadium25D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState) return;
  const ctx = cv.getContext('2d'), st = m2dState, b = st.ball;

  const spd = st.slowMo > 0 ? 0.08 : 0.18;
  b.x += (b.tx - b.x) * spd;
  b.y += (b.ty - b.y) * spd;
  b.z += (b.tz - b.z) * 0.14;
  if (Math.abs(b.tx - b.x) < 12) b.tz = 0;

  ctx.clearRect(0, 0, 440, 270);
  const sky = ctx.createLinearGradient(0, 0, 0, 45);
  sky.addColorStop(0, '#091326'); sky.addColorStop(1, '#1e293b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 440, 45);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 44; i++) ctx.fillRect(i * 10 + 2, 16 + (i%3)*4, 6, 12);

  ctx.beginPath();
  ctx.moveTo(50, 34); ctx.lineTo(390, 34); ctx.lineTo(432, 256); ctx.lineTo(8, 256);
  ctx.closePath(); ctx.fillStyle = '#15803d'; ctx.fill();

  for (let i = 0; i < 10; i++) {
    const p1 = proj25(i * 44, 0), p2 = proj25((i + 1) * 44, 0);
    const p3 = proj25((i + 1) * 44, 270), p4 = proj25(i * 44, 270);
    ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy);
    ctx.lineTo(p3.sx, p3.sy); ctx.lineTo(p4.sx, p4.sy); ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(22,101,52,0.55)' : 'rgba(21,128,61,0.35)'; ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.6;
  const c1 = proj25(12,10), c2 = proj25(428,10), c3 = proj25(428,260), c4 = proj25(12,260);
  ctx.beginPath(); ctx.moveTo(c1.sx,c1.sy); ctx.lineTo(c2.sx,c2.sy); ctx.lineTo(c3.sx,c3.sy); ctx.lineTo(c4.sx,c4.sy); ctx.closePath(); ctx.stroke();
  const m1 = proj25(220,10), m2 = proj25(220,260);
  ctx.beginPath(); ctx.moveTo(m1.sx,m1.sy); ctx.lineTo(m2.sx,m2.sy); ctx.stroke();
  const mc = proj25(220,135);
  ctx.beginPath(); ctx.ellipse(mc.sx, mc.sy, 32, 18, 0, 0, Math.PI*2); ctx.stroke();

  // Pas yönü çizgisi
  if (st.passFrom) {
    const pf = proj25(st.passFrom.x, st.passFrom.y), pt = proj25(b.tx, b.ty);
    ctx.strokeStyle = 'rgba(254,240,138,0.35)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pf.sx, pf.sy); ctx.lineTo(pt.sx, pt.sy); ctx.stroke();
    ctx.setLineDash([]);
  }

  const shake = st.netShake > 0 ? Math.sin(st.netShake * 1.6) * 3 : 0;
  if (st.netShake > 0) st.netShake--;
  const drawGoal3D = (gx) => {
    const gt = proj25(gx, 108), gb = proj25(gx, 162);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(gt.sx - 6 + shake, gt.sy - 16, 12, gb.sy - gt.sy + 16);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.strokeRect(gt.sx - 6 + shake, gt.sy - 16, 12, gb.sy - gt.sy + 16);
  };
  drawGoal3D(12); drawGoal3D(428);

  const allActors = [
    ...st.hPl.map((p, i) => ({ p, col: st.homeCol, shortCol: '#0f172a', isHome: true, isGk: i===0 })),
    ...st.aPl.map((p, i) => ({ p, col: st.awayCol, shortCol: st.awayShort, isHome: false, isGk: i===0 }))
  ];

  allActors.forEach(({ p, isHome, isGk }) => {
    if (!isGk) {
      const shiftX = (b.x - 220) * (isHome ? 0.38 : 0.34);
      const shiftY = (b.y - 135) * 0.26;
      const tx = Math.max(24, Math.min(416, p.bx + shiftX));
      const ty = Math.max(22, Math.min(248, p.by + shiftY));
      p.x += (tx - p.x) * 0.055; p.y += (ty - p.y) * 0.055;
      p.phase += 0.25;
    }
  });
  allActors.sort((a, b2) => a.p.y - b2.p.y);

  allActors.forEach(({ p, col, shortCol, isGk }) => {
    const { sx, sy, sc } = proj25(p.x, p.y);
    const legSwing = Math.sin(p.phase) * 3 * sc;
    ctx.beginPath(); ctx.ellipse(sx, sy, 7*sc, 3*sc, 0, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
    ctx.strokeStyle = shortCol; ctx.lineWidth = 2.2 * sc;
    ctx.beginPath(); ctx.moveTo(sx - 2*sc, sy - 5*sc); ctx.lineTo(sx - 2*sc + legSwing, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 2*sc, sy - 5*sc); ctx.lineTo(sx + 2*sc - legSwing, sy); ctx.stroke();
    ctx.fillStyle = isGk ? '#f59e0b' : col;
    ctx.beginPath(); ctx.roundRect(sx - 5.5*sc, sy - 14*sc, 11*sc, 9.5*sc, 3*sc); ctx.fill();
    ctx.strokeStyle = st.holder === p ? '#fef08a' : '#0f172a'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy - 17*sc, 3.6*sc, 0, Math.PI*2);
    ctx.fillStyle = '#fde68a'; ctx.fill();
    if (st.holder === p) {
      ctx.fillStyle = 'rgba(15,23,42,0.9)'; ctx.fillRect(sx - 24, sy - 31*sc, 48, 10);
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.name, sx, sy - 23.5*sc);
    }
  });

  const bp = proj25(b.x, b.y);
  ctx.beginPath(); ctx.ellipse(bp.sx, bp.sy, 4.5*bp.sc, 2*bp.sc, 0, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  const ballR = (4.2 + b.z * 0.12) * bp.sc;
  ctx.beginPath(); ctx.arc(bp.sx, bp.sy - b.z * bp.sc, ballR, 0, Math.PI*2);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();

  st.confetti.forEach(cf => {
    cf.x += cf.vx; cf.y += cf.vy; cf.vy += 0.25; cf.life--;
    ctx.fillStyle = cf.col; ctx.fillRect(cf.x, cf.y, 4, 4);
  });
  st.confetti = st.confetti.filter(cf => cf.life > 0);
  if (st.banner) {
    ctx.fillStyle = 'rgba(16,185,129,0.94)'; ctx.fillRect(70, 232, 300, 24);
    ctx.fillStyle = '#070d19'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(st.banner, 220, 248);
  }
}
