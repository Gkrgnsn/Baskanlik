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

  const events = [];
  const addEv = (cnt, side, list, type) => {
    for (let i = 0; i < cnt; i++) {
      events.push({ min: 4 + Math.floor(Math.random() * 84), type, side, name: list[i] || 'Golcü' });
    }
  };
  addEv(gHome, 'H', homeScorers, 'GOAL');
  addEv(gAway, 'A', awayScorers, 'GOAL');
  for (let i = 0; i < 3; i++) events.push({ min: 10 + Math.floor(Math.random()*75), type: 'SHOT', side: Math.random()<0.5?'H':'A', name: 'Kaleci Kurtardı!' });
  if (Math.random() < 0.45) events.push({ min: 18 + Math.floor(Math.random()*65), type: 'CARD', side: Math.random()<0.5?'H':'A', name: 'Sarı Kart' });
  events.sort((a, b) => a.min - b.min);

  const mkSquadDots = (team, isHome) => {
    const form = [[26,135],[90,42],[90,102],[90,168],[90,228],[168,55],[168,135],[168,215],[248,48],[268,135],[248,222]];
    const names = (team.squad || []).filter(p => p.tier === 'A').slice(0, 11).map(p => p.name.split(' ')[1] || p.name);
    return form.map(([x, y], i) => ({
      x: isHome ? x : 440 - x, y: isHome ? y : 270 - y,
      bx: isHome ? x : 440 - x, by: isHome ? y : 270 - y,
      vx: 0, vy: 0, num: i + 1, name: names[i] || `#${i+1}`
    }));
  };

  m2dState = {
    h: homeTeam, a: awayTeam, sH: 0, sA: 0, events, onFinish,
    hDots: mkSquadDots(homeTeam, true), aDots: mkSquadDots(awayTeam, false),
    ball: { x: 220, y: 135, tx: 220, ty: 135, trail: [] },
    possSide: 'H', holder: null, netShake: 0, possH: 50, shotsH: 0, shotsA: 0
  };
  m2dState.holder = m2dState.hDots[6];

  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeTeam.color};font-size:14px">${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 12px;border-radius:8px">0 - 0</span>
    <span style="color:${awayTeam.color};font-size:14px">${awayTeam.name}</span>
  </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">Topla Oynama: %50 - %50 • Şut: 0 - 0</div>`;
  $('mEventsLog').innerHTML = `<div class="log">🎙️ Hakem düdüğünü çaldı, 2D canlı maç yayını başladı!</div>`;
  $('mClock').innerText = "0'";

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    const stepMs = m2dSpeed === 3 ? 65 : 190;
    if (now - m2dLastTick >= stepMs && m2dMin < 90) {
      advanceMinute(false);
      m2dLastTick = now;
    }
    renderFrame2D();
    m2dAnim = requestAnimationFrame(loop);
  };
  m2dAnim = requestAnimationFrame(loop);
}
function advanceMinute(isSkip) {
  if (!m2dState) return;
  m2dMin++;
  $('mClock').innerText = m2dMin + "'";
  const st = m2dState;

  if (st.possSide === 'H') st.possH = Math.min(68, +(st.possH + 0.15).toFixed(1));
  else st.possH = Math.max(32, +(st.possH - 0.15).toFixed(1));

  while (st.events.length && st.events[0].min <= m2dMin) {
    const ev = st.events.shift();
    if (ev.type === 'GOAL') {
      st.possSide = ev.side;
      const teamDots = ev.side === 'H' ? st.hDots : st.aDots;
      st.holder = teamDots[9];
      st.ball.x = st.holder.x; st.ball.y = st.holder.y;
      st.ball.tx = ev.side === 'H' ? 434 : 6;
      st.ball.ty = 126 + Math.random() * 18;
      st.netShake = 18;
      if (ev.side === 'H') { st.sH++; st.shotsH++; } else { st.sA++; st.shotsA++; }
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <span style="color:${st.h.color};font-size:14px">${st.h.name}</span>
        <span style="font-size:20px;background:#070d19;padding:3px 12px;border-radius:8px">${st.sH} - ${st.sA}</span>
        <span style="color:${st.a.color};font-size:14px">${st.a.name}</span>
      </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">Topla Oynama: %${Math.round(st.possH)} - %${100-Math.round(st.possH)} • Şut: ${st.shotsH} - ${st.shotsA}</div>`;
      $('mScoreBoard').classList.remove('goal-flash'); void $('mScoreBoard').offsetWidth; $('mScoreBoard').classList.add('goal-flash');
      $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">⚽ <b>${m2dMin}' GOOOL! ${tName}</b> — ${ev.name} topu ağlara gönderdi!</div>` + $('mEventsLog').innerHTML;
    } else if (ev.type === 'SHOT') {
      if (ev.side === 'H') st.shotsH++; else st.shotsA++;
      st.ball.tx = ev.side === 'H' ? 426 : 14; st.ball.ty = 135;
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🧤 <b>${m2dMin}' Tehlike!</b> ${tName} şutunu kaleci son anda çıkardı!</div>` + $('mEventsLog').innerHTML;
    } else if (ev.type === 'CARD') {
      const tName = ev.side === 'H' ? st.h.name : st.a.name;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Kart:</b> ${tName} oyuncusu sarı kart gördü.</div>` + $('mEventsLog').innerHTML;
    }
  }

  if (m2dMin % 2 === 0 && st.netShake <= 0) {
    if (Math.random() < 0.24) st.possSide = st.possSide === 'H' ? 'A' : 'H';
    const pool = st.possSide === 'H' ? st.hDots : st.aDots;
    const nextIdx = 1 + Math.floor(Math.random() * 10);
    st.holder = pool[nextIdx];
    st.ball.tx = st.holder.x + (Math.random()*14 - 7);
    st.ball.ty = st.holder.y + (Math.random()*14 - 7);
    if ($('mSubStat')) $('mSubStat').innerText = `Topla Oynama: %${Math.round(st.possH)} - %${100-Math.round(st.possH)} • Şut: ${st.shotsH} - ${st.shotsA}`;
  }

  if (m2dMin >= 90) {
    if (m2dAnim) cancelAnimationFrame(m2dAnim);
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🏁 <b>90' Maç Sona Erdi!</b></div>` + $('mEventsLog').innerHTML;
    setTimeout(() => {
      $('matchModal').classList.add('hid');
      const cb = st.onFinish; m2dState = null;
      if (cb) cb();
    }, isSkip ? 250 : 1300);
  }
}

function renderFrame2D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState) return;
  const ctx = cv.getContext('2d'), st = m2dState, b = st.ball;

  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > 7) b.trail.shift();
  b.x += (b.tx - b.x) * 0.16;
  b.y += (b.ty - b.y) * 0.16;

  ctx.clearRect(0, 0, 440, 270);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(i * (440/12), 0, (440/12)+1, 270);
  }
  // Saha çizgileri
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.strokeRect(12, 10, 416, 250);
  ctx.beginPath(); ctx.moveTo(220, 10); ctx.lineTo(220, 260); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(12, 72, 54, 126); ctx.strokeRect(374, 72, 54, 126);

  // 3D Kale Fileleri
  const shake = st.netShake > 0 ? Math.sin(st.netShake * 1.5) * 3 : 0;
  if (st.netShake > 0) st.netShake--;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(2 + shake, 112, 10, 46);
  ctx.fillRect(428 + shake, 112, 10, 46);
  ctx.strokeStyle = '#ffffff'; ctx.strokeRect(2 + shake, 112, 10, 46); ctx.strokeRect(428 + shake, 112, 10, 46);

  const updateTeam = (dots, color, isHome) => {
    dots.forEach((d, idx) => {
      if (idx > 0) {
        const shiftX = (b.x - 220) * (isHome ? 0.36 : 0.32);
        const shiftY = (b.y - 135) * 0.25;
        const targetX = Math.max(22, Math.min(418, d.bx + shiftX));
        const targetY = Math.max(20, Math.min(250, d.by + shiftY));
        d.x += (targetX - d.x) * 0.05;
        d.y += (targetY - d.y) * 0.05;
      }
      // Zemin gölgesi
      ctx.beginPath(); ctx.ellipse(d.x, d.y + 7, 7, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      // Oyuncu piyonu
      ctx.beginPath(); ctx.arc(d.x, d.y, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? '#f59e0b' : color; ctx.fill();
      ctx.strokeStyle = st.holder === d ? '#fef08a' : '#ffffff';
      ctx.lineWidth = st.holder === d ? 2.5 : 1.5; ctx.stroke();
      // Numara
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(d.num, d.x, d.y + 3);
      // Topa sahip oyuncunun ismi
      if (st.holder === d) {
        ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(d.x - 24, d.y - 20, 48, 10);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 7.5px sans-serif';
        ctx.fillText(d.name, d.x, d.y - 12.5);
      }
    });
  };

  updateTeam(st.hDots, st.h.color || '#38bdf8', true);
  updateTeam(st.aDots, st.a.color || '#ef4444', false);

  // Top hareket izi
  b.trail.forEach((pt, i) => {
    ctx.beginPath(); ctx.arc(pt.x, pt.y, (i + 1) * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${(i + 1) * 0.06})`; ctx.fill();
  });
  // Futbol topu
  ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2; ctx.stroke();
}
