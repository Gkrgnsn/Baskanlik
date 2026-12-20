let m2dTimer = null, m2dMin = 0, m2dSpeed = 1, m2dState = null;

window.setMatchSpeed = spd => { m2dSpeed = spd; };

window.skipMatch2D = () => {
  if (!m2dState) return;
  while (m2dMin < 90) stepMatch2D(true);
};

function startMatch2D(homeTeam, awayTeam, gHome, gAway, homeScorers, awayScorers, onFinish) {
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dSpeed = 1;

  const events = [];
  const spreadMins = (count, side, scorers) => {
    for (let i = 0; i < count; i++) {
      const min = 4 + Math.floor(Math.random() * 84);
      const name = scorers[i] || (side === 'H' ? 'Forvet' : 'Golcü');
      events.push({ min, type: 'GOAL', side, name });
    }
  };
  spreadMins(gHome, 'H', homeScorers);
  spreadMins(gAway, 'A', awayScorers);
  if (Math.random() < 0.4) events.push({ min: 20 + Math.floor(Math.random()*60), type: 'CARD', side: Math.random()<0.5?'H':'A', name: 'Sert Müdahale (Sarı Kart)' });
  events.sort((a, b) => a.min - b.min);

  const mkDots = (isHome) => {
    const base = [[25,135],[95,50],[95,105],[95,165],[95,220],[170,60],[170,135],[170,210],[250,55],[265,135],[250,215]];
    return base.map(([x, y], i) => ({
      x: isHome ? x : 440 - x,
      y: isHome ? y : 270 - y,
      bx: isHome ? x : 440 - x,
      by: isHome ? y : 270 - y,
      num: i + 1
    }));
  };

  m2dState = {
    h: homeTeam, a: awayTeam, sH: 0, sA: 0, events, onFinish,
    hDots: mkDots(true), aDots: mkDots(false),
    ball: { x: 220, y: 135, tx: 220, ty: 135 },
    goalFlash: 0
  };

  $('mScoreBoard').innerHTML = `<span style="color:${homeTeam.color}">${homeTeam.name}</span> 0 - 0 <span style="color:${awayTeam.color}">${awayTeam.name}</span>`;
  $('mEventsLog').innerHTML = `<div class="log">🎙️ Hakem ilk düdüğü çaldı ve dev mücadele başladı!</div>`;
  $('mClock').innerText = "0'";

  if (m2dTimer) clearInterval(m2dTimer);
  m2dTimer = setInterval(() => {
    for (let s = 0; s < m2dSpeed; s++) {
      if (m2dMin < 90) stepMatch2D(false);
    }
  }, 190);
}
function stepMatch2D(isSkip) {
  if (!m2dState) return;
  m2dMin++;
  $('mClock').innerText = m2dMin + "'";

  while (m2dState.events.length && m2dState.events[0].min <= m2dMin) {
    const ev = m2dState.events.shift();
    if (ev.type === 'GOAL') {
      if (ev.side === 'H') { m2dState.sH++; m2dState.ball.tx = 432; m2dState.ball.ty = 135; }
      else { m2dState.sA++; m2dState.ball.tx = 8; m2dState.ball.ty = 135; }
      m2dState.goalFlash = 6;
      const tName = ev.side === 'H' ? m2dState.h.name : m2dState.a.name;
      $('mScoreBoard').innerHTML = `<span style="color:${m2dState.h.color}">${m2dState.h.name}</span> ${m2dState.sH} - ${m2dState.sA} <span style="color:${m2dState.a.color}">${m2dState.a.name}</span>`;
      $('mScoreBoard').classList.remove('goal-flash');
      void $('mScoreBoard').offsetWidth;
      $('mScoreBoard').classList.add('goal-flash');
      $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">⚽ <b>${m2dMin}' GOOOL! ${tName}</b> — ${ev.name} ağları sarstı!</div>` + $('mEventsLog').innerHTML;
    } else if (ev.type === 'CARD') {
      const tName = ev.side === 'H' ? m2dState.h.name : m2dState.a.name;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Kart:</b> ${tName} (${ev.name})</div>` + $('mEventsLog').innerHTML;
    }
  }

  if (m2dMin % 4 === 0 && m2dState.goalFlash <= 0) {
    m2dState.ball.tx = 40 + Math.random() * 360;
    m2dState.ball.ty = 30 + Math.random() * 210;
  }
  if (m2dState.goalFlash > 0) m2dState.goalFlash--;

  if (!isSkip) drawPitch2D();

  if (m2dMin >= 90) {
    clearInterval(m2dTimer);
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🏁 <b>90' Maç Sona Erdi!</b></div>` + $('mEventsLog').innerHTML;
    setTimeout(() => {
      $('matchModal').classList.add('hid');
      const cb = m2dState.onFinish;
      m2dState = null;
      if (cb) cb();
    }, isSkip ? 350 : 1400);
  }
}

function drawPitch2D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState) return;
  const ctx = cv.getContext('2d');
  const b = m2dState.ball;
  b.x += (b.tx - b.x) * 0.35;
  b.y += (b.ty - b.y) * 0.35;

  ctx.clearRect(0, 0, 440, 270);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(i * 44, 0, 44, 270);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 424, 254);
  ctx.beginPath(); ctx.moveTo(220, 8); ctx.lineTo(220, 262); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(8, 75, 52, 120);
  ctx.strokeRect(380, 75, 52, 120);

  const moveAndDraw = (dots, color) => {
    dots.forEach((d, idx) => {
      if (idx > 0) {
        const pullX = (b.x - 220) * 0.32;
        const pullY = (b.y - 135) * 0.22;
        d.x += ((d.bx + pullX + (Math.random()*10-5)) - d.x) * 0.25;
        d.y += ((d.by + pullY + (Math.random()*10-5)) - d.y) * 0.25;
      }
      ctx.beginPath();
      ctx.arc(d.x, d.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? '#f59e0b' : color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.num, d.x, d.y + 3);
    });
  };

  moveAndDraw(m2dState.hDots, m2dState.h.color || '#38bdf8');
  moveAndDraw(m2dState.aDots, m2dState.a.color || '#ef4444');

  ctx.beginPath();
  ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}
