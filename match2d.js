let m2dAnim = null, m2dMin = 0, m2dMaxMin = 92, m2dSpeed = 1, m2dState = null, m2dLastTick = 0;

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
    st.usedPrime = true; st.cost += 1.5;
    st.mom += isHome ? 18 : -18;
    $('btnLivePrime').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">💰 <b>${m2dMin}' Başkanlık Müdahalesi:</b> Soyunma odasına 1.5 M€ galibiyet primi haberi gönderildi!</div>` + $('mEventsLog').innerHTML;
  } else if (act === 'push' && !st.usedPush) {
    st.usedPush = true; st.pushRisk = true;
    st.mom += isHome ? 14 : -14;
    $('btnLivePush').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#c084fc">🗣️ <b>${m2dMin}' Taktik Baskısı:</b> Başkan hocaya 'Takımı ileri çıkar!' talimatı verdi!</div>` + $('mEventsLog').innerHTML;
  } else if (act === 'crowd' && !st.usedCrowd) {
    st.usedCrowd = true;
    st.mom += isHome ? 12 : -12;
    $('btnLiveCrowd').disabled = true;
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🔥 <b>${m2dMin}' Tribün Coşkusu:</b> Stadyumda müthiş tezahürat başladı!</div>` + $('mEventsLog').innerHTML;
  }
};
function startLiveMatch2D(homeTeam, awayTeam, userTid, onFinish) {
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(null); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dMaxMin = 92 + Math.floor(Math.random() * 4); m2dSpeed = 1; m2dLastTick = performance.now();

  const homeCol = homeTeam.color || '#38bdf8';
  const awayCol = (!awayTeam.color || awayTeam.color === homeCol) ? '#f8fafc' : awayTeam.color;
  const refs = [
    { name:"Cüneyt K. (Kartçı)", cardMod:1.45 },
    { name:"Fırat A. (Oynatır)", cardMod:0.75 },
    { name:"Halil U. (VAR Sever)", cardMod:1.0 }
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
      fullName: starters[i]?.name || `Oyuncu #${i+1}`, stam: 100, yellow: false, red: false
    }));
    return { players, bench, subsUsed: 0, pow: getPower(team), coach: getC(team.coachId) };
  };

  const hObj = mkTeam(homeTeam, true), aObj = mkTeam(awayTeam, false);
  const userSide = homeTeam.id === userTid ? 'H' : (awayTeam.id === userTid ? 'A' : null);

  m2dState = {
    h: homeTeam, a: awayTeam, homeCol, awayCol, sH: 0, sA: 0, onFinish, userSide, ref,
    hPl: hObj.players, aPl: aObj.players, hMeta: hObj, aMeta: aObj,
    ball: { x: 220, y: 135, trail: [] }, wall: [],
    activeClip: null, holder: null, goalLog: [], scorersH: [], scorersA: [],
    mom: 50 + (hObj.pow - aObj.pow) * 0.6, possH: 50,
    shotsH: 0, shotsA: 0, onTargetH: 0, onTargetA: 0, cornersH: 0, cornersA: 0, foulsH: 0, foulsA: 0,
    cost: 0, pushRisk: false, usedPrime: false, usedPush: false, usedCrowd: false,
    netShake: 0, banner: `🎙️ Hakem: ${ref.name} • Maç Başladı!`, finished: false
  };

  ['btnLivePrime','btnLivePush','btnLiveCrowd'].forEach(id => { if ($(id)) $(id).disabled = !userSide; });
  $('varAlert').classList.add('hid');
  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeCol};font-size:13.5px;font-weight:800">● ${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #334155">0 - 0</span>
    <span style="color:${awayCol};font-size:13.5px;font-weight:800">${awayTeam.name} ●</span>
  </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">Hakem: ${ref.name} • AI Hoca Planı Hazırlanıyor...</div>`;
  $('mEventsLog').style.height = '105px';
  $('mEventsLog').innerHTML = `<div class="log">🎙️ Canlı AI Maç Motoru başladı!</div>`;
  $('mClock').innerText = "0'";

  // AI Teknik Direktör Maç Önü Taktik Planı
  const userCoach = userSide === 'H' ? hObj.coach : (userSide === 'A' ? aObj.coach : hObj.coach);
  const myName = userSide === 'A' ? awayTeam.name : homeTeam.name;
  const oppName = userSide === 'A' ? homeTeam.name : awayTeam.name;
  fetchAIMatchText(
    `Futbol teknik direktörü ${userCoach.name} (${userCoach.style}, ${userCoach.trait}) olarak ${myName} takımının ${oppName} maçı öncesi taktik planını tek cümleyle söyle.`,
    `🧠 ${userCoach.name}: "${userCoach.style} dizilişimizle orta sahayı kilitleyip kendi oyunumuzu kabul ettireceğiz!"`
  ).then(plan => {
    if (m2dState && !m2dState.finished) {
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">👔 <b>AI Hoca (${userCoach.name}):</b> ${plan}</div>` + $('mEventsLog').innerHTML;
    }
  });

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    if (m2dState.activeClip) { updateActiveClip(); renderFM2D(); }
    else {
      const tickMs = m2dSpeed === 3 ? 40 : 110;
      if (now - m2dLastTick >= tickMs && m2dMin < m2dMaxMin) { stepLiveMatch(false); m2dLastTick = now; }
      renderFM2D();
    }
    if (!m2dState.finished) m2dAnim = requestAnimationFrame(loop);
  };
  m2dAnim = requestAnimationFrame(loop);
}
window.closeMatchReport = () => {
  if (!m2dState) return;
  const st = m2dState;
  const result = { gA: st.sH, gB: st.sA, scA: st.scorersH, scB: st.scorersA, cost: st.cost };
  const cb = st.onFinish; m2dState = null;
  $('matchModal').classList.add('hid');
  if (cb) cb(result);
};

function showPostMatchReport() {
  const st = m2dState; st.finished = true;
  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const winSide = st.sH > st.sA ? 'H' : (st.sA > st.sH ? 'A' : (Math.random()<0.5?'H':'A'));
  const mvpGoal = st.goalLog.find(g => g.side === winSide);
  const mvpName = mvpGoal ? mvpGoal.name : (winSide === 'H' ? st.hPl[6].fullName : st.aPl[6].fullName);
  const mvpTeam = winSide === 'H' ? st.h.name : st.a.name;
  const mvpRating = (8.2 + Math.random() * 1.3).toFixed(1);
  const pH = Math.round(st.possH), pA = 100 - pH;

  const statRow = (label, v1, v2) => {
    const tot = (v1 + v2) || 1, w1 = Math.round((v1 / tot) * 100);
    return `<div style="margin-bottom:7px"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px"><b>${v1}</b><span style="color:#94a3b8">${label}</span><b>${v2}</b></div>
      <div style="display:flex;height:6px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${w1}%;background:${st.homeCol}"></div><div style="width:${100-w1}%;background:${st.awayCol}"></div></div></div>`;
  };

  $('mEventsLog').style.height = 'auto';
  $('mEventsLog').innerHTML = `
    <div id="aiHeadlineBox" style="background:rgba(56,189,248,.12);border:1px solid #38bdf8;border-radius:10px;padding:8px;margin-bottom:8px;text-align:center;font-size:11.5px;color:#e0f2fe">📰 AI Spor Gazetesi Manşeti Hazırlanıyor...</div>
    <div style="background:rgba(16,185,129,.12);border:1px solid #10b981;border-radius:10px;padding:9px;margin-bottom:10px;text-align:center">
      <div style="font-size:10px;color:#34d399;font-weight:800">⭐ MAÇIN ADAMI (MVP)</div>
      <div style="font-size:14px;font-weight:900;margin-top:2px">${mvpName} <span class="bdg bg-g">${mvpRating}</span></div>
      <div style="font-size:10.5px;color:#cbd5e1">${mvpTeam}</div>
    </div>
    <div style="font-size:11px;margin-bottom:10px;line-height:1.5">
      ${st.goalLog.length ? st.goalLog.map(g => `⚽ <b>${g.min}'</b> ${g.name} (${g.team} • ${g.tag})`).join('<br>') : '<span style="color:#94a3b8">Maçta gol sesi çıkmadı.</span>'}
    </div>
    ${statRow('Topla Oynama (%)', pH, pA)}
    ${statRow('Toplam Şut', st.shotsH, st.shotsA)}
    ${statRow('İsabetli Şut', st.onTargetH, st.onTargetA)}
    ${statRow('Korner', st.cornersH, st.cornersA)}
    ${statRow('Faul', st.foulsH, st.foulsA)}
    <button class="btn" style="margin-top:8px" onclick="closeMatchReport()">✅ Raporu Kapat & Devam Et</button>`;

  fetchAIMatchText(
    `${st.h.name} ${st.sH} - ${st.sA} ${st.a.name} biten futbol maçı için çarpıcı, heyecanlı bir Türk spor gazetesi manşeti at (Büyük harfle kısa manşet).`,
    `📰 MANŞET: ${st.h.name} - ${st.a.name} MAÇINDA NEFESLER KESİLDİ (${st.sH}-${st.sA})!`
  ).then(hl => { if ($('aiHeadlineBox')) $('aiHeadlineBox').innerHTML = `📰 <b>${hl}</b>`; });
}
function handleFatigueAndSubs(isSkip) {
  const st = m2dState;
  st.hPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.52); });
  st.aPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.52); });

  // 45. Dakika Devre Arası AI Hoca Taktik Hamlesi
  if (m2dMin === 45 && !isSkip) {
    const isH = st.userSide !== 'A';
    const myScore = isH ? st.sH : st.sA, oppScore = isH ? st.sA : st.sH;
    const myCoach = isH ? st.hMeta.coach : st.aMeta.coach;
    if (myScore < oppScore) {
      st.mom += isH ? 12 : -12;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🔥 <b>45' Devre Arası AI Taktik (${myCoach.name}):</b> Takım geride olduğu için hücum hattını öne çıkardı ve baskıyı artırdı!</div>` + $('mEventsLog').innerHTML;
    } else if (myScore > oppScore) {
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🛡️ <b>45' Devre Arası AI Taktik (${myCoach.name}):</b> Skoru korumak için orta sahayı kalabalıklaştırıp kontratak düzenine geçti.</div>` + $('mEventsLog').innerHTML;
    }
  }

  if ([58, 71, 82].includes(m2dMin)) {
    [['H', st.h, st.hPl, st.hMeta], ['A', st.a, st.aPl, st.aMeta]].forEach(([side, tm, list, meta]) => {
      if (meta.subsUsed < 3 && meta.bench.length > 0) {
        const subIn = meta.bench.shift();
        const tiredIdx = list.map((p, idx) => ({ p, idx })).filter(x => x.idx > 0 && !x.p.red).sort((a, b) => a.p.stam - b.p.stam)[0]?.idx;
        if (tiredIdx) {
          const outName = list[tiredIdx].name;
          list[tiredIdx].name = subIn.name.split(' ').pop();
          list[tiredIdx].fullName = subIn.name;
          list[tiredIdx].stam = 100;
          meta.subsUsed++;
          if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#c084fc">🔄 <b>${m2dMin}' Değişiklik (${tm.name}):</b> ${outName} çıktı, taze güç <b>${list[tiredIdx].name}</b> oyunda!</div>` + $('mEventsLog').innerHTML;
        }
      }
    });
  }
  if (!isSkip && $('mSubStat')) {
    const avgH = Math.round(st.hPl.reduce((s, p) => s + p.stam, 0) / 11);
    const avgA = Math.round(st.aPl.reduce((s, p) => s + p.stam, 0) / 11);
    $('mSubStat').innerText = `Kondisyon: %${avgH} - %${avgA} • Değişiklik: ${st.hMeta.subsUsed}/3 - ${st.aMeta.subsUsed}/3`;
  }
}

function stepLiveMatch(isSkip) {
  if (!m2dState || m2dState.finished) return;
  m2dMin++;
  $('mClock').innerText = m2dMin <= 90 ? `${m2dMin}'` : `90+${m2dMin-90}'`;
  handleFatigueAndSubs(isSkip);
  const st = m2dState;

  st.mom = Math.max(15, Math.min(85, st.mom + (Math.random()*12 - 6)));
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

  if (roll < 0.045 * st.ref.cardMod) {
    if (isHomeAtk) st.foulsA++; else st.foulsH++;
    const offender = defPl[1 + Math.floor(Math.random()*6)];
    if (offender && !offender.red) {
      if (offender.yellow || Math.random() < 0.14 * st.ref.cardMod) {
        offender.red = true;
        st.mom += isHomeAtk ? 14 : -14;
        if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#ef4444">🟥 <b>${m2dMin}' KIRMIZI KART!</b> ${defTeam.name} oyuncusu ${offender.name} oyun dışı kaldı!</div>` + $('mEventsLog').innerHTML;
      } else {
        offender.yellow = true;
        if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Sarı Kart:</b> ${defTeam.name} (${offender.name}) sert müdahale sonrası kart gördü.</div>` + $('mEventsLog').innerHTML;
      }
    }
  }

  if (roll > 0.86) {
    const styles = ['WING', 'THROUGH', 'COUNTER', 'DRIBBLE', 'CORNER', 'FREEKICK', 'PENALTY'];
    const style = styles[Math.floor(Math.random() * styles.length)];
    if (style === 'CORNER') { if (isHomeAtk) st.cornersH++; else st.cornersA++; }
    if (isHomeAtk) st.shotsH++; else st.shotsA++;

    const powDiff = (isHomeAtk ? (st.hMeta.pow - st.aMeta.pow) : (st.aMeta.pow - st.hMeta.pow)) * 0.008;
    const pushBonus = (st.pushRisk && st.userSide === side) ? 0.08 : 0;
    const goalChance = style === 'PENALTY' ? 0.78 : Math.max(0.18, Math.min(0.55, 0.31 + powDiff + pushBonus));
    const isGoal = Math.random() < goalChance;
    if (isGoal || Math.random() < 0.5) { if (isHomeAtk) st.onTargetH++; else st.onTargetA++; }

    const cand = atkPl.filter(p => !p.red && p.num > 5);
    const scorerObj = cand[Math.floor(Math.random() * cand.length)] || atkPl[9];
    const hl = { min: m2dMin, side, outcome: isGoal ? 'GOAL' : 'SAVE', scorer: scorerObj.fullName, style };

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
        $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">📺 <b>${hl.min}' GOL İPTAL (VAR)!</b> ${hl.scorer} pozisyonda ofsaytta kaldı!</div>` + $('mEventsLog').innerHTML;
        return;
      }
    }
    if (hl.side === 'H') { st.sH++; st.scorersH.push(hl.scorer); }
    else { st.sA++; st.scorersA.push(hl.scorer); }
    st.goalLog.push({ min: hl.min, name: hl.scorer, side: hl.side, team: tName, tag });
    st.netShake = 20;
    $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <span style="color:${st.homeCol};font-size:13.5px;font-weight:800">● ${st.h.name}</span>
      <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #34d399">${st.sH} - ${st.sA}</span>
      <span style="color:${st.awayCol};font-size:13.5px;font-weight:800">${st.a.name} ●</span>
    </div>`;
    if (!isSkip) {
      const logId = 'glog_' + hl.min + '_' + Math.floor(Math.random()*999);
      $('mEventsLog').innerHTML = `<div class="log" id="${logId}" style="color:#34d399">⚽ <b>${hl.min}' GOOOL! ${tName}</b> — ${hl.scorer} (${tag}) ağları havalandırdı!</div>` + $('mEventsLog').innerHTML;
      // AI Canlı Spiker Gol Coşkusu (Arka planda günceller)
      fetchAIMatchText(
        `Coşkulu Türk futbol spikeri gibi ${hl.min}. dakikada ${tName} takımından ${hl.scorer} oyuncusunun ${tag} ile attığı golü anlat!`,
        `⚽ ${hl.min}' GOOOL! ${tName} — ${hl.scorer} (${tag}) ağları sarstı, tribünler ayakta!`
      ).then(aiLine => { const el = $(logId); if (el) el.innerHTML = `🎙️ <b>${hl.min}' AI Spiker:</b> ${aiLine}`; });
    }
  } else if (!isSkip) {
    $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🧤 <b>${hl.min}' Müthiş Kurtarış!</b> ${tName} (${tag}) şutunu kaleci uçarak çıkardı!</div>` + $('mEventsLog').innerHTML;
  }
}

function launchAttackClip(hl) {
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
  const labelMap = { CORNER:'🚩 KORNER!', FREEKICK:'🌀 TEHLİKELİ FRİKİK!', PENALTY:'🎯 PENALTI VURUŞU!', COUNTER:'⚡ HIZLI KONTRATAK!' };
  st.banner = `${labelMap[hl.style] || '⚡ TEHLİKELİ ATAK!'} (${isH ? st.h.name : st.a.name})`;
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
      cl.shotTargetY = hl.outcome === 'GOAL' ? (120 + Math.random()*30) : 135;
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
      cl.shotTargetY = hl.outcome === 'GOAL' ? (120 + Math.random()*30) : 135;
      applyLiveOutcome(hl, false);
    }
  } else if (cl.phase === 3) {
    const tx = hl.outcome === 'GOAL' ? (goalX + dir * 6) : (gk.x - dir * 4);
    st.ball.x += (tx - st.ball.x) * 0.28;
    const curveOffset = hl.style === 'FREEKICK' ? Math.sin((cl.timer / 30) * Math.PI) * 18 : 0;
    st.ball.y += ((cl.shotTargetY + curveOffset) - st.ball.y) * 0.28;
    gk.y += ((hl.outcome === 'GOAL' ? (270 - cl.shotTargetY) : cl.shotTargetY) - gk.y) * 0.16;
    if (cl.timer >= 30) {
      st.activeClip = null; st.wall = [];
      st.banner = "⏱️ Dakikalar akıyor... Canlı AI maç yayını";
      st.hPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.aPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.ball.x = 220; st.ball.y = 135; st.ball.trail = [];
      if (m2dMin >= m2dMaxMin) showPostMatchReport();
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
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#166534' : '#15803d';
    ctx.fillRect(i * (440/12), 0, (440/12) + 1, 270);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.strokeRect(14, 12, 412, 246);
  ctx.beginPath(); ctx.moveTo(220, 12); ctx.lineTo(220, 258); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(14, 72, 54, 126); ctx.strokeRect(372, 72, 54, 126);
  ctx.strokeRect(14, 102, 20, 66); ctx.strokeRect(406, 102, 20, 66);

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
      if (!st.activeClip && i > 0) {
        p.x = p.bx + Math.sin((m2dMin + i) * 0.3) * 6;
        p.y = p.by + Math.cos((m2dMin + i) * 0.3) * 5;
      }
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 7.5, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();

      ctx.beginPath(); ctx.arc(p.x, p.y, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#f59e0b' : col; ctx.fill();
      ctx.strokeStyle = st.holder === p ? '#fef08a' : (p.yellow ? '#facc15' : '#0f172a');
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

  st.ball.trail.forEach((pt, idx) => {
    ctx.beginPath(); ctx.arc(pt.x, pt.y, (idx + 1) * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${(idx + 1) * 0.06})`; ctx.fill();
  });
  ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke();

  ctx.fillStyle = 'rgba(7,13,25,0.88)'; ctx.fillRect(14, 240, 412, 18);
  ctx.fillStyle = st.activeClip ? '#fbbf24' : '#cbd5e1';
  ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(st.banner, 220, 252);
}
