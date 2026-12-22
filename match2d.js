let m2dAnim = null, m2dMin = 0, m2dMaxMin = 92, m2dSpeed = 1, m2dState = null, m2dLastTick = 0;

let m2dRand = Math.random;
// Aynı "tohum" her telefonda aynı maçı üretir
function seededRandom(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

async function generateAIMatchScript(hTeam, aTeam, hPlayers, aPlayers) {
  const hNames = hPlayers.slice(5, 11).map(p => p.fullName).join(", ");
  const aNames = aPlayers.slice(5, 11).map(p => p.fullName).join(", ");
  const prompt = `Süper Lig maçı: ${hTeam.name} (Güç:${getPower(hTeam)}, Oyuncular:${hNames}) vs ${aTeam.name} (Güç:${getPower(aTeam)}, Oyuncular:${aNames}). Gerçekçi ve sürprize açık bir maç senaryosu yaz. SADECE şu formatta 7-9 satır döndür (başka hiçbir şey yazma): DAKIKA|TARAF(H veya A)|OLAY(GOAL,SAVE,POST,RED,YELLOW)|OYUNCU_ADI|KISA_HEYECANLI_SPIKER_CUMLESI`;
  try {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 4200);
    const url = ["https://", "text.pollinations", ".ai/"].join("") + encodeURIComponent(prompt);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(tid);
    if (res.ok) {
      const raw = await res.text();
      const events = [];
      raw.split('\n').forEach(line => {
        const parts = line.trim().split('|');
        if (parts.length >= 5) {
          const min = parseInt(parts[0].replace(/\D/g, ''), 10);
          const side = parts[1].trim().toUpperCase() === 'A' ? 'A' : 'H';
          const type = parts[2].trim().toUpperCase();
          const player = parts[3].trim();
          const text = parts[4].trim();
          if (min >= 2 && min <= 94 && new Array('GOAL','SAVE','POST','RED','YELLOW').includes(type)) {
            events.push({ min, side, type, player, text });
          }
        }
      });
      if (events.length >= 4 && events.filter(e => e.type === 'RED').length <= 1 && events.filter(e => e.type === 'GOAL').length <= 5) {
        return events;
      }
    }
  } catch (e) {}
  return null;
}

window.setMatchSpeed = spd => { m2dSpeed = spd; };
window.skipMatch2D = () => { if (!m2dState) return; const c = m2dState.activeClip; if (c) { if (c.phase < 3) applyLiveOutcome(c.hl, true); m2dState.activeClip = null; } while (m2dMin < m2dMaxMin) stepLiveMatch(true); };
function renderLiveRoster() {
  const box = $('liveRosterBox');
  if (!box || !m2dState) return;
  const st = m2dState;
  const mkCol = (list) => list.map(p => {
    const ic = p.red ? '🟥' : (p.yellow ? '🟨' : (p.goals > 0 ? `⚽${p.goals}` : ''));
    const rCol = p.rating >= 7.8 ? '#34d399' : (p.rating < 6.0 ? '#f87171' : '#e2e8f0');
    return `<div style="display:flex;justify-content:space-between;font-size:10px;padding:2px 0;opacity:${p.red?0.4:1};border-bottom:1px solid rgba(148,163,184,.1)">
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px;color:${p.red?'#ef4444':'#f8fafc'}">${p.num}. ${p.name} ${ic}</span>
      <span><b style="color:${rCol}">${p.rating.toFixed(1)}</b> <span style="color:#94a3b8;font-size:9px">%${Math.round(p.stam)}</span></span>
    </div>`;
  }).join('');
  box.innerHTML = `<div class="g2" style="gap:8px;background:var(--dark);padding:8px;border-radius:10px;border:1px solid var(--line)">
    <div><div style="font-size:10px;font-weight:800;color:${st.homeCol};margin-bottom:3px">${st.h.name}</div>${mkCol(st.hPl)}</div>
    <div><div style="font-size:10px;font-weight:800;color:${st.awayCol};margin-bottom:3px">${st.a.name}</div>${mkCol(st.aPl)}</div>
  </div>`;
}

function setHighlightView(isHighlight) {
  const cv = $('pitchCanvas'), rb = $('liveRosterBox');
  if (cv) cv.classList.toggle('hid', !isHighlight);
  if (rb) rb.classList.toggle('hid', isHighlight);
}

function startLiveMatch2D(homeTeam, awayTeam, userTid, onFinish, seed, script) {
  m2dRand = seededRandom(seed);
  const modal = $('matchModal');
  if (!modal) { if (onFinish) onFinish(null); return; }
  modal.classList.remove('hid');
  m2dMin = 0; m2dMaxMin = 92 + Math.floor(m2dRand() * 4); m2dSpeed = 1; m2dLastTick = performance.now();

  const homeCol = homeTeam.color || '#38bdf8';
  const awayCol = (!awayTeam.color || awayTeam.color === homeCol) ? '#f8fafc' : awayTeam.color;
  const refs = new Array(
    { name:"Cüneyt K. (Sert Hakem)", cardMod:1.3 },
    { name:"Fırat A. (Avantajcı)", cardMod:0.75 },
    { name:"Halil U. (VAR Titiz)", cardMod:1.0 }
  );
  const weathers = new Array("🌙 Gece Maçı • Açık Hava", "🌧️ Sağanak Yağmur • Kaygan Zemin", "💨 Sert Rüzgar • Zorlu Şartlar", "☀️ İdeal Futbol Havası");
  const ref = refs[Math.floor(m2dRand()*refs.length)];
  const weather = weathers[Math.floor(m2dRand()*weathers.length)];
  const fillPct = Math.min(100, Math.max(42, Math.round((homeTeam.morale || 70) + (m2dRand()*16 - 5))));

  const mkTeam = (team, isHome) => {
    const slots = new Array(
      new Array(24,135), new Array(95,38), new Array(95,100), new Array(95,170), new Array(95,232),
      new Array(185,55), new Array(185,135), new Array(185,215), new Array(285,40), new Array(295,135), new Array(285,230)
    );
    const sq = (team.squad || []).filter(p => p.tier === 'A' && !(p.injury > 0) && !(p.suspended > 0));
    const starters = sq.slice(0, 11), bench = sq.slice(11, 16);
    const players = slots.map((pt, i) => ({
      x: isHome ? pt[0] : 440 - pt[0], y: isHome ? pt[1] : 270 - pt[1],
      bx: isHome ? pt[0] : 440 - pt[0], by: isHome ? pt[1] : 270 - pt[1],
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
    h: homeTeam, a: awayTeam, homeCol, awayCol, sH: 0, sA: 0, onFinish, userSide, ref, weather, fillPct,
    hPl: hObj.players, aPl: aObj.players, hMeta: hObj, aMeta: aObj,
    aiScript: null, aiLoaded: false,
    ball: { x: 220, y: 135, trail: new Array() }, wall: new Array(),
    activeClip: null, holder: null, goalLog: new Array(), scorersH: new Array(), scorersA: new Array(),
    penalties: new Array(), pfdkFines: new Array(),
    mom: 50 + (hObj.pow - aObj.pow) * 0.4, possH: 50,
    shotsH: 0, shotsA: 0, onTargetH: 0, onTargetA: 0, cornersH: 0, cornersA: 0, foulsH: 0, foulsA: 0,
    cost: 0, netShake: 0, banner: `🎙️ ${weather} • Tribün Doluluğu: %${fillPct}`, finished: false
  };

  if ($('mPresActions')) $('mPresActions').classList.add('hid');
  if (!$('liveRosterBox') && $('pitchCanvas')) {
    const rb = document.createElement('div');
    rb.id = 'liveRosterBox';
    $('pitchCanvas').parentNode.insertBefore(rb, $('pitchCanvas'));
  }
  setHighlightView(false);
  renderLiveRoster();

  $('varAlert').classList.add('hid');
  $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:${homeCol};font-size:13.5px;font-weight:800">● ${homeTeam.name}</span>
    <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #334155">0 - 0</span>
    <span style="color:${awayCol};font-size:13.5px;font-weight:800">${awayTeam.name} ●</span>
  </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">${weather} • Doluluk: %${fillPct} • Hakem: ${ref.name}</div>`;
  $('mEventsLog').style.height = '115px';
  $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🏟️ <b>Maç Önü Atmosferi:</b> ${homeTeam.stdName || homeTeam.name+' Stadı'} (%${fillPct} dolu) • ${weather}</div>`;
  $('mClock').innerText = "0'";

  if (script && script.length) {
    m2dState.aiScript = script.map(e => ({ ...e, done: false }));
    m2dState.aiLoaded = true;
  }

  if (m2dAnim) cancelAnimationFrame(m2dAnim);
  const loop = (now) => {
    if (!m2dState) return;
    if (m2dState.activeClip) { updateActiveClip(); renderFM2D(); }
    else {
      const tickMs = m2dSpeed === 3 ? 45 : 135;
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
    <div style="background:rgba(16,185,129,.12);border:1px solid #10b981;border-radius:10px;padding:8px;margin-bottom:8px;text-align:center">
      <div style="font-size:10px;color:#34d399;font-weight:800">⭐ MAÇIN ADAMI (MVP)</div>
      <div style="font-size:14px;font-weight:900;margin-top:2px">${mvp.fullName} <span class="bdg bg-g">${mvp.rating.toFixed(1)}</span></div>
      <div style="font-size:10.5px;color:#cbd5e1">${mvp.team}</div>
    </div>
    <div style="font-size:11px;margin-bottom:8px;line-height:1.45">
      ${st.goalLog.length ? st.goalLog.map(g => `⚽ <b>${g.min}'</b> ${g.name} (${g.team} • ${g.tag})`).join('<br>') : '<span style="color:#94a3b8">Maçta gol sesi çıkmadı.</span>'}
      ${st.penalties.length ? '<br>' + st.penalties.map(pn => `🟥 <b>Disiplin Cezası:</b> ${pn.name} (${pn.team}) — ${pn.games} Maç Men (${pn.reason})`).join('<br>') : ''}
    </div>
    ${statRow('Topla Oynama (%)', pH, pA)}
    ${statRow('Toplam Şut', st.shotsH, st.shotsA)}
    ${statRow('İsabetli Şut', st.onTargetH, st.onTargetA)}
    ${statRow('Korner', st.cornersH, st.cornersA)}
    ${statRow('Faul', st.foulsH, st.foulsA)}
    <button class="btn" style="margin-top:8px" onclick="closeMatchReport()">✅ Raporu Kapat & Devam Et</button>`;
}

function handleTacticsAndSubs(isSkip) {
  const st = m2dState;
  st.hPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.5); });
  st.aPl.forEach((p, i) => { if (i > 0 && !p.red) p.stam = Math.max(35, p.stam - 0.5); });

  if (m2dMin === 45 && !isSkip) {
    $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">⏸️ <b>45' DEVRE ARASI:</b> İlk yarı ${st.h.name} ${st.sH} - ${st.sA} ${st.a.name} sona erdi. İki teknik direktör soyunma odasında taktik tahtasının başında!</div>` + $('mEventsLog').innerHTML;
  }

  const sides = new Array(
    new Array('H', st.h, st.hPl, st.hMeta, st.sH, st.sA, 1),
    new Array('A', st.a, st.aPl, st.aMeta, st.sA, st.sH, -1)
  );
  sides.forEach(item => {
    const side = item[0], tm = item[1], list = item[2], meta = item[3], myG = item[4], oppG = item[5], dir = item[6];
    const redCount = list.filter(p => p.red).length;
    if (redCount > 0 && !meta.tacticDone) {
      meta.tacticDone = true; st.mom -= dir * 8;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">🧠 <b>${m2dMin}' AI Hoca (${meta.coach.name}):</b> 10 kişi kalınca forveti orta sahaya çekip ${tm.name} takımını kompakt savunmaya aldı!</div>` + $('mEventsLog').innerHTML;
    }
    if (m2dMin === (side === 'H' ? 63 : 67) && myG < oppG && !meta.tacticDone) {
      meta.tacticDone = true; st.mom += dir * 11;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🔥 <b>${m2dMin}' AI Taktik Savaşı (${meta.coach.name}):</b> ${tm.name} geride olduğu için risk alıp ön alan baskısına geçti!</div>` + $('mEventsLog').innerHTML;
    }
    if (m2dMin === (side === 'H' ? 76 : 80) && myG > oppG && meta.coach.def >= 2 && !meta.tacticDone) {
      meta.tacticDone = true; st.mom += dir * 6;
      if (!isSkip) $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">🛡️ <b>${m2dMin}' AI Taktik Savaşı (${meta.coach.name}):</b> ${tm.name} skoru korumak için 5'li savunma bloğuna döndü!</div>` + $('mEventsLog').innerHTML;
    }
    const subMins = side === 'H' ? new Array(56, 69, 81) : new Array(60, 72, 84);
    if (subMins.includes(m2dMin) && meta.subsUsed < 3 && meta.bench.length > 0) {
      const subIn = meta.bench.shift();
      const tiredIdx = list.map((p, idx) => ({ p, idx })).filter(x => x.idx > 0 && !x.p.red).sort((a, b) => a.p.stam - b.p.stam)[0]?.idx;
      if (tiredIdx) {
        const outName = list[tiredIdx].name;
        list[tiredIdx].name = subIn.name.split(' ').pop();
        list[tiredIdx].fullName = subIn.name; list[tiredIdx].id = subIn.id;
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
  st.mom = Math.max(15, Math.min(85, st.mom + (m2dRand() * 14 - 7) + redShift * 0.15));
  st.possH = Math.max(30, Math.min(70, +(st.possH * 0.96 + st.mom * 0.04).toFixed(1)));
  if (!isSkip && $('momH')) {
    $('momH').style.width = `${Math.round(st.mom)}%`;
    $('momA').style.width = `${100 - Math.round(st.mom)}%`;
  }

  // AI Maç Senaryosu Varsa Dakikası Gelen Olayı Oynat
  const aiEv = (st.aiScript || new Array()).find(e => e.min === m2dMin && !e.done);
  if (aiEv) {
    aiEv.done = true;
    const isH = aiEv.side === 'H';
    const atkTeam = isH ? st.h : st.a, defTeam = isH ? st.a : st.h;
    const atkPl = isH ? st.hPl : st.aPl, defPl = isH ? st.aPl : st.hPl;
    const plObj = atkPl.find(p => !p.red && p.fullName.toLowerCase().includes(aiEv.player.toLowerCase().split(' ').pop())) || atkPl[9];

    if (aiEv.type === 'RED' || aiEv.type === 'YELLOW') {
      if (isH) st.foulsH++; else st.foulsA++;
      const off = atkPl.filter((p, i) => i > 0 && !p.red)[Math.floor(m2dRand()*5)] || plObj;
      if (aiEv.type === 'RED' || off.yellow) {
        off.red = true; off.rating = Math.max(4.0, off.rating - 0.8);
        st.mom += isH ? -14 : 14;
        st.penalties.push({ teamId: atkTeam.id, team: atkTeam.name, playerId: off.id, name: off.fullName, games: 2, reason: "Direkt Kırmızı Kart" });
        if (!isSkip) { renderLiveRoster(); $('mEventsLog').innerHTML = `<div class="log" style="color:#ef4444">🟥 <b>${m2dMin}' KIRMIZI KART!</b> ${aiEv.text} (${off.fullName} • 2 maç ceza)</div>` + $('mEventsLog').innerHTML; }
      } else {
        off.yellow = true;
        if (!isSkip) { renderLiveRoster(); $('mEventsLog').innerHTML = `<div class="log" style="color:#fbbf24">🟨 <b>${m2dMin}' Sarı Kart:</b> ${aiEv.text}</div>` + $('mEventsLog').innerHTML; }
      }
      if (m2dMin >= m2dMaxMin) showPostMatchReport();
      return;
    }

    if (isH) st.shotsH++; else st.shotsA++;
    if (aiEv.type !== 'POST') { if (isH) st.onTargetH++; else st.onTargetA++; }
    const styles = new Array('WING', 'THROUGH', 'COUNTER', 'DRIBBLE');
    const hl = { min: m2dMin, side: aiEv.side, outcome: aiEv.type, scorer: plObj.fullName, scorerObj: plObj, gkObj: defPl[0], style: styles[Math.floor(m2dRand()*styles.length)], aiText: aiEv.text };
    if (isSkip) applyLiveOutcome(hl, true);
    else { launchAttackClip(hl); return; }
  }

  // AI Senaryosu Henüz Gelmediyse veya Yedek Motor Devredeyse
  if (!st.aiLoaded) {
    const roll = m2dRand();
    const isHomeAtk = m2dRand() * 100 < st.mom;
    const side = isHomeAtk ? 'H' : 'A';
    const atkPl = isHomeAtk ? st.hPl : st.aPl, defPl = isHomeAtk ? st.aPl : st.hPl;
    if (roll > 0.90) {
      if (isHomeAtk) st.shotsH++; else st.shotsA++;
      const powDiff = (isHomeAtk ? (st.hMeta.pow - st.aMeta.pow) : (st.aMeta.pow - st.hMeta.pow)) * 0.004;
      const baseGoal = Math.max(0.14, Math.min(0.38, 0.22 + powDiff));
      const rOut = m2dRand();
      const outcome = rOut < baseGoal ? 'GOAL' : (rOut < baseGoal + 0.14 ? 'POST' : 'SAVE');
      if (outcome !== 'POST') { if (isHomeAtk) st.onTargetH++; else st.onTargetA++; }
      const cand = atkPl.filter((p, idx) => idx > 0 && !p.red && p.num > 4);
      const scorerObj = cand[Math.floor(m2dRand() * cand.length)] || atkPl[9];
      const hl = { min: m2dMin, side, outcome, scorer: scorerObj.fullName, scorerObj, gkObj: defPl[0], style: 'THROUGH' };
      if (isSkip) applyLiveOutcome(hl, true);
      else { launchAttackClip(hl); return; }
    }
  }

  if (m2dMin >= m2dMaxMin) showPostMatchReport();
}
function applyLiveOutcome(hl, isSkip) {
  const st = m2dState, tName = hl.side === 'H' ? st.h.name : st.a.name;
  const tagMap = { WING:'Kanat Ortası', THROUGH:'Ara Pası', COUNTER:'Kontratak', DRIBBLE:'Çalım & Plase' };
  const tag = tagMap[hl.style] || 'Organize Akın';

  if (hl.outcome === 'GOAL') {
    if (hl.side === 'H') { st.sH++; st.scorersH.push(hl.scorer); }
    else { st.sA++; st.scorersA.push(hl.scorer); }
    if (hl.scorerObj) { hl.scorerObj.goals++; hl.scorerObj.rating = Math.min(9.9, hl.scorerObj.rating + 1.15); }
    st.goalLog.push({ min: hl.min, name: hl.scorer, side: hl.side, team: tName, tag });
    st.netShake = 22;
    if (!isSkip) renderLiveRoster();
    $('mScoreBoard').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <span style="color:${st.homeCol};font-size:13.5px;font-weight:800">● ${st.h.name}</span>
      <span style="font-size:20px;background:#070d19;padding:3px 14px;border-radius:8px;border:1px solid #34d399">${st.sH} - ${st.sA}</span>
      <span style="color:${st.awayCol};font-size:13.5px;font-weight:800">${st.a.name} ●</span>
    </div><div id="mSubStat" style="font-size:10px;color:#94a3b8;margin-top:4px">${st.weather} • Doluluk: %${st.fillPct} • Hakem: ${st.ref.name}</div>`;
    if (!isSkip) {
      const msg = hl.aiText || `⚽ ${hl.min}' GOOOL! ${tName} — ${hl.scorer} (${tag}) ağları sarstı!`;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#34d399">🎙️ <b>${hl.min}' AI Spiker:</b> ${msg}</div>` + $('mEventsLog').innerHTML;
    }
  } else if (hl.outcome === 'POST') {
    if (hl.scorerObj) hl.scorerObj.rating = Math.min(9.9, hl.scorerObj.rating + 0.25);
    if (!isSkip) {
      renderLiveRoster();
      const msg = hl.aiText || `💥 ${hl.min}' DİREKTEN DÖNDÜ! ${tName} (${hl.scorer}) muhteşem vurdu, top üst direkten döndü!`;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#f59e0b">🎙️ <b>${hl.min}' AI Spiker:</b> ${msg}</div>` + $('mEventsLog').innerHTML;
    }
  } else {
    if (hl.gkObj) hl.gkObj.rating = Math.min(9.9, hl.gkObj.rating + 0.45);
    if (!isSkip) {
      renderLiveRoster();
      const msg = hl.aiText || `🧤 ${hl.min}' Panter Kurtarış! ${tName} (${hl.scorer}) şutunu kaleci ${hl.gkObj?.name||''} parmak uçlarıyla çıkardı!`;
      $('mEventsLog').innerHTML = `<div class="log" style="color:#38bdf8">🎙️ <b>${hl.min}' AI Spiker:</b> ${msg}</div>` + $('mEventsLog').innerHTML;
    }
  }
}

function launchAttackClip(hl) {
  setHighlightView(true);
  const st = m2dState, isH = hl.side === 'H';
  const atk = isH ? st.hPl : st.aPl, def = isH ? st.aPl : st.hPl;
  const dir = isH ? 1 : -1, goalX = isH ? 426 : 14;
  const dm = atk[5], mid = atk[6], winger = atk[8], striker = atk[9], gk = def[0];
  striker.name = hl.scorer.split(' ').pop();

  const startX = 220 - dir * 65;
  dm.x = startX; dm.y = 140;
  mid.x = startX + dir * 40; mid.y = 115;
  winger.x = startX + dir * 75; winger.y = hl.style === 'WING' ? 42 : 165;
  striker.x = startX + dir * 95; striker.y = 138;
  def[1].x = goalX - dir * 65; def[1].y = 85;
  def[2].x = goalX - dir * 50; def[2].y = 135;
  def[3].x = goalX - dir * 65; def[3].y = 185;
  gk.x = isH ? 416 : 24; gk.y = 135;

  st.holder = dm;
  st.ball.x = dm.x; st.ball.y = dm.y; st.ball.trail = new Array();
  st.banner = `🎥 CANLI ATAK: ${isH ? st.h.name : st.a.name} (${hl.scorer})`;
  st.activeClip = { hl, phase: 0, timer: 0, dm, mid, winger, striker, gk, def, goalX, dir };
}

function updateActiveClip() {
  const st = m2dState, cl = st.activeClip;
  if (!cl) return;
  cl.timer++;
  const { dm, mid, winger, striker, gk, def, goalX, dir, hl } = cl;

  def[1].x += ((striker.x - dir * 14) - def[1].x) * 0.06; def[1].y += ((striker.y - 12) - def[1].y) * 0.06;
  def[2].x += ((st.ball.x + dir * 16) - def[2].x) * 0.05; def[2].y += (st.ball.y - def[2].y) * 0.05;

  if (cl.phase === 0) {
    dm.x += dir * 1.4; mid.x += dir * 1.8; winger.x += dir * 2.1; striker.x += dir * 1.8;
    st.ball.x += (mid.x - st.ball.x) * 0.22; st.ball.y += (mid.y - st.ball.y) * 0.22;
    if (cl.timer >= 18) { cl.phase = 1; cl.timer = 0; st.holder = winger; }
  } else if (cl.phase === 1) {
    winger.x += dir * 2.2; striker.x += dir * 1.9; striker.y += (135 - striker.y) * 0.08;
    st.ball.x += (winger.x - st.ball.x) * 0.24; st.ball.y += (winger.y - st.ball.y) * 0.24;
    if (cl.timer >= 20) { cl.phase = 2; cl.timer = 0; st.holder = striker; }
  } else if (cl.phase === 2) {
    striker.x += dir * 1.3;
    st.ball.x += (striker.x - st.ball.x) * 0.28; st.ball.y += (striker.y - st.ball.y) * 0.28;
    if (cl.timer >= 14) {
      cl.phase = 3; cl.timer = 0;
      cl.shotTargetY = hl.outcome === 'GOAL' ? (118 + Math.random()*34) : (hl.outcome === 'POST' ? 112 : 135);
      st.banner = `⚡ AĞIR ÇEKİM: ${hl.scorer} ŞUTUNU ÇEKTİ!`;
      applyLiveOutcome(hl, false);
    }
  } else if (cl.phase === 3) {
    const tx = hl.outcome === 'GOAL' ? (goalX + dir * 6) : (hl.outcome === 'POST' ? (goalX - dir * 18) : (gk.x - dir * 4));
    st.ball.x += (tx - st.ball.x) * 0.16;
    st.ball.y += (cl.shotTargetY - st.ball.y) * 0.16;
    gk.y += ((hl.outcome === 'GOAL' ? (270 - cl.shotTargetY) : cl.shotTargetY) - gk.y) * 0.14;
    if (hl.outcome === 'GOAL' && cl.timer > 14) {
      striker.x += (goalX - dir * 12 - striker.x) * 0.12;
      striker.y += (24 - striker.y) * 0.12;
      st.banner = `🎉 GOOOL SEVİNCİ! ${hl.scorer} KÖŞE GÖNDERİNE KOŞUYOR!`;
    }
    if (cl.timer >= 42) {
      st.activeClip = null;
      st.hPl.forEach(p => { p.x = p.bx; p.y = p.by; }); st.aPl.forEach(p => { p.x = p.bx; p.y = p.by; });
      st.ball.x = 220; st.ball.y = 135; st.ball.trail = new Array();
      setHighlightView(false); renderLiveRoster();
      if (m2dMin >= m2dMaxMin) showPostMatchReport();
    }
  }
  st.ball.trail.push({ x: st.ball.x, y: st.ball.y });
  if (st.ball.trail.length > 10) st.ball.trail.shift();
}

function renderFM2D() {
  const cv = $('pitchCanvas');
  if (!cv || !m2dState || cv.classList.contains('hid')) return;
  const ctx = cv.getContext('2d'), st = m2dState;
  ctx.clearRect(0, 0, 440, 270);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 === 0 ? '#166534' : '#15803d'; ctx.fillRect(i * (440/12), 0, (440/12) + 1, 270); }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.strokeRect(14, 12, 412, 246);
  ctx.beginPath(); ctx.moveTo(220, 12); ctx.lineTo(220, 258); ctx.stroke();
  ctx.beginPath(); ctx.arc(220, 135, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(14, 72, 54, 126); ctx.strokeRect(372, 72, 54, 126);
  const shake = st.netShake > 0 ? Math.sin(st.netShake * 1.5) * 3 : 0; if (st.netShake > 0) st.netShake--;
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(4 + shake, 112, 10, 46); ctx.fillRect(426 + shake, 112, 10, 46);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(4 + shake, 112, 10, 46); ctx.strokeRect(426 + shake, 112, 10, 46);
  const drawPlayers = (list, col) => {
    list.forEach((p, i) => {
      if (p.red) return;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 7.5, 3, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 8.5, 0, Math.PI * 2); ctx.fillStyle = i === 0 ? '#f59e0b' : col; ctx.fill();
      ctx.strokeStyle = st.holder === p ? '#fef08a' : (p.yellow ? '#facc15' : '#0f172a'); ctx.lineWidth = st.holder === p ? 2.5 : 1.5; ctx.stroke();
      ctx.fillStyle = col === '#f8fafc' ? '#0f172a' : '#ffffff'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.num, p.x, p.y + 3);
      if (st.holder === p || i === 9 || i === 8 || i === 6) { ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.fillRect(p.x - 24, p.y - 20, 48, 10); ctx.fillStyle = '#fef08a'; ctx.font = 'bold 7.5px sans-serif'; ctx.fillText(p.name, p.x, p.y - 12.5); }
    });
  };
  drawPlayers(st.hPl, st.homeCol); drawPlayers(st.aPl, st.awayCol);
  st.ball.trail.forEach((pt, idx) => { ctx.beginPath(); ctx.arc(pt.x, pt.y, (idx + 1) * 0.5, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${(idx + 1) * 0.06})`; ctx.fill(); });
  ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 4.5, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = 'rgba(7,13,25,0.88)'; ctx.fillRect(14, 240, 412, 18); ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.banner, 220, 252);
}

// Maçı ekranda oynatmadan sonucunu hesaplar (kurucu kullanır)
function simulateLiveMatch(home, away, seed, script) {
  let result = null;
  startLiveMatch2D(home, away, null, r => { result = r; }, seed, script);
  skipMatch2D();
  closeMatchReport();
  return result;
}
