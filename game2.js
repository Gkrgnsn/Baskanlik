window.setSubTab = t => {
  subTab = t;
  ['A','RES','U19'].forEach(x => { if ($('sub'+x)) $('sub'+x).className = (x === t) ? 'btn r-btn' : 'btn r-btn b-sec'; });
  render();
};

window.setLeagueTab = t => {
  lTab = t;
  $('lSubTab').className = t==='tab' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('lSubStats').className = t==='stats' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('lSubScout').className = t==='scout' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('leagueTabBox').classList.toggle('hid', t!=='tab');
  $('leagueStatsBox').classList.toggle('hid', t!=='stats');
  $('leagueScoutBox').classList.toggle('hid', t!=='scout');
  render();
};

window.adjBid = (pid, delta) => {
  bidAdj[pid] = Math.max(-5, Math.min(15, (bidAdj[pid] || 0) + delta));
  render();
};

function render() {
  if (!data?.users?.[user]) return;
  const myTeamId = data.users[user].teamId;
  if (!myTeamId) {
    $('pickBox').classList.remove('hid'); $('gameBox').classList.add('hid'); $('bTabs').classList.add('hid');
    $('teamGrid').innerHTML = Object.values(data.teams || {}).map(t => {
      const taken = !!t.owner;
      return `<div class="team-card ${taken?'taken':''}" onclick="${taken?'':`pickTeam('${t.id}')`}">
        <div style="margin-bottom:6px">${getCrest(t, 44)}</div>
        <div style="font-weight:800;font-size:13.5px;color:${t.color}">${t.name}</div>
        <div style="font-size:11px;color:var(--mut);margin-top:4px">${taken ? '🔒 Başkan: ' + t.owner : '❓ Güç: ??? • Bütçe: ???'}</div>
      </div>`;
    }).join('');
    return;
  }
  $('pickBox').classList.add('hid'); $('gameBox').classList.remove('hid'); $('bTabs').classList.remove('hid');
  const me = data.teams[myTeamId], mc = getC(me.coachId), st = me.staff || {scout:1,finance:1,medical:1,youth:1};
  const pow = getPower(me);
  $('dRoom').innerText = 'ODA: ' + room; $('dWeek').innerText = 'HAFTA ' + data.week;
  $('dClub').innerHTML = `<div style="display:flex;align-items:center;gap:8px">${getCrest(me, 32)}<span>${me.name}</span></div>`;
  $('dClub').style.color = me.color; $('dPres').innerText = `Başkan: ${user} • ${mc.name}`;
  const loanPay = (me.loanWeeks || 0) > 0 ? 2.2 : 0;
  const cf = +(cash(me) - loanPay).toFixed(1);
  $('dCash').innerText = (cf>=0?'+':'') + cf + ' M€'; $('dCash').style.color = cf>=0?'var(--grn)':'var(--red)';
  $('sBud').innerText = me.budget.toFixed(1)+'M'; $('sBud').style.color = me.budget < 0 ? 'var(--red)' : 'var(--grn)';
  $('sPow').innerText = pow; $('sMor').innerText = '%'+me.morale; $('sStd').innerText = (me.stadium/1000)+'B';
  const sorted = Object.values(data.teams).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
  const myRank = sorted.findIndex(x => x.id === me.id) + 1;
  const topScorer = [...(me.squad||[])].sort((a,b)=>(b.goals||0)-(a.goals||0))[0];
  $('homeSummaryBox').innerHTML = `<h3>🏠 Başkanlık Özeti</h3>
    <div class="g2" style="margin-top:6px">
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Lig Sıralaması</div><div style="font-size:16px;font-weight:800;color:var(--wrn)">${myRank}. Sıra (${me.pts} P)</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Hoca Güveni</div><div style="font-size:16px;font-weight:800;color:var(--grn)">%${me.trust??75}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Takımın Golcüsü</div><div style="font-size:12.5px;font-weight:700">${topScorer?`${topScorer.name} (${topScorer.goals||0}G)`:'-'}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Kadro Büyüklüğü</div><div style="font-size:12.5px;font-weight:700">${(me.squad||[]).length} Oyuncu</div></div>
    </div>`;

  $('pressBox').innerHTML = `<h3>🎙️ Haftalık Basın Toplantısı</h3>` + PRESS_OPTS.map(pr => `
    <div class="row"><div><b>${pr.label}</b><div style="font-size:11px;color:var(--mut)">${pr.desc}</div></div>
    <button class="btn r-btn ${(me.press||'calm')===pr.id?'':'b-sec'}" ${me.ready?'disabled':''} onclick="setPress('${pr.id}')">${(me.press||'calm')===pr.id?'Seçili':'Seç'}</button></div>`).join('');

  $('museumBox').innerHTML = `<h3>🏆 Kulüp Müzesi & Ödüller</h3><div style="font-size:12px;color:#cbd5e1">${(me.trophies&&me.trophies.length)?me.trophies.join('<br>'):'Henüz müzede kupa veya bireysel ödül yok.'}</div>`;

  const dilBox = $('dilemmaBox');
  if (me.activeDilemma && dilBox) {
    const d = DILEMMAS.find(x => x.id === me.activeDilemma);
    if (d && (!d.canTrigger || d.canTrigger(me))) {
      dilBox.classList.remove('hid');
      dilBox.innerHTML = `<div style="font-weight:800;color:var(--wrn);font-size:14px;margin-bottom:4px">⚡ ACİL BAŞKANLIK KARARI</div>
        <div style="font-weight:700;font-size:13.5px;margin-bottom:4px">${d.title}</div>
        <div style="font-size:12px;color:#e2e8f0;margin-bottom:8px">${d.getDesc(me)}</div>
        <div class="g2">
          <button class="btn" style="margin:0;font-size:11px" ${me.ready?'disabled':''} onclick="resolveDil(true)">✅ ${d.yesText}</button>
          <button class="btn b-red" style="margin:0;font-size:11px" ${me.ready?'disabled':''} onclick="resolveDil(false)">❌ ${d.noText}</button>
        </div>`;
    } else dilBox.classList.add('hid');
  } else if (dilBox) dilBox.classList.add('hid');

  const myOffers = (data.offers || []).filter(o => o.toTeam === me.id);
  const offBox = $('offerInbox');
  if (myOffers.length && offBox) {
    offBox.classList.remove('hid');
    offBox.innerHTML = `<div style="font-weight:800;color:var(--blu);font-size:14px;margin-bottom:6px">📩 GELEN TRANSFER TEKLİFLERİ</div>` +
      myOffers.map(o => `<div class="row"><div><b>${o.playerName}</b> (${o.playerOvr})<div style="font-size:11px;color:var(--mut)">Teklif Eden: ${o.fromName} • <b>${o.amount} M€</b></div></div>
      <div style="display:flex;gap:4px"><button class="btn r-btn" ${me.ready?'disabled':''} onclick="ansOffer('${o.id}',true)">Sat</button><button class="btn r-btn b-red" ${me.ready?'disabled':''} onclick="ansOffer('${o.id}',false)">Red</button></div></div>`).join('');
  } else if (offBox) offBox.classList.add('hid');

  if ($('intelBox')) $('intelBox').innerHTML = `<h3>📋 Haftalık İstihbarat & Soyunma Odası</h3><div style="font-size:12px;color:#cbd5e1;line-height:1.45">${buildIntelReport(me)}</div>`;

  const spBox = $('sponsorBox');
  if (spBox) {
    if (!me.sponsor) {
      spBox.innerHTML = `<h3>🤝 Ana Forma Sponsoru (Peşin Nakit)</h3>` +
        SPONSORS.map(s => `<div class="row"><div><b>${s.name}</b><div style="font-size:11px;color:var(--mut)">${s.desc}</div></div>
        <button class="btn r-btn b-blu" ${me.ready?'disabled':''} onclick="signSponsor('${s.id}')">+${s.advance} M€</button></div>`).join('');
    } else {
      const sp = SPONSORS.find(x => x.id === me.sponsor);
      spBox.innerHTML = `<h3>🤝 Aktif Sponsor: <span style="color:var(--blu)">${sp ? sp.name : ''}</span></h3><div style="font-size:11px;color:var(--mut)">${sp ? sp.desc : ''}</div>`;
    }
  }

  const lw = me.loanWeeks || 0;
  if ($('bankBox')) $('bankBox').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
    <div><b>🏦 Kulüp Bankası</b><div style="font-size:11px;color:var(--mut)">${lw > 0 ? `Kalan ${lw} hafta (-2.2 M€/hf)` : 'Kasa -20 M€ altı = Kayyum (-6 Puan)'}</div></div>
    <button class="btn r-btn b-wrn" ${(lw > 0 || me.ready)?'disabled':''} onclick="takeLoan()">${lw > 0 ? 'Borçlu' : '+15 M€ Kredi'}</button>
  </div>`;

  $('bStd').disabled = me.budget<8||me.ready; $('bFac').disabled = me.budget<10||me.ready;
  $('selTck').value = me.ticket||'normal'; $('selTck').disabled = me.ready;
  $('bRdy').innerText = me.ready ? '⏳ Bekleniyor (İptal Et)' : '✅ Kararlarım Tamam (Hazırım)';
  $('bRdy').className = me.ready ? 'btn b-sec' : 'btn b-wrn';
  const humans = Object.values(data.teams).filter(t=>!t.isBot);
  $('rdyTxt').innerText = `Hazır Başkanlar: ${humans.filter(x=>x.ready).length} / ${humans.length}`;
  $('bSim').classList.toggle('hid', data.hostUser !== user);
  if ($('pitchBox') && typeof renderPitch === 'function') $('pitchBox').innerHTML = renderPitch(me, mc);

  const disc = 1 - ((st.scout - 1) * 0.08);
  $('scoutHint').innerText = `Scout Sv.${st.scout}: ${st.scout >= 3 ? 'FM özellikleri ve karakterler açık!' : 'Gizli karakterleri görmek için Scout seviyesini 3 yap!'}`;
  $('marketList').innerHTML = (data.market || []).map((m, idx) => {
    const pCost = +(m.val * disc).toFixed(1), s = m.stats || {};
    const persTxt = st.scout >= 3 ? `<span class="bdg bg-p">${m.pers}</span> <span class="bdg">Pot:${m.pot}</span> <span class="bdg">Hız:${s.pac||70} Şut:${s.sho||70} Pas:${s.pas||70}</span>` : `<span class="bdg">❓ Detaylar Gizli</span>`;
    return `<div class="row"><div><b>${m.nat||'🇹🇷'} ${m.name}</b> <span class="bdg bg-b">${m.pos} • ${m.ovr}</span> <span style="font-size:10px;color:var(--mut)">(${m.age}y • ${m.foot||'Sağ'})</span><div style="margin-top:3px">${persTxt}</div></div>
    <button class="btn r-btn" ${me.budget<pCost||me.ready?'disabled':''} onclick="buyPl(${idx},${pCost})">${pCost} M€</button></div>`;
  }).join('');

  const filteredSq = (me.squad || []).map((p, origIdx) => ({...p, origIdx})).filter(p => p.tier === subTab);
  const aCount = (me.squad || []).filter(p => p.tier === 'A').length;
  $('squadList').innerHTML = filteredSq.map(p => {
    const rel = getCoachRel(mc, p), s = p.stats || {};
    const fTxt = (p.form||0) > 0 ? `<span class="bdg bg-g">🔥 +${p.form}</span>` : ((p.form||0) < 0 ? `<span class="bdg bg-r">❄️ ${p.form}</span>` : '');
    const injTxt = (p.injury||0) > 0 ? `<span class="bdg bg-r">🏥 Sakat (${p.injury}hf)</span>` : '';
    const cLeft = p.contract ?? 2;
    const cBadge = cLeft <= 1 ? `<span class="bdg bg-r">⏳ Son ${cLeft} Yıl!</span>` : `<span class="bdg">${cLeft} Yıl</span>`;
    const renewCost = +(p.ovr * 0.035).toFixed(1);
    const renewBtn = (subTab === 'A' && cLeft <= 1) ? `<button class="btn r-btn b-wrn" style="margin-right:4px" ${(me.budget<renewCost||me.ready)?'disabled':''} onclick="renewPl(${p.origIdx},${renewCost})">Uzat (-${renewCost}M)</button>` : '';
    const actBtn = subTab === 'A'
      ? `<div style="display:flex;align-items:center">${renewBtn}<button class="btn r-btn b-red" ${(aCount<=11||me.ready)?'disabled':''} onclick="sellPl(${p.origIdx})">Sat +${p.val}M</button></div>`
      : `<button class="btn r-btn b-blu" ${me.ready?'disabled':''} onclick="promotePl(${p.origIdx})">A Takıma Al</button>`;
    return `<div class="row"><div style="flex:1;padding-right:6px"><b>${p.nat||'🇹🇷'} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span> ${fTxt} ${injTxt}
      <div style="font-size:10px;color:var(--mut);margin-top:2px">${p.age}y • ${p.foot||'Sağ'} Ayak • ${p.goals||0}G ${p.assists||0}A • ${p.joined||'2025 Yazı'}</div>
      <div style="font-size:9.5px;color:#94a3b8;margin-top:2px">Hız:${s.pac||70} Şut:${s.sho||70} Pas:${s.pas||70} Def:${s.def||70} Fiz:${s.phy||70} Men:${s.men||70}</div>
      <div style="margin-top:3px"><span class="bdg bg-p">${p.pers}</span> <span class="${rel.cls}">${rel.label}</span> ${cBadge}</div></div>${actBtn}</div>`;
  }).join('') || '<div style="font-size:12px;color:var(--mut);padding:8px 0">Bu kategoride oyuncu kalmadı.</div>';

  const tr = me.trust ?? 75;
  $('curC').innerHTML = `<div class="cbox" style="border-color:var(--grn)"><div style="display:flex;justify-content:space-between"><b>${mc.nat||''} ${mc.name}</b><span class="bdg bg-w">Maaş: ${mc.sal}M€</span></div><div style="font-size:11.5px;color:var(--blu);margin:2px 0">${mc.style} • ${mc.trait}</div><div style="font-size:11.5px;color:#cbd5e1;margin:4px 0">${mc.desc}</div><span class="bdg bg-b">Hücum ${mc.atk>=0?'+'+mc.atk:mc.atk}</span> <span class="bdg bg-g">Savunma ${mc.def>=0?'+'+mc.def:mc.def}</span> <span class="bdg bg-r">Tazminat ${mc.sev}M€</span><div style="font-size:11px;margin-top:8px;display:flex;justify-content:space-between"><span>Yönetim Güveni</span><span>%${tr}</span></div><div class="bar"><div class="fill" style="width:${tr}%;background:${tr<40?'var(--red)':'var(--grn)'}"></div></div></div>`;

  const takenCoachIds = new Set(Object.values(data.teams).map(t => t.coachId));
  $('cList').innerHTML = COACHES.filter(c=>c.id!==mc.id).map(c => {
    const isTaken = takenCoachIds.has(c.id);
    const holder = isTaken ? Object.values(data.teams).find(t => t.coachId === c.id) : null;
    const tot = +(c.fee+mc.sev).toFixed(1);
    return `<div class="cbox" style="${isTaken?'opacity:0.55':''}"><div style="display:flex;justify-content:space-between"><b>${c.nat||''} ${c.name}</b><span class="bdg">${isTaken ? '🔒 ' + holder.name : 'Maaş: ' + c.sal + 'M€'}</span></div><div style="font-size:11px;color:var(--blu)">${c.style} • ${c.trait}</div><div style="font-size:11px;color:var(--mut);margin:4px 0">${c.desc}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:11px">${isTaken?'Sözleşmeli Teknik Direktör':`İmza ${c.fee}M + Tazm. ${mc.sev}M`}</span><button class="btn r-btn b-blu" ${isTaken||me.budget<tot||me.ready?'disabled':''} onclick="hireC('${c.id}')">${isTaken?'Dolu':`Anlaş (${tot}M€)`}</button></div></div>`;
  }).join('');
  $('sList').innerHTML = STAFFS.map(s => {
    const lv = st[s.k]||1, cst = +(s.c*lv).toFixed(1), max = lv>=5;
    return `<div class="row"><div><b>${s.t} <span class="bdg bg-g">Sv.${lv}/5</span></b><div style="font-size:11px;color:var(--mut)">${s.d}</div></div><button class="btn r-btn" ${!max&&me.budget>=cst&&!me.ready?'':'disabled'} onclick="upS('${s.k}',${cst})">${max?'MAKS':cst+' M€'}</button></div>`;
  }).join('');

  $('stBody').innerHTML = sorted.map((t,i)=>`<tr><td>${i+1}</td><td><div style="display:flex;align-items:center;gap:6px">${getCrest(t, 22)}<div><b style="color:${t.color}">${t.name}</b> ${!t.isBot&&t.ready?'✅':''}<br><span style="font-size:10px;color:var(--mut)">${t.owner ? '👤 '+t.owner : '🤖 BOT'} • Güç:${getPower(t)}</span></div></div></td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('');

  const allPl = [];
  Object.values(data.teams).forEach(t => (t.squad||[]).forEach(p => allPl.push({...p, teamName:t.name, teamColor:t.color, teamId:t.id, isBot:t.isBot})));
  const topG = [...allPl].sort((a,b)=>(b.goals||0)-(a.goals||0)).slice(0,8);
  const topA = [...allPl].sort((a,b)=>(b.assists||0)-(a.assists||0)).slice(0,8);
  $('leagueStatsBox').innerHTML = `<h4 style="margin:6px 0">👟 Gol Krallığı (Altın Ayakkabı)</h4><table><thead><tr><th>#</th><th>Oyuncu</th><th>Kulüp</th><th>Gol</th></tr></thead><tbody>` +
    topG.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td style="color:${p.teamColor}">${p.teamName}</td><td><b>${p.goals||0}</b></td></tr>`).join('') +
    `</tbody></table><h4 style="margin:12px 0 6px 0">🎯 Asist Krallığı</h4><table><thead><tr><th>#</th><th>Oyuncu</th><th>Kulüp</th><th>Asist</th></tr></thead><tbody>` +
    topA.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td style="color:${p.teamColor}">${p.teamName}</td><td><b>${p.assists||0}</b></td></tr>`).join('') + `</tbody></table>`;

  const targets = allPl.filter(p => p.teamId !== me.id && p.tier === 'A').sort((a,b)=>b.ovr-a.ovr).slice(0,18);
  $('leagueScoutBox').innerHTML = `<p style="font-size:11px;color:var(--mut)">Hem insan başkanların hem de BOT kulüplerin yıldızlarına pazarlıkla teklif gönder:</p>` +
    targets.map(p => {
      const baseVal = p.val;
      const adj = bidAdj[p.id] || 0;
      const bid = Math.max(1, +(baseVal + adj).toFixed(1));
      const tag = p.isBot ? '🤖 BOT' : '👤 Başkan';
      return `<div class="row"><div style="flex:1;padding-right:4px"><b>${p.nat||''} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span>
        <div style="font-size:10px;color:${p.teamColor}">${p.teamName} (${tag}) • Değer: ${baseVal}M€</div></div>
        <div style="display:flex;align-items:center;gap:3px">
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',-1)">-</button>
          <button class="btn r-btn b-blu" ${me.budget<bid||me.ready?'disabled':''} onclick="sendOffer('${p.teamId}','${p.id}',${bid})">${bid}M€</button>
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',1)">+</button>
        </div></div>`;
    }).join('');

  $('nBox').innerHTML = (data.news||[]).map(n=>`<div class="log">${n}</div>`).join('');
}
window.pickTeam = async tid => {
  const t = data.teams[tid]; if (t.owner) return alert("Bu kulüp alındı!");
  const randDil = Math.random() < 0.7 ? pickRandomDilemma(t) : null;
  await dbPatch(`rooms_v18/${room}/teams/${tid}`, { owner:user, isBot:false, ready:false, activeDilemma:randDil });
  await dbPatch(`rooms_v18/${room}/users/${user}`, { teamId:tid });
  const n = data.news || []; n.unshift(`✍️ ${user}, ${t.name} kulübünün yeni başkanı oldu! (Kasa: ${t.budget} M€)`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

const myTid = () => data.users[user].teamId;
window.setPress = async pr => { await dbPatch(`rooms_v18/${room}/teams/${myTid()}`, { press: pr }); refresh(); };

window.sendOffer = async (toTid, plId, amount) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const targetT = JSON.parse(JSON.stringify(data.teams[toTid]));
  const plIdx = (targetT?.squad || []).findIndex(x => x.id === plId);
  if (plIdx === -1 || me.budget < amount) return;
  const pl = targetT.squad[plIdx];
  const n = data.news || [];

  // HEDEF KULÜP BOT İSE ANINDA PAZARLIK CEVABI VERİR
  if (targetT.isBot) {
    const aCount = (targetT.squad || []).filter(x => x.tier === 'A').length;
    const minAccept = +(pl.val * (pl.pers === 'Aidiyetli' ? 1.25 : 1.05)).toFixed(1);
    if (aCount <= 11) return alert(`${targetT.name} kadrosunda yeterli oyuncu olmadığı için satışı reddetti!`);
    if (amount >= minAccept) {
      targetT.squad.splice(plIdx, 1);
      pl.joined = `Hafta ${data.week}`; pl.contract = 3;
      me.squad.push(pl);
      me.budget = +(me.budget - amount).toFixed(1);
      targetT.budget = +(targetT.budget + amount).toFixed(1);
      n.unshift(`🤝 PAZARLIK TAMAM: ${me.name}, ${targetT.name} yıldızı ${pl.name} (${pl.ovr}) için ${amount} M€ ödedi!`);
      await dbPatch(`rooms_v18/${room}/teams/${me.id}`, me);
      await dbPatch(`rooms_v18/${room}/teams/${targetT.id}`, targetT);
      await dbPatch(`rooms_v18/${room}`, { news: n.slice(0,45) });
      alert(`✅ ${targetT.name} teklifini kabul etti! ${pl.name} takımına katıldı.`);
      refresh();
    } else {
      alert(`❌ ${targetT.name} teklifini reddetti! En az ${minAccept} M€ istiyorlar.`);
    }
    return;
  }

  // HEDEF KULÜP İNSAN BAŞKAN İSE TEKLİF KUTUSUNA DÜŞER
  const offers = data.offers || [];
  offers.push({ id:"off_"+Date.now(), fromTeam:me.id, fromName:me.name, toTeam:toTid, playerId:plId, playerName:pl.name, playerOvr:pl.ovr, amount });
  await dbPatch(`rooms_v18/${room}`, { offers });
  alert(`📩 ${targetT.name} başkanına ${pl.name} için ${amount} M€ teklif gönderildi!`); refresh();
};

window.ansOffer = async (offId, accept) => {
  const offers = data.offers || [], off = offers.find(x => x.id === offId);
  const rest = offers.filter(x => x.id !== offId);
  if (!off) return;
  const seller = JSON.parse(JSON.stringify(data.teams[off.toTeam]));
  const buyer = JSON.parse(JSON.stringify(data.teams[off.fromTeam]));
  const plIdx = (seller.squad || []).findIndex(x => x.id === off.playerId);
  const n = data.news || [];
  if (accept && plIdx > -1 && buyer.budget >= off.amount && seller.squad.filter(x=>x.tier==='A').length > 11) {
    const pl = seller.squad.splice(plIdx, 1)[0];
    pl.joined = `Hafta ${data.week}`; pl.contract = 3;
    buyer.squad.push(pl);
    buyer.budget = +(buyer.budget - off.amount).toFixed(1);
    seller.budget = +(seller.budget + off.amount).toFixed(1);
    n.unshift(`🤝 BAŞKANLAR ARASI TRANSFER: ${buyer.name}, ${seller.name} yıldızı ${pl.name} için ${off.amount} M€ ödedi!`);
    await dbPatch(`rooms_v18/${room}/teams/${seller.id}`, seller);
    await dbPatch(`rooms_v18/${room}/teams/${buyer.id}`, buyer);
  } else {
    n.unshift(`❌ TRANSFER REDDİ: ${seller.name}, ${buyer.name} kulübünün ${off.playerName} teklifini geri çevirdi.`);
  }
  await dbPatch(`rooms_v18/${room}`, { offers: rest, news: n.slice(0,45) }); refresh();
};
window.resolveDil = async isYes => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const d = DILEMMAS.find(x => x.id === me.activeDilemma);
  if (!d) return;
  const msg = isYes ? d.applyYes(me) : d.applyNo(me);
  me.activeDilemma = null;
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`, me);
  const n = data.news || []; n.unshift(`⚡ KARAR: ${msg}`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

window.signSponsor = async spId => {
  const me = data.teams[myTid()], sp = SPONSORS.find(x => x.id === spId);
  if (!sp || me.sponsor) return;
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`, { budget:+(me.budget + sp.advance).toFixed(1), sponsor:sp.id });
  const n = data.news || []; n.unshift(`🤝 SPONSORLUK: ${me.name}, ${sp.name} ile anlaştı (+${sp.advance} M€ peşin)!`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

window.takeLoan = async () => {
  const me = data.teams[myTid()];
  if ((me.loanWeeks || 0) > 0) return;
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`, { budget:+(me.budget + 15).toFixed(1), loanWeeks:8 });
  const n = data.news || []; n.unshift(`🏦 KREDİ: ${me.name} bankadan 15 M€ acil kredi çekti (8 hafta -2.2 M€ taksit).`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

window.renewPl = async (idx, cost) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p || me.budget < cost) return;
  me.budget = +(me.budget - cost).toFixed(1); p.contract = 3; p.wage = +((p.wage || 0.3) * 1.2).toFixed(2);
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`, { budget: me.budget, squad: me.squad });
  const n = data.news || []; n.unshift(`✍️ KONTRAT: ${me.name}, ${p.name} ile 3 yıllık yeni sözleşme imzaladı!`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

window.promotePl = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  p.tier = 'A'; p.contract = 4; p.joined = `Hafta ${data.week}`;
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`, { squad: me.squad });
  const n = data.news || []; n.unshift(`⬆️ ALTYAPI TERFİSİ: ${me.name}, genç oyuncu ${p.name} (${p.ovr}) ile 4 yıllık A Takım sözleşmesi imzaladı!`);
  await dbPatch(`rooms_v18/${room}`, { news:n.slice(0,45) }); refresh();
};

$('bStd').onclick = async () => { const me=data.teams[myTid()]; if(me.budget>=8){ await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget-8).toFixed(1),stadium:me.stadium+5000}); refresh(); } };
$('bFac').onclick = async () => {
  const me=data.teams[myTid()]; if(me.budget<10) return;
  const sq = me.squad.map(p=>({...p, ovr:Math.min(p.pot||95,p.ovr+1), val:+((p.ovr+1)*0.14).toFixed(1)}));
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget-10).toFixed(1),squad:sq,trust:Math.min(100,(me.trust??75)+5)}); refresh();
};
window.buyPl = async (idx, cost) => {
  const me=data.teams[myTid()], m=(data.market||[])[idx]; if(!m || me.budget<cost) return;
  const newPl = {...m, tier:'A', joined:`Hafta ${data.week}`, contract:3, goals:0, assists:0, awards:[], id:"pl_"+Date.now()};
  const sq = [...me.squad, newPl]; const newMkt = data.market.filter((_,i)=>i!==idx);
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget-cost).toFixed(1),squad:sq,morale:Math.min(100,me.morale+5)});
  const n=data.news||[]; n.unshift(`🚨 TRANSFER: ${me.name}, ${m.name} (${m.pos} • ${m.ovr}) ile 3 yıllık sözleşme imzaladı!`);
  await dbPatch(`rooms_v18/${room}`,{market:newMkt, news:n.slice(0,45)}); refresh();
};
window.sellPl = async idx => {
  const me=data.teams[myTid()], aCount=(me.squad||[]).filter(p=>p.tier==='A').length; if(aCount<=11) return;
  const pl = me.squad[idx], sq = me.squad.filter((_,i)=>i!==idx);
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget+pl.val).toFixed(1),squad:sq,morale:Math.max(20,me.morale-2)}); refresh();
};
window.hireC = async cid => {
  const me=data.teams[myTid()], oc=getC(me.coachId), nc=getC(cid), tot=+(nc.fee+oc.sev).toFixed(1);
  const taken = Object.values(data.teams).some(t => t.coachId === cid);
  if(taken || me.budget<tot) return;
  await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget-tot).toFixed(1),coachId:cid,trust:80});
  const n=data.news||[]; n.unshift(`👔 HOCA DEĞİŞİMİ: ${me.name}, ${nc.name} (${nc.style}) ile anlaştı!`);
  await dbPatch(`rooms_v18/${room}`,{news:n.slice(0,45)}); refresh();
};
window.upS = async (k,cst) => { const me=data.teams[myTid()], st={...(me.staff||{scout:1,finance:1,medical:1,youth:1})}; if(me.budget>=cst&&st[k]<5){st[k]++; await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),staff:st}); refresh();} };
$('selTck').onchange = async () => { await dbPatch(`rooms_v18/${room}/teams/${myTid()}`,{ticket:$('selTck').value}); refresh(); };
$('bRdy').onclick = async () => { const me=data.teams[myTid()]; await dbPatch(`rooms_v18/${room}/teams/${me.id}`,{ready:!me.ready}); refresh(); };

function addMatchStats(t, goals) {
  const active = (t.squad || []).filter(p => p.tier === 'A' && !(p.injury > 0) && p.pos !== 'KL');
  if (!active.length) return;
  for (let g = 0; g < goals; g++) {
    const scorers = active.filter(p => p.pos === 'FV' || p.pos === 'OS');
    const pool = scorers.length ? scorers : active;
    const sc = pool[Math.floor(Math.random() * pool.length)];
    sc.goals = (sc.goals || 0) + 1;
    if (Math.random() < 0.75 && active.length > 1) {
      const asPool = active.filter(p => p.id !== sc.id);
      const as = asPool[Math.floor(Math.random() * asPool.length)];
      as.assists = (as.assists || 0) + 1;
    }
  }
}

$('bSim').onclick = async () => {
  const teams = JSON.parse(JSON.stringify(data.teams)), keys = Object.keys(teams);
  const logs = [`📅 --- ${data.week}. HAFTA SONUÇLARI ---`], sh = [...keys].sort(()=>Math.random()-.5);
  for(let i=0; i<sh.length-1; i+=2){
    const a=teams[sh[i]], b=teams[sh[i+1]], ca=getC(a.coachId), cb=getC(b.coachId);
    const pa=getPower(a), pb=getPower(b), ma=(a.staff?.medical||1)-1, mb=(b.staff?.medical||1)-1;
    const gA=Math.max(0,Math.round(((pa+ca.atk+ma+(a.morale-50)*.15)-(pb+cb.def+mb))*.13+1.1+(Math.random()*2.2-.8)));
    const gB=Math.max(0,Math.round(((pb+cb.atk+mb+(b.morale-50)*.15)-(pa+ca.def+ma))*.13+1.1+(Math.random()*2.2-.8)));
    a.played++;b.played++;a.gf+=gA;a.ga+=gB;b.gf+=gB;b.ga+=gA;
    addMatchStats(a, gA); addMatchStats(b, gB);
    const wonA = gA > gB, wonB = gB > gA;
    if(wonA){a.won++;a.pts+=3;b.lost++;a.morale=Math.min(100,a.morale+4);b.morale=Math.max(20,b.morale-4);a.trust=Math.min(100,(a.trust??75)+5);b.trust=Math.max(10,(b.trust??75)-6);}
    else if(wonB){b.won++;b.pts+=3;a.lost++;b.morale=Math.min(100,b.morale+4);a.morale=Math.max(20,a.morale-4);b.trust=Math.min(100,(b.trust??75)+5);a.trust=Math.max(10,(a.trust??75)-6);}
    else{a.drawn++;b.drawn++;a.pts++;b.pts++;}
    [a, b].forEach((tm, idx) => {
      if (tm.isBot) return;
      const won = idx === 0 ? wonA : wonB;
      if (tm.press === 'calm') tm.trust = Math.min(100, (tm.trust??75) + 2);
      if (tm.press === 'ref') { tm.morale = Math.min(100, tm.morale + 5); if (Math.random() < 0.35) { tm.budget = +(tm.budget - 1.5).toFixed(1); logs.push(`⚖️ PFDK: ${tm.name} başkanına hakem açıklamaları yüzünden -1.5 M€ ceza!`); } }
      if (tm.press === 'hype') { tm.morale = Math.max(15, Math.min(100, tm.morale + (won ? 8 : -8))); if (!won) tm.trust = Math.max(10, (tm.trust??75) - 5); }
    });
    logs.push(`⚽ ${a.name} ${gA} - ${gB} ${b.name}`);
  }

  const nextWeek = data.week + 1;
  const isNewSeason = (nextWeek - 1) % 11 === 0;
  const sortedNow = Object.values(teams).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));

  if (isNewSeason) {
    const champ = sortedNow[0];
    champ.budget = +(champ.budget + 15).toFixed(1);
    champ.trophies = [...(champ.trophies||[]), `🏆 Sezon ${(nextWeek-1)/11} Süper Lig Şampiyonluğu`];
    const allP = [];
    Object.values(teams).forEach(tm => (tm.squad||[]).forEach(p => allP.push({p, tm})));
    const gk = [...allP].sort((x,y)=>(y.p.goals||0)-(x.p.goals||0))[0];
    const ak = [...allP].sort((x,y)=>(y.p.assists||0)-(x.p.assists||0))[0];
    if (gk && gk.p.goals > 0) gk.tm.trophies = [...(gk.tm.trophies||[]), `👟 S${(nextWeek-1)/11} Gol Kralı: ${gk.p.name} (${gk.p.goals}G)`];
    if (ak && ak.p.assists > 0) ak.tm.trophies = [...(ak.tm.trophies||[]), `🎯 S${(nextWeek-1)/11} Asist Kralı: ${ak.p.name} (${ak.p.assists}A)`];
    logs.unshift(`🏆 SEZON ŞAMPİYONU: ${champ.name} (+15 M€)! Gol Kralı: ${gk?gk.p.name:'-'}, Asist Kralı: ${ak?ak.p.name:'-'}`);
  }

  keys.forEach(k=>{
    const t=teams[k], c=getC(t.coachId), st=t.staff||{scout:1,finance:1,medical:1,youth:1};
    if(t.ticket==='low') t.morale=Math.min(100,t.morale+3);
    if(t.ticket==='high') t.morale=Math.max(15,t.morale-4);
    t.morale=Math.max(15,Math.min(100,t.morale+c.mor));
    t.squad = (t.squad||[]).map(p => {
      if ((p.injury||0) > 0) p.injury -= 1;
      if (Math.random() < 0.35) p.form = Math.max(-2, Math.min(2, (p.form||0) + (Math.random()<0.5?1:-1)));
      if (p.tier === 'A' && !(p.injury>0) && Math.random() < (p.pers === 'Sakatlığa Meyilli' ? 0.14 : 0.05) - st.medical*0.008) { p.injury = 1 + Math.floor(Math.random()*3); if (!t.isBot) logs.push(`🏥 SAKATLIK: ${t.name} oyuncusu ${p.name} sakatlandı (${p.injury} hf).`); }
      if ((p.tier === 'U19' || p.tier === 'RES') && p.ovr < p.pot && Math.random() < (0.25 + st.youth*0.12 + (c.id==='c5'?0.2:0))) p.ovr += 1;
      if (isNewSeason) { p.age += 1; p.contract = (p.contract ?? 2) - 1; p.goals = 0; p.assists = 0; }
      return p;
    });
    if (isNewSeason) {
      const aCount = t.squad.filter(x=>x.tier==='A').length; let keptA = 0;
      t.squad = t.squad.filter(p => {
        if (p.tier === 'A' && p.contract <= 0 && (aCount - keptA) > 11) { keptA++; if (!t.isBot) logs.push(`💨 BOSMAN: ${p.name}, ${t.name}'den bedelsiz ayrıldı!`); return false; }
        if (p.contract <= 0) p.contract = 1; return true;
      });
      t.played = 0; t.won = 0; t.drawn = 0; t.lost = 0; t.gf = 0; t.ga = 0; t.pts = 0;
    }
    const hov = (t.squad||[]).find(p => p.pers === 'Hovarda');
    if (!t.isBot && hov && Math.random() < 0.22) { t.morale = Math.max(15, t.morale - 4); logs.push(`🍾 MAGAZİN: ${t.name} oyuncusu ${hov.name} gece kulübünde yakalandı (-%4 Moral).`); }
    let loanPay = 0; if ((t.loanWeeks || 0) > 0) { loanPay = 2.2; t.loanWeeks -= 1; }
    t.budget = +(t.budget + cash(t) - loanPay).toFixed(1);
    if (nextWeek === 11 && t.sponsor && !t.sponsorChecked) {
      const sp = SPONSORS.find(x => x.id === t.sponsor); const rank = sortedNow.findIndex(x => x.id === t.id) + 1; t.sponsorChecked = true;
      if (sp && sp.penalty > 0 && rank > sp.targetRank) { t.budget = +(t.budget - sp.penalty).toFixed(1); logs.push(`⚠️ SPONSOR CEZASI: ${t.name} hedefi tutturamadı (-${sp.penalty} M€)!`); }
    }
    if (!t.isBot && t.budget < -20) { t.pts = Math.max(0, t.pts - 6); t.budget = -10; logs.push(`🚨 KAYYUM: ${t.name} aşırı borçlandığı için -6 Puan sildi!`); }
    if(!t.isBot) { t.ready = false; t.activeDilemma = Math.random() < 0.65 ? pickRandomDilemma(t) : null; }
  });
  await dbPatch(`rooms_v18/${room}`,{week:nextWeek, teams:teams, market:genMarket(nextWeek), news:[...logs,...(data.news||[])].slice(0,45)}); refresh();
};

document.querySelectorAll('.tab').forEach(el => el.onclick = () => {
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('act')); el.classList.add('act');
  ['Home','Office','Squad','Coach','League'].forEach(x=>$('t'+x).classList.toggle('hid', x!==el.dataset.t));
});
window.logout = () => { localStorage.removeItem('fk_r18'); localStorage.removeItem('fk_u18'); location.reload(); };
