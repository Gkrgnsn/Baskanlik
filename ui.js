const $ = id => document.getElementById(id);
window.setSubTab = t => {
  subTab = t;
  ['A','RES','U19','LOAN'].forEach(x => { if ($('sub'+x)) $('sub'+x).className = (x === t) ? 'btn r-btn' : 'btn r-btn b-sec'; });
  render();
};

window.setTrTab = t => {
  trTab = t;
  $('trWld').className = t==='wld' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('trClb').className = t==='clb' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('trCch').className = t==='cch' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('trStf').className = t==='stf' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('trWldBox').classList.toggle('hid', t!=='wld');
  $('trClbBox').classList.toggle('hid', t!=='clb');
  $('trCchBox').classList.toggle('hid', t!=='cch');
  $('trStfBox').classList.toggle('hid', t!=='stf');
  render();
};

window.setLeagueTab = t => {
  lTab = t;
  $('lSubTab').className = t==='tab' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('lSubFix').className = t==='fix' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('lSubStats').className = t==='stats' ? 'btn r-btn' : 'btn r-btn b-sec';
  $('leagueTabBox').classList.toggle('hid', t!=='tab');
  $('leagueFixBox').classList.toggle('hid', t!=='fix');
  $('leagueStatsBox').classList.toggle('hid', t!=='stats');
  render();
};

window.adjBid = (pid, delta) => { bidAdj[pid] = Math.max(-5, Math.min(18, (bidAdj[pid] || 0) + delta)); render(); };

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
  $('dStars').innerText = '⭐'.repeat(me.rep || 3);
  $('dClub').innerHTML = `<div style="display:flex;align-items:center;gap:8px">${getCrest(me, 32)}<span>${me.name}</span></div>`;
  $('dClub').style.color = me.color; $('dPres').innerText = `Başkan: ${user} • ${mc.name}`;
  const loanPay = (me.loanWeeks || 0) > 0 ? 2.2 : 0;
  const cf = +(cash(me) - loanPay).toFixed(1);
  $('dCash').innerText = (cf>=0?'+':'') + cf + ' M€'; $('dCash').style.color = cf>=0?'var(--grn)':'var(--red)';
  $('sBud').innerText = me.budget.toFixed(1)+'M'; $('sBud').style.color = me.budget < 0 ? 'var(--red)' : 'var(--grn)';
  $('sPow').innerText = pow; $('sMor').innerText = '%'+me.morale; $('sCong').innerText = '%'+(me.congress??80);

  // SIRADAKİ RAKİP & DERBİ İDDİASI KARTI
  const rIdx = (data.week - 1) % 11;
  const rMatches = (data.fixture || [])[rIdx] || [];
  const nextM = rMatches.find(m => m.h === me.id || m.a === me.id);
  if (nextM) {
    const oppId = nextM.h === me.id ? nextM.a : nextM.h;
    const opp = data.teams[oppId], oc = getC(opp?.coachId);
    const isHome = nextM.h === me.id;
    const hasBet = (data.bets||[]).some(b => (b.t1===me.id && b.t2===oppId) || (b.t1===oppId && b.t2===me.id));
    const betBtn = (!opp?.isBot && !hasBet) ? `<button class="btn r-btn b-pur" ${me.budget<2||me.ready?'disabled':''} onclick="makeDerbyBet('${oppId}')">🎲 2M€ İddia</button>` : (hasBet ? `<span class="bdg bg-p">🎲 İddia Aktif</span>` : '');
    const primeBtn = `<button class="btn r-btn b-wrn" ${me.matchPrime||me.budget<1.5||me.ready?'disabled':''} onclick="giveMatchPrime()">${me.matchPrime?'🔥 Prim Verildi':'💰 Prim (1.5M)'}</button>`;
    $('nextMatchBox').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <div><span class="bdg bg-b">${isHome?'🏠 İÇ SAHA':'✈️ DEPLASMAN'}</span> <b style="font-size:13.5px;color:${opp?.color}">${opp?.name}</b>
      <div style="font-size:11px;color:var(--mut);margin-top:3px">Güç: ${getPower(opp)} • Hoca: ${oc.name}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px">${primeBtn}${betBtn}</div></div>`;
  }
  const sorted = Object.values(data.teams).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
  const myRank = sorted.findIndex(x => x.id === me.id) + 1;
  const topScorer = [...(me.squad||[])].sort((a,b)=>(b.goals||0)-(a.goals||0))[0];
  $('homeSummaryBox').innerHTML = `<h3>🏠 Başkanlık Özeti</h3>
    <div class="g2" style="margin-top:6px">
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Lig Sıralaması</div><div style="font-size:16px;font-weight:800;color:var(--wrn)">${myRank}. Sıra (${me.pts} P)</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Hoca Güveni</div><div style="font-size:16px;font-weight:800;color:var(--grn)">%${me.trust??75}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Takımın Golcüsü</div><div style="font-size:12.5px;font-weight:700">${topScorer?`${topScorer.name} (${topScorer.goals||0}G)`:'-'}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Stadyum Kapasitesi</div><div style="font-size:12.5px;font-weight:700">${(me.stadium/1000)}B (${me.stdName||me.name+' Stadı'})</div></div>
    </div>`;

  $('pressBox').innerHTML = `<h3>🎙️ Haftalık Basın Toplantısı</h3>` + PRESS_OPTS.map(pr => `
    <div class="row"><div><b>${pr.label}</b><div style="font-size:11px;color:var(--mut)">${pr.desc}</div></div>
    <button class="btn r-btn ${(me.press||'calm')===pr.id?'':'b-sec'}" ${me.ready?'disabled':''} onclick="setPress('${pr.id}')">${(me.press||'calm')===pr.id?'Seçili':'Seç'}</button></div>`).join('');

  $('museumBox').innerHTML = `<h3>🏆 Kulüp Müzesi & Onur Tablosu</h3><div style="font-size:12px;color:#cbd5e1">${(me.trophies&&me.trophies.length)?me.trophies.join('<br>'):'Henüz müzede kupa veya bireysel ödül yok.'}</div>`;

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

  if ($('intelBox')) $('intelBox').innerHTML = `<h3>📋 Soyunma Odası & İstihbarat</h3><div style="font-size:12px;color:#cbd5e1;line-height:1.45">${buildIntelReport(me)}</div>`;

  // OFİS & FFP & SPONSORLUKLAR
  $('ffpBox').innerHTML = `<h3>⚖️ Finansal Fair Play (FFP) & Kongre</h3>
    <div style="font-size:11.5px;color:${me.ffpWarn?'var(--red)':'var(--grn)'}">${me.ffpWarn ? '🚨 TRANSFER YASAĞI AKTİF! Kasa -12 M€ üzerine çıkana kadar transfer yapamazsın.' : '✅ Mali tablo FFP kurallarına uygun.'}</div>
    <div style="display:flex;gap:6px;margin-top:8px">
      <button class="btn r-btn b-pur" ${me.ready?'disabled':''} onclick="capitalBoost()">💼 Cebinden Sermaye (+10M€, -12 Kongre)</button>
    </div>`;

  const spBox = $('sponsorBox');
  if (!me.sponsor) {
    spBox.innerHTML = `<h3>🤝 Ana Forma Sponsoru (Peşin Nakit)</h3>` +
      SPONSORS.map(s => `<div class="row"><div><b>${s.name}</b><div style="font-size:11px;color:var(--mut)">${s.desc}</div></div>
      <button class="btn r-btn b-blu" ${me.ready?'disabled':''} onclick="signSponsor('${s.id}')">+${s.advance} M€</button></div>`).join('');
  } else {
    const sp = SPONSORS.find(x => x.id === me.sponsor);
    spBox.innerHTML = `<h3>🤝 Forma Sponsoru: <span style="color:var(--blu)">${sp ? sp.name : ''}</span></h3><div style="font-size:11px;color:var(--mut)">${sp ? sp.desc : ''}</div>`;
  }

  const stSpBox = $('stadiumSponsorBox');
  if (!me.stdSponsor) {
    stSpBox.innerHTML = `<h3>🏟️ Stadyum İsim Hakkı Sponsorluğu</h3>` +
      STADIUM_SPONSORS.map(s => `<div class="row"><div><b>${me.name} ${s.suffix}</b><div style="font-size:11px;color:var(--mut)">${s.desc}</div></div>
      <button class="btn r-btn b-wrn" ${me.ready?'disabled':''} onclick="signStdSponsor('${s.id}')">+${s.advance} M€</button></div>`).join('');
  } else {
    stSpBox.innerHTML = `<h3>🏟️ Stadyum Sponsoru: <span style="color:var(--wrn)">${me.stdName}</span></h3>`;
  }
  const lw = me.loanWeeks || 0, fw = me.factorWeeks || 0;
  $('bankBox').innerHTML = `<h3>🏦 Kulüp Bankası & Faktoring</h3>
    <div class="row"><div><b>Acil Banka Kredisi</b><div style="font-size:11px;color:var(--mut)">${lw>0?`Kalan ${lw} hafta (-2.2 M€/hf)`:'+15 M€ peşin nakit'}</div></div><button class="btn r-btn b-wrn" ${(lw>0||me.ready)?'disabled':''} onclick="takeLoan()">${lw>0?'Borçlu':'+15 M€'}</button></div>
    <div class="row"><div><b>Gelecek Gelirleri Kırdırma</b><div style="font-size:11px;color:var(--mut)">${fw>0?`Kesinti: ${fw} hf (-1.8 M€/hf)`:'Yayın gelirini kırdır (+12 M€)'}</div></div><button class="btn r-btn b-blu" ${(fw>0||me.ready)?'disabled':''} onclick="factorIncome()">${fw>0?'Aktif':'+12 M€'}</button></div>`;

  const stLv = me.storeLv || 1, stCost = stLv * 6;
  $('sStoreLv').innerText = `Sv.${stLv}/5`; $('bStore').innerText = stLv>=5 ? 'MAKS' : `${stCost} M€`;
  $('bStore').disabled = stLv>=5 || me.budget<stCost || me.ready;
  $('stdNameTxt').innerText = `${me.stdName||me.name+' Stadı'} • Kapasite: ${me.stadium.toLocaleString()}`;
  $('bStd').disabled = me.budget<8||me.ready; $('bFac').disabled = me.budget<10||me.ready;
  $('selTck').value = me.ticket||'normal'; $('selTck').disabled = me.ready;
  $('bRdy').innerText = me.ready ? '⏳ Bekleniyor (İptal Et)' : '✅ Kararlarım Tamam (Hazırım)';
  $('bRdy').className = me.ready ? 'btn b-sec' : 'btn b-wrn';
  const humans = Object.values(data.teams).filter(t=>!t.isBot);
  $('rdyTxt').innerText = `Hazır Başkanlar: ${humans.filter(x=>x.ready).length} / ${humans.length}`;
  $('bSim').classList.toggle('hid', data.hostUser !== user);

  // KADRO & SAHA DİZİLİŞİ
  if ($('pitchBox') && typeof renderPitch === 'function') $('pitchBox').innerHTML = renderPitch(me, mc);
  const filteredSq = (me.squad || []).map((p, origIdx) => ({...p, origIdx})).filter(p => p.tier === subTab);
  const aCount = (me.squad || []).filter(p => p.tier === 'A').length;
  $('squadList').innerHTML = filteredSq.map(p => {
    const rel = getCoachRel(mc, p), s = p.stats || {};
    const fTxt = (p.form||0) > 0 ? `<span class="bdg bg-g">🔥 +${p.form}</span>` : ((p.form||0) < 0 ? `<span class="bdg bg-r">❄️ ${p.form}</span>` : '');
    const injTxt = (p.injury||0) > 0 ? `<span class="bdg bg-r">🏥 Sakat (${p.injury}hf)</span>` : '';
    const legTxt = isClubLegend(p) ? `<span class="bdg gold-shimmer">👑 Efsane</span>` : '';
    const cLeft = p.contract ?? 2;
    const cBadge = cLeft <= 1 ? `<span class="bdg bg-r">⏳ Son ${cLeft} Yıl!</span>` : `<span class="bdg">${cLeft} Yıl</span>`;
    const renewCost = +(p.ovr * 0.035).toFixed(1);
    const renewBtn = (subTab === 'A' && cLeft <= 1) ? `<button class="btn r-btn b-wrn" style="margin-right:3px" ${(me.budget<renewCost||me.ready)?'disabled':''} onclick="renewPl(${p.origIdx},${renewCost})">Uzat (-${renewCost}M)</button>` : '';
    const loanBtn = (subTab === 'RES' || subTab === 'U19') ? `<button class="btn r-btn b-sec" style="margin-right:3px" ${me.ready?'disabled':''} onclick="loanOutPl(${p.origIdx})">Kirala</button>` : '';
    const actBtn = subTab === 'A'
      ? `<div style="display:flex;align-items:center">${renewBtn}<button class="btn r-btn b-red" ${(aCount<=11||me.ready)?'disabled':''} onclick="sellPl(${p.origIdx})">Sat +${p.val}M</button></div>`
      : (subTab === 'LOAN' ? `<span class="bdg bg-b">Kiralıkta Gelişiyor</span>` : `<div style="display:flex;align-items:center">${loanBtn}<button class="btn r-btn b-blu" ${me.ready?'disabled':''} onclick="promotePl(${p.origIdx})">A Takım</button></div>`);
    return `<div class="row"><div style="flex:1;padding-right:6px"><b>${p.nat||'🇹🇷'} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span> ${fTxt} ${injTxt} ${legTxt}
      <div style="font-size:10px;color:var(--mut);margin-top:2px">${p.age}y • ${p.foot||'Sağ'} • ${p.goals||0}G ${p.assists||0}A • Katılım: ${p.joined||'2025 Yazı'}</div>
      <div style="font-size:9.5px;color:#94a3b8;margin-top:2px">Hız:${s.pac||70} Şut:${s.sho||70} Pas:${s.pas||70} Def:${s.def||70} Fiz:${s.phy||70} Men:${s.men||70}</div>
      <div style="margin-top:3px"><span class="bdg bg-p">${p.pers}</span> <span class="${rel.cls}">${rel.label}</span> ${cBadge}</div></div>${actBtn}</div>`;
  }).join('') || '<div style="font-size:12px;color:var(--mut);padding:8px 0">Bu kategoride oyuncu kalmadı.</div>';
  // MERKEZİ TRANSFER SEKMESİ (DÜNYA / KULÜPLER / HOCALAR / EKİP)
  const disc = 1 - ((st.scout - 1) * 0.08);
  const wIdx = (data.week - 1) % 11 + 1;
  const isWindowOpen = [1, 2, 6, 11].includes(wIdx);
  const ban = !!me.ffpWarn;
  $('trWldBox').innerHTML = `<div style="font-size:11px;color:${isWindowOpen?'var(--grn)':'var(--wrn)'};margin-bottom:6px">${isWindowOpen?'🟢 Transfer Penceresi Açık!':'⚠️ Ara Dönem: Sadece serbest/fırsat oyuncuları (+%20 acil komisyon)'}</div>` +
    (data.market || []).map((m, idx) => {
      const mult = isWindowOpen ? 1 : 1.2;
      const pCost = +(m.val * disc * mult).toFixed(1), s = m.stats || {};
      const medWarn = (st.medical >= 3 && m.chronic) ? `<span class="bdg bg-r">🏥 Kronik Risk!</span>` : '';
      const persTxt = st.scout >= 3 ? `<span class="bdg bg-p">${m.pers}</span> <span class="bdg">Pot:${m.pot}</span> <span class="bdg">Hız:${s.pac} Şut:${s.sho}</span> ${medWarn}` : `<span class="bdg">❓ Scout Sv.3 Gerekli</span>`;
      return `<div class="row"><div><b>${m.nat||'🇹🇷'} ${m.name}</b> <span class="bdg bg-b">${m.pos} • ${m.ovr}</span> <span style="font-size:10px;color:var(--mut)">(${m.age}y)</span><div style="margin-top:3px">${persTxt}</div></div>
      <button class="btn r-btn" ${ban||me.budget<pCost||me.ready?'disabled':''} onclick="openNego('WLD',${idx},${pCost})">Görüş (${pCost}M)</button></div>`;
    }).join('');

  const allPl = [];
  Object.values(data.teams).forEach(t => (t.squad||[]).forEach(p => allPl.push({...p, teamName:t.name, teamColor:t.color, teamId:t.id, isBot:t.isBot})));
  const targets = allPl.filter(p => p.teamId !== me.id && p.tier === 'A').sort((a,b)=>b.ovr-a.ovr).slice(0,18);
  $('trClbBox').innerHTML = `<p style="font-size:11px;color:var(--mut)">BOT ve Başkan kulüplerinin yıldızlarına pazarlıkla teklif gönder:</p>` +
    targets.map(p => {
      const baseVal = p.val, adj = bidAdj[p.id] || 0, bid = Math.max(1, +(baseVal + adj).toFixed(1));
      const tag = p.isBot ? '🤖 BOT' : '👤 Başkan';
      return `<div class="row"><div style="flex:1;padding-right:4px"><b>${p.nat||''} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span>
        <div style="font-size:10px;color:${p.teamColor}">${p.teamName} (${tag}) • Çıkış: ${p.releaseClause||baseVal}M€</div></div>
        <div style="display:flex;align-items:center;gap:3px">
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',-1)">-</button>
          <button class="btn r-btn b-blu" ${ban||me.budget<bid||me.ready?'disabled':''} onclick="sendOffer('${p.teamId}','${p.id}',${bid})">${bid}M€</button>
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',1)">+</button>
        </div></div>`;
    }).join('');

  const tr = me.trust ?? 75;
  $('curC').innerHTML = `<div class="cbox" style="border-color:var(--grn)"><div style="display:flex;justify-content:space-between"><b>${mc.nat||''} ${mc.name}</b><span class="bdg bg-w">Maaş: ${mc.sal}M€</span></div><div style="font-size:11.5px;color:var(--blu);margin:2px 0">${mc.style} • ${mc.trait}</div><div style="font-size:11px;color:#cbd5e1;margin:4px 0">${mc.desc}</div><div style="font-size:11px;margin-top:6px;display:flex;justify-content:space-between"><span>Yönetim Güveni</span><span>%${tr}</span></div><div class="bar"><div class="fill" style="width:${tr}%;background:${tr<40?'var(--red)':'var(--grn)'}"></div></div></div>`;
  const takenCoachIds = new Set(Object.values(data.teams).map(t => t.coachId));
  $('cList').innerHTML = COACHES.filter(c=>c.id!==mc.id).map(c => {
    const isTaken = takenCoachIds.has(c.id), holder = isTaken ? Object.values(data.teams).find(t => t.coachId === c.id) : null;
    const tot = +(c.fee+mc.sev).toFixed(1);
    return `<div class="cbox" style="${isTaken?'opacity:0.5':''}"><div style="display:flex;justify-content:space-between"><b>${c.nat||''} ${c.name}</b><span class="bdg">${isTaken ? '🔒 ' + holder.name : 'Maaş: ' + c.sal + 'M€'}</span></div><div style="font-size:11px;color:var(--blu)">${c.style} • ${c.trait}</div><div style="font-size:11px;color:var(--mut);margin:4px 0">${c.desc}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:11px">${isTaken?'Sözleşmeli':'Toplam: '+tot+'M€'}</span><button class="btn r-btn b-blu" ${isTaken||me.budget<tot||me.ready?'disabled':''} onclick="hireC('${c.id}')">${isTaken?'Dolu':'Anlaş'}</button></div></div>`;
  }).join('');

  $('sList').innerHTML = STAFFS.map(s => {
    const lv = st[s.k]||1, cst = +(s.c*lv).toFixed(1), max = lv>=5;
    return `<div class="row"><div><b>${s.t} <span class="bdg bg-g">Sv.${lv}/5</span></b><div style="font-size:11px;color:var(--mut)">${s.d}</div></div><button class="btn r-btn" ${!max&&me.budget>=cst&&!me.ready?'':'disabled'} onclick="upS('${s.k}',${cst})">${max?'MAKS':cst+' M€'}</button></div>`;
  }).join('');

  // LİG, FİKSTÜR, KRALLIK & KUPA
  $('stBody').innerHTML = sorted.map((t,i)=>`<tr><td>${i+1}</td><td><div style="display:flex;align-items:center;gap:6px">${getCrest(t, 22)}<div><b style="color:${t.color}">${t.name}</b> ${!t.isBot&&t.ready?'✅':''}<br><span style="font-size:10px;color:var(--mut)">${t.owner ? '👤 '+t.owner : '🤖 BOT'} • Güç:${getPower(t)}</span></div></div></td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('');
  $('leagueFixBox').innerHTML = (data.fixture || []).map((rnd, idx) => `<div class="cbox"><b style="color:var(--blu)">${idx+1}. Hafta</b>` +
    rnd.map(m => `<div style="font-size:11px;padding:2px 0">${data.teams[m.h]?.name} <b>${m.gH!==null?m.gH+' - '+m.gA:'vs'}</b> ${data.teams[m.a]?.name}</div>`).join('') + `</div>`).join('');

  const topG = [...allPl].sort((a,b)=>(b.goals||0)-(a.goals||0)).slice(0,8);
  const topA = [...allPl].sort((a,b)=>(b.assists||0)-(a.assists||0)).slice(0,8);
  $('leagueStatsBox').innerHTML = `<h4 style="margin:6px 0">👟 Gol Krallığı</h4><table><thead><tr><th>#</th><th>Oyuncu</th><th>Kulüp</th><th>Gol</th></tr></thead><tbody>` +
    topG.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td style="color:${p.teamColor}">${p.teamName}</td><td><b>${p.goals||0}</b></td></tr>`).join('') +
    `</tbody></table><h4 style="margin:12px 0 6px 0">🎯 Asist Krallığı</h4><table><thead><tr><th>#</th><th>Oyuncu</th><th>Kulüp</th><th>Asist</th></tr></thead><tbody>` +
    topA.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.name}</b></td><td style="color:${p.teamColor}">${p.teamName}</td><td><b>${p.assists||0}</b></td></tr>`).join('') + `</tbody></table>`;

  const cup = data.cup || {};
  $('cupBox').innerHTML = `<h3>🏅 Başkanlık Kupası (${cup.round || 'Başlıyor'})</h3>` +
    (cup.champ ? `<div class="cbox" style="border-color:var(--wrn)">🏆 Şampiyon: <b>${data.teams[cup.champ]?.name}</b></div>` : '') +
    (cup.matches || []).map(cm => `<div class="row"><span>${data.teams[cm.h]?.name} vs ${data.teams[cm.a]?.name}</span><span class="bdg bg-g">${cm.w ? 'Kazanan: '+data.teams[cm.w]?.name : 'Oynanacak'}</span></div>`).join('');
  $('euroBox').innerHTML = `<h3>🌍 Avrupa Kupaları Hedefi</h3><p style="font-size:12px;color:var(--mut)">Sezon sonunda Süper Lig'i <b>İlk 3</b> sırada bitiren kulüpler Avrupa Kupası katılım ödülü (+12M€ / +8M€ / +5M€) ve prestij yıldızı kazanır!</p>`;
  $('nBox').innerHTML = (data.news||[]).map(n=>`<div class="log">${n}</div>`).join('');
}
window.pickTeam = async tid => {
  const t = data.teams[tid]; if (t.owner) return alert("Bu kulüp alındı!");
  const randDil = Math.random() < 0.7 ? pickRandomDilemma(t) : null;
  await dbPatch(`rooms_v20/${room}/teams/${tid}`, { owner:user, isBot:false, ready:false, activeDilemma:randDil });
  await dbPatch(`rooms_v20/${room}/users/${user}`, { teamId:tid });
  const n = data.news || []; n.unshift(`✍️ ${user}, ${t.name} kulübünün yeni başkanı oldu! (Kasa: ${t.budget} M€)`);
  await dbPatch(`rooms_v20/${room}`, { news:n.slice(0,50) }); refresh();
};

const myTid = () => data.users[user].teamId;
window.setPress = async pr => { await dbPatch(`rooms_v20/${room}/teams/${myTid()}`, { press: pr }); refresh(); };

window.giveMatchPrime = async () => {
  const me = data.teams[myTid()]; if (me.matchPrime || me.budget < 1.5) return;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget-1.5).toFixed(1), matchPrime:true });
  showFloater("-1.5 M€ • Prim Dağıtıldı!", "#fbbf24"); refresh();
};

window.makeDerbyBet = async oppId => {
  const me = data.teams[myTid()]; if (me.budget < 2) return;
  const bets = data.bets || [];
  bets.push({ t1: me.id, t2: oppId, amount: 2 });
  await dbPatch(`rooms_v20/${room}`, { bets });
  showFloater("🎲 2 M€ Derbi İddiası Açıldı!", "#c084fc"); refresh();
};

// OYUNCU & MENAJER PAZARLIK MASASI
window.openNego = (src, idx, fee) => {
  const me = data.teams[myTid()], pl = (data.market || [])[idx];
  if (!pl) return;
  const reqRep = pl.ovr >= 85 ? 4 : (pl.ovr >= 80 ? 3 : 2);
  const repDiff = (me.rep || 3) - reqRep;
  const minSignBonus = repDiff < 0 ? Math.abs(repDiff) * 2.5 : 0.5;
  negoTarget = { src, idx, fee, pl, bonus: minSignBonus, years: 3 };
  renderNegoModal();
};

function renderNegoModal() {
  if (!negoTarget) return;
  const { pl, fee, bonus, years } = negoTarget;
  const me = data.teams[myTid()];
  const reqRep = pl.ovr >= 85 ? 4 : (pl.ovr >= 80 ? 3 : 2);
  const totalCost = +(fee + bonus).toFixed(1);
  $('negoModal').classList.remove('hid');
  $('negoContent').innerHTML = `<h3>✍️ Oyuncu & Menajer Masası</h3>
    <div class="cbox"><b>${pl.nat||''} ${pl.name}</b> <span class="bdg bg-b">${pl.pos} • ${pl.ovr}</span>
    <div style="font-size:11px;color:var(--mut);margin-top:4px">Karakter: <b>${pl.pers}</b> • İstenen Prestij: ${'⭐'.repeat(reqRep)} (Senin: ${'⭐'.repeat(me.rep||3)})</div></div>
    <div class="row"><span>Bonservis Bedeli:</span><b>${fee} M€</b></div>
    <div class="row"><span>Menajer & İmza Parası:</span>
      <div style="display:flex;align-items:center;gap:6px">
        <button class="btn r-btn b-sec" onclick="adjNegoBonus(-0.5)">-</button><b>${bonus.toFixed(1)} M€</b><button class="btn r-btn b-sec" onclick="adjNegoBonus(0.5)">+</button>
      </div>
    </div>
    <div class="row"><span>Sözleşme Süresi:</span><b>${years} Yıl</b></div>
    <div class="row"><span>Toplam Maliyet:</span><b style="color:var(--wrn)">${totalCost} M€</b></div>
    <div class="g2" style="margin-top:10px">
      <button class="btn" ${me.budget<totalCost?'disabled':''} onclick="confirmNego()">✅ İmzayı Attır</button>
      <button class="btn b-red" onclick="$('negoModal').classList.add('hid')">❌ Masadan Kalk</button>
    </div>`;
}

window.adjNegoBonus = d => { if(negoTarget){ negoTarget.bonus = Math.max(0, +(negoTarget.bonus + d).toFixed(1)); renderNegoModal(); } };

window.confirmNego = async () => {
  if (!negoTarget) return;
  const { idx, fee, bonus, years, pl } = negoTarget;
  const me = data.teams[myTid()];
  const reqRep = pl.ovr >= 85 ? 4 : (pl.ovr >= 80 ? 3 : 2);
  const minBonus = (me.rep || 3) < reqRep ? (reqRep - (me.rep||3)) * 2.5 : 0.5;
  if (bonus < minBonus) return alert(`❌ ${pl.name} ve menajeri kulübün prestijini düşük buldu! En az ${minBonus} M€ imza parası istiyorlar.`);
  const totalCost = +(fee + bonus).toFixed(1);
  if (me.budget < totalCost) return;
  const newPl = {...pl, tier:'A', joined:`Hafta ${data.week}`, contract:years, goals:0, assists:0, seasonsAtClub:0, id:"pl_"+Date.now()};
  const sq = [...me.squad, newPl]; const newMkt = data.market.filter((_,i)=>i!==idx);
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-totalCost).toFixed(1),squad:sq,morale:Math.min(100,me.morale+6)});
  const n=data.news||[]; n.unshift(`🚨 İMZA TÖRENİ: ${me.name}, ${pl.name} (${pl.pos} • ${pl.ovr}) ile ${years} yıllık sözleşme imzaladı!`);
  await dbPatch(`rooms_v20/${room}`,{market:newMkt, news:n.slice(0,50)});
  $('negoModal').classList.add('hid'); negoTarget = null;
  showFloater(`-${totalCost} M€ • ${pl.name} İmzayı Attı!`, "#38bdf8"); refresh();
};
window.sendOffer = async (toTid, plId, amount) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const targetT = JSON.parse(JSON.stringify(data.teams[toTid]));
  const plIdx = (targetT?.squad || []).findIndex(x => x.id === plId);
  if (plIdx === -1 || me.budget < amount) return;
  const pl = targetT.squad[plIdx], n = data.news || [];

  if (targetT.isBot) {
    const aCount = (targetT.squad || []).filter(x => x.tier === 'A').length;
    const minAccept = +(pl.val * (pl.pers === 'Aidiyetli' ? 1.25 : 1.05)).toFixed(1);
    if (aCount <= 11) return alert(`${targetT.name} kadrosunda yeterli oyuncu olmadığı için satışı reddetti!`);
    if (amount >= minAccept) {
      targetT.squad.splice(plIdx, 1);
      pl.joined = `Hafta ${data.week}`; pl.contract = 3; pl.seasonsAtClub = 0;
      me.squad.push(pl);
      me.budget = +(me.budget - amount).toFixed(1);
      targetT.budget = +(targetT.budget + amount).toFixed(1);
      n.unshift(`🤝 PAZARLIK TAMAM: ${me.name}, ${targetT.name} yıldızı ${pl.name} (${pl.ovr}) için ${amount} M€ ödedi!`);
      await dbPatch(`rooms_v20/${room}/teams/${me.id}`, me);
      await dbPatch(`rooms_v20/${room}/teams/${targetT.id}`, targetT);
      await dbPatch(`rooms_v20/${room}`, { news: n.slice(0,50) });
      showFloater(`-${amount} M€ • ${pl.name} Transfer Edildi!`, "#34d399"); refresh();
    } else {
      alert(`❌ ${targetT.name} teklifini reddetti! En az ${minAccept} M€ istiyorlar.`);
    }
    return;
  }

  const offers = data.offers || [];
  offers.push({ id:"off_"+Date.now(), fromTeam:me.id, fromName:me.name, toTeam:toTid, playerId:plId, playerName:pl.name, playerOvr:pl.ovr, amount });
  await dbPatch(`rooms_v20/${room}`, { offers });
  showFloater(`📩 ${targetT.name} başkanına teklif iletildi!`, "#38bdf8"); refresh();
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
    pl.joined = `Hafta ${data.week}`; pl.contract = 3; pl.seasonsAtClub = 0;
    buyer.squad.push(pl);
    buyer.budget = +(buyer.budget - off.amount).toFixed(1);
    seller.budget = +(seller.budget + off.amount).toFixed(1);
    n.unshift(`🤝 BAŞKANLAR ARASI TRANSFER: ${buyer.name}, ${seller.name} yıldızı ${pl.name} için ${off.amount} M€ ödedi!`);
    await dbPatch(`rooms_v20/${room}/teams/${seller.id}`, seller);
    await dbPatch(`rooms_v20/${room}/teams/${buyer.id}`, buyer);
  } else {
    n.unshift(`❌ TRANSFER REDDİ: ${seller.name}, ${buyer.name} kulübünün ${off.playerName} teklifini geri çevirdi.`);
  }
  await dbPatch(`rooms_v20/${room}`, { offers: rest, news: n.slice(0,50) }); refresh();
};

window.resolveDil = async isYes => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const d = DILEMMAS.find(x => x.id === me.activeDilemma);
  if (!d) return;
  const msg = isYes ? d.applyYes(me) : d.applyNo(me);
  me.activeDilemma = null;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, me);
  const n = data.news || []; n.unshift(`⚡ KARAR: ${msg}`);
  await dbPatch(`rooms_v20/${room}`, { news:n.slice(0,50) }); refresh();
};

window.capitalBoost = async () => {
  const me = data.teams[myTid()];
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget+10).toFixed(1), congress:Math.max(10,(me.congress??80)-12) });
  showFloater("+10 M€ Sermaye • -%12 Kongre", "#c084fc"); refresh();
};

window.signSponsor = async spId => {
  const me = data.teams[myTid()], sp = SPONSORS.find(x => x.id === spId);
  if (!sp || me.sponsor) return;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget + sp.advance).toFixed(1), sponsor:sp.id });
  showFloater(`+${sp.advance} M€ Sponsorluk!`, "#38bdf8"); refresh();
};

window.signStdSponsor = async stId => {
  const me = data.teams[myTid()], sp = STADIUM_SPONSORS.find(x => x.id === stId);
  if (!sp || me.stdSponsor) return;
  const cong = sp.id === 'st_tech' ? Math.max(10,(me.congress??80)-4) : (me.congress??80);
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget + sp.advance).toFixed(1), stdSponsor:sp.id, stdName:`${me.name} ${sp.suffix}`, congress:cong });
  showFloater(`+${sp.advance} M€ Stadyum İsim Hakkı!`, "#fbbf24"); refresh();
};
window.takeLoan = async () => {
  const me = data.teams[myTid()]; if ((me.loanWeeks || 0) > 0) return;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget + 15).toFixed(1), loanWeeks:8 });
  showFloater("+15 M€ Banka Kredisi", "#fbbf24"); refresh();
};

window.factorIncome = async () => {
  const me = data.teams[myTid()]; if ((me.factorWeeks || 0) > 0) return;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget:+(me.budget + 12).toFixed(1), factorWeeks:8 });
  showFloater("+12 M€ Faktoring Nakdi", "#38bdf8"); refresh();
};

window.renewPl = async (idx, cost) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p || me.budget < cost) return;
  me.budget = +(me.budget - cost).toFixed(1); p.contract = 3; p.wage = +((p.wage || 0.3) * 1.2).toFixed(2);
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { budget: me.budget, squad: me.squad });
  showFloater(`-${cost} M€ • Kontrat Uzatıldı`, "#34d399"); refresh();
};

window.promotePl = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  p.tier = 'A'; p.contract = 4; p.joined = `Hafta ${data.week}`;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { squad: me.squad });
  showFloater(`⬆️ ${p.name} A Takımda!`, "#38bdf8"); refresh();
};

window.loanOutPl = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  p.tier = 'LOAN';
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`, { squad: me.squad });
  showFloater(`✈️ ${p.name} Kiralandı`, "#c084fc"); refresh();
};

$('bStore').onclick = async () => { const me=data.teams[myTid()], lv=me.storeLv||1, cst=lv*6; if(lv<5 && me.budget>=cst){ await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),storeLv:lv+1}); showFloater(`🛍️ Mağaza Sv.${lv+1}`, "#34d399"); refresh(); } };
$('bStd').onclick = async () => { const me=data.teams[myTid()]; if(me.budget>=8){ await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-8).toFixed(1),stadium:me.stadium+5000}); showFloater("+5.000 Kapasite", "#34d399"); refresh(); } };
$('bFac').onclick = async () => {
  const me=data.teams[myTid()]; if(me.budget<10) return;
  const sq = me.squad.map(p=>({...p, ovr:Math.min(p.pot||95,p.ovr+1), val:+((p.ovr+1)*0.14).toFixed(1)}));
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-10).toFixed(1),squad:sq,trust:Math.min(100,(me.trust??75)+5)});
  showFloater("🏋️ Tesis Geliştirildi (+1 Kadro)", "#34d399"); refresh();
};

window.sellPl = async idx => {
  const me=data.teams[myTid()], aCount=(me.squad||[]).filter(p=>p.tier==='A').length; if(aCount<=11) return;
  const pl = me.squad[idx];
  let morDrop = 2;
  if (isClubLegend(pl)) {
    if (!confirm(`⚠️ DİKKAT: ${pl.name} bir KULÜP EFSANESİ! Satarsan taraftarlar tesisleri basacak (-18 Moral, -10 Kongre). Emin misin?`)) return;
    morDrop = 18;
  }
  const sq = me.squad.filter((_,i)=>i!==idx);
  const cong = isClubLegend(pl) ? Math.max(10,(me.congress??80)-10) : (me.congress??80);
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget+pl.val).toFixed(1),squad:sq,morale:Math.max(15,me.morale-morDrop),congress:cong});
  showFloater(`+${pl.val} M€ Satış Geliri`, "#34d399"); refresh();
};

window.hireC = async cid => {
  const me=data.teams[myTid()], oc=getC(me.coachId), nc=getC(cid), tot=+(nc.fee+oc.sev).toFixed(1);
  const taken = Object.values(data.teams).some(t => t.coachId === cid);
  if(taken || me.budget<tot) return;
  await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-tot).toFixed(1),coachId:cid,trust:80});
  const n=data.news||[]; n.unshift(`👔 HOCA DEĞİŞİMİ: ${me.name}, ${nc.name} (${nc.style}) ile anlaştı!`);
  await dbPatch(`rooms_v20/${room}`,{news:n.slice(0,50)}); showFloater(`👔 ${nc.name} İmzayı Attı!`, "#38bdf8"); refresh();
};

window.upS = async (k,cst) => { const me=data.teams[myTid()], st={...(me.staff||{scout:1,finance:1,medical:1,youth:1})}; if(me.budget>=cst&&st[k]<5){st[k]++; await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),staff:st}); showFloater("💼 Ekip Seviyesi Arttı!", "#34d399"); refresh();} };
$('selTck').onchange = async () => { await dbPatch(`rooms_v20/${room}/teams/${myTid()}`,{ticket:$('selTck').value}); refresh(); };
$('bRdy').onclick = async () => { const me=data.teams[myTid()]; await dbPatch(`rooms_v20/${room}/teams/${me.id}`,{ready:!me.ready}); refresh(); };

document.querySelectorAll('.tab').forEach(el => el.onclick = () => {
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('act')); el.classList.add('act');
  ['Home','Office','Squad','Transfer','League','Cup'].forEach(x=>$('t'+x).classList.toggle('hid', x!==el.dataset.t));
});
window.logout = () => { localStorage.removeItem('fk_r20'); localStorage.removeItem('fk_u20'); location.reload(); };
