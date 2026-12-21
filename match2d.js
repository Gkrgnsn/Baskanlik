let m2dAnim = null, m2dMin = 0, m2dMaxMin = 92, m2dSpeed = 1, m2dState = null, m2dLastTick = 0, m2dMuted = false;

window.toggleMatchSound = () => {
  m2dMuted = !m2dMuted;
  if ($('btnMute2D')) $('btnMute2D').innerText = m2dMuted ? '🔇 Ses Kapalı' : '🔊 Ses Açık';
};

function playSFX(type) {
  if (m2dMuted) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const now = ctx.currentTime;
    if (type === 'post') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(135, now + 0.35);
      gain.gain.setValueAtTime(0.28, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now); osc.stop(now + 0.35);
    } else if (type === 'goal') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(220, now); osc.frequency.linearRampToValueAtTime(440, now + 0.42);
      gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc.start(now); osc.stop(now + 0.45);
    } else if (type === 'whistle' || type === 'red') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(type === 'red' ? 2550 : 3050, now);
      gain.gain.setValueAtTime(0.16, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now); osc.stop(now + 0.25);
    }
  } catch (e) {}
}

async function fetchAIMatchText(prompt, fallback) {
  try {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 3000);
    const url = "https://pollinations.ai" + encodeURIComponent(prompt + " (Tek kısa Türkçe cümle yaz)");
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(tid);
    if (res.ok) {
      const txt = (await res.text()).trim().replace(/^["']|["']$/g, '');
      if (txt && txt.length > 8 && txt.length < 200) return txt;
    }
  } catch (e) {}
  return fallback;
}

window.setMatchSpeed = spd => { m2dSpeed = spd; };
window.skipMatch2D = () => { if (!m2dState) return; while (m2dMin < m2dMaxMin) stepLiveMatch(true); };

window.livePresAction = (act) => {
  if (!m2dState || m2dState.finished) return;
  const st = m2dState, isHome = st.userSide === 'H';
  if (act === 'prime' && !st.usedPrime) {
    st.usedPrime = true; st.cost += 1.5; st.mom += isHome ? 12 : -12;
    $('btnLivePrime').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">💰 <b>${m2dMin}' Başkanlık Primi:</b> Soyunma odasına 1.5 M€ galibiyet primi haberi ulaştı!</div>` + $('mEventsLog').innerHTML;
  } else if (act === 'push' && !st.usedPush) {
    st.usedPush = true; st.pushRisk = true; st.mom += isHome ? 10 : -10;
    $('btnLivePush').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#c084fc">🗣️ <b>${m2dMin}' Tribün Mesajı:</b> Başkan kenara "Daha cesur oynayalım!" mesajı gönderdi!</div>` + $('mEventsLog').innerHTML;
  } else if (act === 'crowd' && !st.usedCrowd) {
    st.usedCrowd = true; st.mom += isHome ? 9 : -9;
    $('btnLiveCrowd').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🔥 <b>${m2dMin}' Tribün Coşkusu:</b> Stadyumda müthiş tezahürat başladı!</div>` + $('mEventsLog').innerHTML;
  }
};
function renderLiveRoster() {
  const box = $('liveRosterBox');
  if (!box || !m2dState) return;
  const st = m2dState;
  const mkCol = (list, col) => list.map(p => {
    const ic = p.red ? '🟥' : (p.yellow ? '🟨' : (p.goals > 0 ? `⚽${p.goals}` : ''));
    const rCol = p.rating >= 7.8 ? '#34d399' : (p.rating < 6.0 ? '#f87171' : '#e2e8f0');
    return `<div style="display:flex;justify-content:space-between;font-size:10px;padding:2px 0;opacity:${p.red?0.4:1};border-bottom:1px solid rgba(148,163,184,.1)">
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px;color:${p.red?'#ef4444':'#f8fafc'}">${p.num}. ${p.name} ${ic}</span>
      <span><b style="color:${rCol}">${p.rating.toFixed(1)}</b> <span style="color:#94a3b8;font-size:9px">%${Math.round(p.stam)}</span></span>
    </div>`;
  }).join('');
  box.innerHTML = `<div class="g2" style="gap:8px;background:var(--dark);padding:8px;border-radius:10px;border:1px solid var(--line)">
    <div><div style="font-size:10px;font-weight:800;color:${st.homeCol};margin-bottom:3px">${st.h.name}</div>${mkCol(st.hPl, st.homeCol)}</div>
    <div><div style="font-size:10px;font-weight:800;color:${st.awayCol};margin-bottom:3px">${st.a.name}</div>${mkCol(st.aPl, st.awayCol)}</div>
  </div>`;
}

function setHighlightView(isHighlight) {
  const cv = $('pitchCanvas'), rb = $('liveRosterBox');
  if (cv) cv.classList.toggle('hid', !isHighlight);
  if (rb) rb.classList.toggle('hid', isHighlight);
}

function startLiveMatch2D(homeTeam, awayTeam, userTid, onFinish) {
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(null); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dMaxMin = 92 + Math.floor(Math.random() * 4); m2dSpeed = 1; m2dLastTick = performance.now();

  const homeCol = homeTeam.color || '#38bdf8';
  const awayCol = (!awayTeam.color || awayTeam.color === homeCol) ? '#f8fafc' : awayTeam.color;
  const refs = [
    { name:"Cüneyt K. (Sert Hakem)", cardMod:1.35 },
    { name:"Fırat A. (Avantajcı)", cardMod:0.75 },
    { name:"Halil U. (VAR Titiz)", cardMod:1.0 }
  ];
  const ref = refs[Math.floor(Math.random()*refs.length)];

  const mkTeam = (team, isHome) => {
    const slots = [[24,135],[95,38],[95,100],[95,170],[95,232],[185,55],[185,135],[185,215],[285,40],[295,135],[285,230]];
    const sq = (team.squad || []).filter(p => p.tier === 'A' && !(p.injury > 0) && !(p.suspended > 0));
    const starters = sq.slice(0, 11), bench = sq.slice(11, 16);
    const players = slots.map(([x, y], i) => ({
      x: isHome ? x : 440 - x, y: isHome ? y : 270 - y,
      bx: isHome ? x : 440 - x, by: isHome ? y : 270 - y,
      num: i + 1, id: starters[i]?.id, pos: starters[i]?.pos || 'OS',
      name: (starters[i]?.name || `#${i+1}`).split(' ').pop(),
      fullName: starters[i]?.name || `Oyuncu #${i+1}`,
      stam: 100, rating: 6.4, goals: 0, yellow: false, red: false
    }));
    return { players, bench, subsUsed: 0, pow: getPower(team), coach: getC(team.coachId), tacticDone: false };
  };

  const hObj = mkTeam(homeTeam, true), aObj = mkTeam(awayTeam, false);
  const userSide = homeTeam.id === userTid ? 'H' : (awayTeam.id === userTid ? 'A' : null);

  m2dState = {
    h: homeTeam, a: awayTeam, homeCol, awayCol, sH: 0, sA: 0, onFinish, userSide, ref,
    hPl: hObj.players, aPl: aObj.players, hMeta: hObj, aMeta: aObj,
    ball: { x: 220, y: 135, trail: [] }, wall: [],
    activeClip: null, holder: null, goalLog: [], scorersH: [], scorersA: [],
    penalties: [], pfdkFines: [],
    mom: 50 + (hObj.pow - aObj.pow) * 0.42, possH: 50,
    shotsH: 0, shotsA: 0, onTargetH: 0, onTargetA: 0, cornersH: 0, cornersA: 0, foulsH: 0, foulsA: 0,
    cost: 0, pushRisk: false, usedPrime: false, usedPush: false, usedCrowd: false,
    netShake: 0, banner: `🎙️ Hakem: ${ref.name} • Maç Başladı!`, finished: false
  };

  if (!$('liveRosterBox') && $('pitchCanvas')) {
    const rb = document.createElement('div');
    rb.id = 'liveRosterBox';
    $('pitchCanvas').parentNode.insertBefore(rb, $('pitchCanvas'));
  }
  setHighlightView(false);
  renderLiveRoster();

  ['btnLivePrime','btnLivePush','btnLiveCrowd'].forEach(id => { if ($(id)) $(id).disabled = !userSide; });
  $('varAlert').classList.add('hid');
  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeCol};font-size:13.5px;font-weight:800">● ${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #334155">0 - 0</span>
    <span style="color:${awayCol};font-size:13.5px;font-weight:800">${awayTeam.name} ●</span>
  </div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
    <span id="mSubStat" style="font-size:10px;color:#94a3b8">Hakem: ${ref.name}</span>
    <button id="btnMute2D" onclick="toggleMatchSound()" style="background:#1e293b;border:none;color:#fff;font-size:10px;padding:2px 7px;border-radius:6px;cursor:pointer">${m2dMuted?'🔇 Ses Kapalı':'🔊 Ses Açık'}</button>
  </div>`;
  $('mEventsLog').style.height = '105px';
  $('mEventsLog').innerHTML = `<div class="log">🎙️ Canlı Spiker Yayını Başladı! Kritik ataklarda 2D saha kamerası devreye girecek.</div>`;
  $('mClock').innerText = "0'";

  const userCoach = userSide === 'A' ? aObj.coach : hObj.coach;
  fetchAIMatchText(
    `Teknik direktör ${userCoach.name} (${userCoach.style}) olarak ${homeTeam.name} - ${awayTeam.name} maçı öncesi taktik planını tek cümleyle açıkla.`,
    `👔 ${userCoach.name}: "${userCoach.style} planımızla rakibin boşluklarını değerlendireceğiz."`
  ).then(plan => {
    if (m2dState && !m2dState.finished) $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">👔 <b>AI Hoca (${userCoach.name}):</b> ${plan}</div>` + $('mEventsLog').innerHTML;
  });

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    if (m2dState.activeClip) { updateActiveClip(); renderFM2D(); }
    else {
      const tickMs = m2dSpeed === 3 ? 45 : 120;
      if (now - m2dLastTick >= tickMs && m2dMin < m2dMaxMin) { stepLiveMatch(false); m2dLastTick = now; }
    }
    if (!m2dState.finished) m2dAnim = requestAnimationFrame(loop);
  };
  m2dAnim = requestAnimationFrame(loop);
}
window.closeMatchReport = () => {
  if (!m2dState) return;
  const st = m2dState;
  const result = {
    gA: st.sH, gB: st.sA, scA: st.scorersH, scB: st.scorersA, cost: st.cost,
    penalties: st.penalties, pfdkFines: st.pfdkFines
  };
  const cb = st.onFinish; m2dState = null;
  setHighlightView(false);
  $('matchModal').classList.add('hid');
  if (cb) cb(result);
};

function showPostMatchReport() {
  const st = m2dState; st.finished = true;
  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  setHighlightView(false);
  const allPlayers = [...st.hPl.map(p=>({...p, team:st.h.name})), ...st.aPl.map(p=>({...p, team:st.a.name}))];
  const mvp = allPlayers.sort((a,b) => b.rating - a.rating)[0];
  const pH = Math.round(st.possH), pA = 100 - pH;

  const statRow = (label, v1, v2) => {
    const tot = (v1 + v2) || 1, w1 = Math.round((v1 / tot) * 100);
    return `<div style="margin-bottom:6px"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px"><b>${v1}</b><span style="color:#94a3b8">${label}</span><b>${v2}</b></div>
      <div style="display:flex;height:5px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${w1}%;background:${st.homeCol}"></div><div style="width:${100-w1}%;background:${st.awayCol}"></div></div></div>`;
  };

  $('mEventsLog').style.height = 'auto';
  $('mEventsLog').innerHTML = `
    <div id="aiHeadlineBox" style="background:rgba(56,189,248,.12);border:1px solid #38bdf8;border-radius:10px;padding:7px;margin-bottom:7px;text-align:center;font-size:11px;color:#e0f2fe">📰 AI Spor Gazetesi Manşeti Hazırlanıyor...</div>
    <div style="background:rgba(16,185,129,.12);border:1px solid #10b981;border-radius:10px;padding:8px;margin-bottom:8px;text-align:center">
      <div style="font-size:10px;color:#34d399;font-weight:800">⭐ MAÇIN ADAMI (MVP)</div>
      <div style="font-size:14px;font-weight:900;margin-top:2px">${mvp.fullName} <span class="bdg bg-g">${mvp.rating.toFixed(1)}</span></div>
      <div style="font-size:10.5px;color:#cbd5e1">${mvp.team}</div>
    </div>
    <div style="font-size:11px;margin-bottom:8px;line-height:1.45">
      ${st.goalLog.length ? st.goalLog.map(g => `⚽ <b>${g.min}'</b> ${g.name} (${g.team} • ${g.tag})`).join('<br>') : '<span style="color:#94a3b8">Maçta gol sesi çıkmadı.</span>'}
      ${st.penalties.length ? '<br>' + st.penalties.map(pn => `🟥 <b>Ceza:</b> ${pn.name} (${pn.team}) — ${pn.games} Maç Men (${pn.reason})`).join('<br>') : ''}
    </div>
    ${statRow('Topla Oynama (%)', pH, pA)}
    ${statRow('Toplam Şut', st.shotsH, st.shotsA)}
    ${statRow('İsabetli Şut', st.onTargetH, st.onTargetA)}
    ${statRow('Korner', st.cornersH, st.cornersA)}
    ${statRow('Faul', st.foulsH, st.foulsA)}
    <button class="btn" style="margin-top:8px" onclick="closeMatchReport()">✅ Raporu Kapat & Devam Et</button>`;

  fetchAIMatchText(
    `${st.h.name} ${st.sH} - ${st.sA} ${st.a.name} biten maç için çarpıcı Türkçe spor gazetesi manşeti at.`,
    `📰 MANŞET: ${st.h.name} - ${st.a.name} MÜCADELESİNDE SON DÜDÜK (${st.sH}-${st.sA})!`
  ).then(hl => { if ($('aiHeadlineBox')) $('aiHeadlineBox').innerHTML = `📰 <b>${hl}</b>`; });
}
function handleTacticsAndSubs(isSkip) {
  const st = m2dState;
  st.hPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.5); });
  st.aPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.5); });

  // İki AI Hocanın Farklı Dakikalardaki Gerçek Taktik Savaşı
  [['H', st.h, st.hPl, st.hMeta, st.sH, st.sA, 1], ['A', st.a, st.aPl, st.aMeta, st.sA, st.sH, -1]].forEach(([side, tm, list, meta, myG, oppG, dir]) => {
    const redCount = list.filter(p => p.red).length;
    // Kırmızı kart görülürse hoca anında taktik değiştirip 10 kişi savunmaya çekilir
    if (redCount > 0 && !meta.tacticDone) {
      meta.tacticDone = true;
      st.mom -= dir * 8;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">🧠 <b>${m2dMin}' AI Hoca (${meta.coach.name}):</b> 10 kişi kalınca forveti orta sahaya çekip ${tm.name} takımını kompakt savunmaya aldı!</div>` + $('mEventsLog').innerHTML;
    }
    // Geride olan hoca 62-68 arası çift forvete döner
    if (m2dMin === (side === 'H' ? 63 : 67) && myG < oppG && !meta.tacticDone) {
      meta.tacticDone = true;
      st.mom += dir * 11;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🔥 <b>${m2dMin}' AI Taktik Savaşı (${meta.coach.name}):</b> ${tm.name} geride olduğu için risk alıp ön alan baskısına geçti!</div>` + $('mEventsLog').innerHTML;
    }
    // Önde olan savunmacı hoca 76-81 arası orta sahayı kilitler
    if (m2dMin === (side === 'H' ? 76 : 80) && myG > oppG && meta.coach.def >= 2 && !meta.tacticDone) {
      meta.tacticDone = true;
      st.mom += dir * 6;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">🛡️ <b>${m2dMin}' AI Taktik Savaşı (${meta.coach.name}):</b> ${tm.name} skoru korumak için 5'li savunma bloğuna döndü!</div>` + $('mEventsLog').innerHTML;
    }

    // Her AI hoca kendi yorulan oyuncusuna göre farklı dakikalarda değişiklik yapar
    const subMins = side === 'H' ? [56, 69, 81] :;
    if (subMins.includes(m2dMin) && meta.subsUsed < 3 && meta.bench.length > 0) {
      const subIn = meta.bench.shift();
      const tiredIdx = list.map((p, idx) => ({ p, idx })).filter(x => x.idx > 0 && !x.p.red).sort((a, b) => a.p.stam - b.p.stam)[0]?.idx;
      if (tiredIdx) {
        const outName = list[tiredIdx].name;
        list[tiredIdx].name = subIn.name.split(' ').pop();
        list[tiredIdx].fullName = subIn.name;
        list[tiredIdx].id = subIn.id;
        list[tiredIdx].stam = 100; list[tiredIdx].rating = 6.5; list[tiredIdx].yellow = false; list[tiredIdx].goals = 0;
        meta.subsUsed++;
        if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#c084fc">🔄 <b>${m2dMin}' Değişiklik (${tm.name}):</b> ${outName} çıktı, <b>${list[tiredIdx].name}</b> oyuna girdi!</div>` + $('mEventsLog').innerHTML;
      }
    }
  });
  if (!isSkip) renderLiveRoster();
}
function stepLiveMatch(isSkip) {
  if (!m2dState || m2dState.finished) return;
  m2dMin++;
  $('mClock').innerText = m2dMin <= 90 ? `${m2dMin}'` : `90+${m2dMin-90}'`;
  handleTacticsAndSubs(isSkip);
  const st = m2dState;

  const hRed = st.hPl.filter(p => p.red).length, aRed = st.aPl.filter(p => p.red).length;
  const redShift = (aRed - hRed) * 14;
  st.mom = Math.max(15, Math.min(85, st.mom + (Math.random() * 14 - 7) + redShift * 0.15));
  st.possH = Math.max(30, Math.min(70, +(st.possH * 0.96 + st.mom * 0.04).toFixed(1)));
  if (!isSkip && $('momH')) {
    $('momH').style.width = `${Math.round(st.mom)}%`;
    $('momA').style.width = `${100 - Math.round(st.mom)}%`;
  }

  const roll = Math.random();
  const isHomeAtk = Math.random() * 100 < st.mom;
  const side = isHomeAtk ? 'H' : 'A';
  const atkTeam = isHomeAtk ? st.h : st.a, defTeam = isHomeAtk ? st.a : st.h;
  const atkPl = isHomeAtk ? st.hPl : st.aPl, defPl = isHomeAtk ? st.aPl : st.hPl;

  // Faul, Sarı Kart, Direkt Kırmızı & PFDK Sevk Sistemi
  if (roll < 0.055 * st.ref.cardMod) {
    if (isHomeAtk) st.foulsA++; else st.foulsH++;
    const activeDef = defPl.filter((p, idx) => idx > 0 && !p.red);
    const offender = activeDef[Math.floor(Math.random() * activeDef.length)];
    if (offender) {
      offender.rating = Math.max(4.5, offender.rating - 0.35);
      const isDirectRed = Math.random() < 0.09 * st.ref.cardMod;
      if (isDirectRed || offender.yellow) {
        offender.red = true;
        offender.rating = Math.max(4.0, offender.rating - 0.8);
        st.mom += isHomeAtk ? 15 : -15;
        const isBrutal = isDirectRed && Math.random() < 0.35;
        const banGames = isBrutal ? 3 : (isDirectRed ? 2 : 1);
        const reason = isBrutal ? "PFDK Sevk (Çok Sert Müdahale)" : (isDirectRed ? "Direkt Kırmızı Kart" : "Çift Sarıdan Kırmızı");
        st.penalties.push({ teamId: defTeam.id, team: defTeam.name, playerId: offender.id, name: offender.fullName, games: banGames, reason });
        if (isBrutal) st.pfdkFines.push({ teamId: defTeam.id, team: defTeam.name, amount: 1.2, name: offender.fullName });
        if (!isSkip) {
          playSFX('red');
          renderLiveRoster();
          $('mEventsLog').innerHTML = `<div class="log" style="color:#ef4444">🟥 <b>${m2dMin}' KIRMIZI KART!</b> ${defTeam.name} oyuncusu <b>${offender.fullName}</b> (${reason}) atıldı! (${banGames} maç ceza)</div>` + $('mEventsLog').innerHTML;
        }
      } else {
        offender.yellow = true;
        if (!isSkip) {
          playSFX('whistle');
          renderLiveRoster();
          $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Sarı Kart:</b> ${defTeam.name} (${offender.name}) kart gördü.</div>` + $('mEventsLog').innerHTML;
        }
      }
    }
  }

  // Gerçekçi Skor & Sürpriz Direnci Motoru
  if (roll > 0.885) {
    const styles = ['WING', 'THROUGH', 'COUNTER', 'DRIBBLE', 'CORNER', 'FREEKICK', 'PENALTY'];
    const weights =;
    let rW = Math.random() * 100, style = 'THROUGH';
    for (let i = 0; i < styles.length; i++) { rW -= weights[i]; if (rW <= 0) { style = styles[i]; break; } }

    if (style === 'CORNER') { if (isHomeAtk) st.cornersH++; else st.cornersA++; }
    if (isHomeAtk) st.shotsH++; else st.shotsA++;

    const powDiff = (isHomeAtk ? (st.hMeta.pow - st.aMeta.pow) : (st.aMeta.pow - st.hMeta.pow)) * 0.005;
    const upsetResist = (isHomeAtk && st.hMeta.pow > st.aMeta.pow + 6) ? -0.05 : 0;
    const pushBonus = (st.pushRisk && st.userSide === side) ? 0.06 : 0;
    const baseGoal = style === 'PENALTY' ? 0.76 : Math.max(0.14, Math.min(0.42, 0.23 + powDiff + upsetResist + pushBonus));
    const rOut = Math.random();
    const outcome = rOut < baseGoal ? 'GOAL' : (rOut < baseGoal + 0.14 ? 'POST' : 'SAVE');
    if (outcome !== 'POST' && Math.random() < 0.65) { if (isHomeAtk) st.onTargetH++; else st.onTargetA++; }

    const cand = atkPl.filter((p, idx) => idx > 0 && !p.red && p.num > 4);
    const scorerObj = cand[Math.floor(Math.random() * cand.length)] || atkPl[9];
    const hl = { min: m2dMin, side, outcome, scorer: scorerObj.fullName, scorerObj, gkObj: defPl[0], style };

    if (isSkip) applyLiveOutcome(hl, true);
    else { launchAttackClip(hl); return; }
  }

  if (m2dMin >= m2dMaxMin) showPostMatchReport();
}
function applyLiveOutcome(hl, isSkip) {
  const st = m2dState, tName = hl.side === 'H' ? st.h.name : st.a.name;
  const tagMap = { WING:'Kanat Ortası', THROUGH:'Ara Pası', COUNTER:'Kontratak', DRIBBLE:'Çalım & Plase', CORNER:'Korner Kafası', FREEKICK:'Frikik', PENALTY:'Penaltı' };
  const tag = tagMap[hl.style] || 'Akın';

  if (hl.outcome === 'GOAL') {
    if (!isSkip && hl.style !== 'PENALTY' && Math.random() < 0.22) {
      $('varAlert').classList.remove('hid');
      $('varAlert').innerText = `📺 VAR İNCELEMESİ: ${tName} golünde ofsayt kontrolü yapılıyor...`;
      setTimeout(() => { if ($('varAlert')) $('varAlert').classList.add('hid'); }, 2200);
      if (Math.random() < 0.45) {
        if (!isSkip) playSFX('whistle');
        $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">📺 <b>${hl.min}' GOL İPTAL (VAR)!</b> ${hl.scorer} pozisyonda ofsaytta kaldı!</div>` + $('mEventsLog').innerHTML;
        return;
      }
    }
    if (hl.side === 'H') { st.sH++; st.scorersH.push(hl.scorer); }
    else { st.sA++; st.scorersA.push(hl.scorer); }
    if (hl.scorerObj) { hl.scorerObj.goals++; hl.scorerObj.rating = Math.min(9.9, hl.scorerObj.rating + 1.15); }
    st.goalLog.push({ min: hl.min, name: hl.scorer, side: hl.side, team: tName, tag });
    st.netShake = 20;
    if (!isSkip) {
      playSFX('goal');
      renderLiveRoster();
    }
    $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <span style="color:${st.homeCol};font-size:13.5px;font-weight:800">● ${st.h.name}</span>
      <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #34d399">${st.sH} - ${st.sA}</span>
      <span style="color:${st.awayCol};font-size:13.5px;font-weight:800">${st.a.name} ●</span>
    </div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
      <span id="mSubStat" style="font-size:10px;color:#94a3b8">Hakem: ${st.ref.name}</span>
      <button id="btnMute2D" onclick="toggleMatchSound()" style="background:#1e293b;border:none;color:#fff;font-size:10px;padding:2px 7px;border-radius:6px;cursor:pointer">${m2dMuted?'🔇 Ses Kapalı':'🔊 Ses Açık'}</button>
    </div>`;
    if (!isSkip) {
      const logId = 'glog_' + hl.min + '_' + Math.floor(Math.random()*999);
      $('mEventsLog').innerHTML = `<div class="log" id="${logId}" style="color:#34d399">⚽ <b>${hl.min}' GOOOL! ${tName}</b> — ${hl.scorer} (${tag}) ağları havalandırdı!</div>` + $('mEventsLog').innerHTML;
      fetchAIMatchText(
        `Coşkulu Türk futbol spikeri gibi ${hl.min}. dakikada ${tName} takımından ${hl.scorer} oyuncusunun ${tag} ile attığı golü anlat!`,
        `⚽ ${hl.min}' GOOOL! ${tName} — ${hl.scorer} (${tag}) ağları sarstı, tribünler ayakta!`
      ).then(aiLine => { const el = $(logId); if (el) el.innerHTML = `🎙️ <b>${hl.min}' AI Spiker:</b> ${aiLine}`; });
    }
  } else if (hl.outcome === 'POST') {
    if (hl.scorerObj) hl.scorerObj.rating = Math.min(9.9, hl.scorerObj.rating + 0.25);
    if (!isSkip) {
      playSFX('post');
      renderLiveRoster();
      $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">💥 <b>${hl.min}' DİREKTEN DÖNDÜ!</b> ${tName} (${hl.scorer}) muhteşem vurdu, top üst direkten oyun alanına geri döndü!</div>` + $('mEventsLog').innerHTML;
    }
  } else {
    if (hl.gkObj) hl.gkObj.rating = Math.min(9.9, hl.gkObj.rating + 0.45);
    if (!isSkip) {
      renderLiveRoster();
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🧤 <b>${hl.min}' Panter Kurtarış!</b> ${tName} (${hl.scorer} • ${tag}) şutunu kaleci ${hl.gkObj?.name||''} parmak uçlarıyla çıkardı!</div>` + $('mEventsLog').innerHTML;
    }
  }
}
function launchAttackClip(hl) {
  setHighlightView(true);
  const st = m2dState, isH = hl.side === 'H';
  const atk = isH ? st.hPl : st.aPl, def = isH ? st.aPl : st.hPl;
  const dir = isH ? 1 : -1, goalX = isH ? 426 : 14;
  const mid = atk[6], winger = atk[8], striker = atk[9], gk = def[0];
  striker.name = hl.scorer.split(' ').pop();
  st.wall = [];

  if (hl.style === 'CORNER') {
    winger.x = goalX - dir * 4; winger.y = 16;
    striker.x = goalX - dir * 32; striker.y = 135;
    mid.x = goalX - dir * 55; mid.y = 110;
    def[1].x = goalX - dir * 24; def[1].y = 118;
    def[2].x = goalX - dir * 28; def[2].y = 148;
    st.holder = winger;
  } else if (hl.style === 'FREEKICK') {
    striker.x = goalX - dir * 88; striker.y = 122;
    mid.x = striker.x - dir * 15; mid.y = 145;
    winger.x = goalX - dir * 42; winger.y = 160;
    for (let w = 0; w < 4; w++) st.wall.push({ x: goalX - dir * 54, y: 116 + w * 10 });
    st.holder = striker;
  } else if (hl.style === 'PENALTY') {
    striker.x = goalX - dir * 46; striker.y = 135;
    mid.x = 220; mid.y = 135; winger.x = 220; winger.y = 95;
    st.holder = striker;
  } else {
    const startX = hl.style === 'COUNTER' ? (220 - dir * 85) : (220 - dir * 25);
    mid.x = startX; mid.y = 135;
    winger.x = startX + dir * 45; winger.y = hl.style === 'WING' ? 42 : 112;
    striker.x = startX + dir * 70; striker.y = 148;
    def[1].x = goalX - dir * 60; def[1].y = 85;
    def[2].x = goalX - dir * 48; def[2].y = 135;
    def[3].x = goalX - dir * 60; def[3].y = 185;
    st.holder = mid;
  }

  gk.x = isH ? 416 : 24; gk.y = 135;
  st.ball.x = st.holder.x; st.ball.y = st.holder.y; st.ball.trail = [];
  const labelMap = { CORNER:'🚩 KORNER ORGANİZASYONU!', FREEKICK:'🌀 TEHLİKELİ FRİKİK!', PENALTY:'🎯 PENALTI VURUŞU!', COUNTER:'⚡ HIZLI KONTRATAK!' };
  st.banner = `🎥 ÖNEMLİ POZİSYON: ${labelMap[hl.style] || 'TEHLİKELİ ATAK!'} (${hl.scorer})`;
  st.activeClip = { hl, phase: 0, timer: 0, mid, winger, striker, gk, def, goalX, dir };
}

function updateActiveClip() {
  const st = m2dState, cl = st.activeClip;
  if (!cl) return;
  cl.timer++;
  const { mid, winger, striker, gk, def, goalX, dir, hl } = cl;
  const isSetPiece = ['CORNER', 'FREEKICK', 'PENALTY'].includes(hl.style);

  if (!isSetPiece) {
    def[1].x += ((striker.x - dir * 14) - def[1].x) * 0.06;
    def[1].y += ((striker.y - 12) - def[1].y) * 0.06;
    def[2].x += ((st.ball.x + dir * 18) - def[2].x) * 0.05;
    def[2].y += (st.ball.y - def[2].y) * 0.05;
  }

  if (isSetPiece && cl.phase === 0) {
    if (cl.timer >= 26) {
      cl.phase = 3; cl.timer = 0; st.holder = striker;
      cl.shotTargetY = hl.outcome === 'GOAL' ? (120 + Math.random()*30) : (hl.outcome === 'POST' ? 112 : 135);
      applyLiveOutcome(hl, false);
    }
  } else if (cl.phase === 0) {
    mid.x += dir * (hl.style === 'COUNTER' ? 2.4 : 1.5);
    winger.x += dir * 2.5; striker.x += dir * 2.1;
    st.ball.x = mid.x; st.ball.y = mid.y;
    if (cl.timer >= 22) { cl.phase = 1; cl.timer = 0; st.holder = winger; }
  } else if (cl.phase === 1) {
    winger.x += dir * 2.3; striker.x += dir * 1.9;
    striker.y += (135 - striker.y) * 0.08;
    st.ball.x += (winger.x - st.ball.x) * 0.25; st.ball.y += (winger.y - st.ball.y) * 0.25;
    if (cl.timer >= 24) { cl.phase = 2; cl.timer = 0; st.holder = striker; }
  } else if (cl.phase === 2) {
    striker.x += dir * 1.3;
    st.ball.x += (striker.x - st.ball.x) * 0.3; st.ball.y += (striker.y - st.ball.y) * 0.3;
    if (cl.timer >= 16) {
      cl.phase = 3; cl.timer = 0;
      cl.shotTargetY = hl.outcome === 'GOAL' ? (120 + Math.random()*30) : (hl.outcome === 'POST' ? 112 : 135);
      applyLiveOutcome(hl, false);
    }
  } else if (cl.phase === 3) {
    const tx = hl.outcome === 'GOAL' ? (goalX + dir * 6) : (hl.outcome === 'POST' ? (goalX - dir * 18) : (gk.x - dir * 4));
    st.ball.x += (tx - st.ball.x) * 0.28;
    const curveOffset = hl.style === 'FREEKICK' ? Math.sin((cl.timer / 30) * Math.PI) * 18 : 0;
    st.ball.y += ((cl.shotTargetY + curveOffset) - st.ball.y) * 0.28;
    gk.y += ((hl.outcome === 'GOAL' ? (270 - cl.shotTargetY) : cl.shotTargetY) - gk.y) * 0.16;
    if (cl.timer >= 32) {
      st.activeClip = null; st.wall = [];
      st.hPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.aPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.ball.x = 220; st.ball.y = 135; st.ball.trail = [];
      setHighlightView(false);
      renderLiveRoster();
      if (m2dMin >= m2dMaxMin) showPostMatchReport();
    }
  }
  st.ball.trail.push({ x: st.ball.x, y: st.ball.y });
  if (st.ball.trail.length > 8) st.ball.trail.shift();
}

function renderFM2D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState || cv.classList.contains('hid')) return;
  const ctx = cv.getContext('2d'), st = m2dState;

  ctx.clearRect(0, 0, 440, 270);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#166534' : '#15803d';
    ctx.fillRect(i * (440/12), 0, (440/12) + 1, 270);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.strokeRect(14, 12, 412, 246);
  ctx.beginPath(); ctx.moveTo(220, 12); ctx.lineTo(220, 258); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(14, 72, 54, 126); ctx.strokeRect(372, 72, 54, 126);

  const shake = st.netShake > 0 ? Math.sin(st.netShake * 1.5) * 3 : 0;
  if (st.netShake > 0) st.netShake--;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(4 + shake, 112, 10, 46); ctx.fillRect(426 + shake, 112, 10, 46);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(4 + shake, 112, 10, 46); ctx.strokeRect(426 + shake, 112, 10, 46);

  st.wall.forEach(w => {
    ctx.beginPath(); ctx.arc(w.x, w.y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
  });

  const drawPlayers = (list, col) => {
    list.forEach((p, i) => {
      if (p.red) return;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 7.5, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#f59e0b' : col; ctx.fill();
      ctx.strokeStyle = st.holder === p ? '#fef08a' : (p.yellow ? '#facc15' : '#0f172a');
      ctx.lineWidth = st.holder === p ? 2.5 : 1.5; ctx.stroke();
      ctx.fillStyle = col === '#f8fafc' ? '#0f172a' : '#ffffff';
      ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.num, p.x, p.y + 3);
      if (st.holder === p || i === 9 || i === 8) {
        ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.fillRect(p.x - 24, p.y - 20, 48, 10);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 7.5px sans-serif';
        ctx.fillText(p.name, p.x, p.y - 12.5);
      }
    });
  };

  drawPlayers(st.hPl, st.homeCol);
  drawPlayers(st.aPl, st.awayCol);

  st.ball.trail.forEach((pt, idx) => {
    ctx.beginPath(); ctx.arc(pt.x, pt.y, (idx + 1) * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${(idx + 1) * 0.06})`; ctx.fill();
  });
  ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke();

  ctx.fillStyle = 'rgba(7,13,25,0.88)'; ctx.fillRect(14, 240, 412, 18);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(st.banner, 220, 252);
}
