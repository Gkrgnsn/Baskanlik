window.setSubTab = t => {
  subTab = t;
  ['A','RES','U19','LOAN'].forEach(x => { if ($('sub'+x)) $('sub'+x).className = (x === t) ? 'btn r-btn' : 'btn r-btn b-sec'; });
  render();
};

window.setTrTab = t => {
  trTab = t;
  ['wld','clb','sct','cch'].forEach(x => {
    const btn = $('tr' + x.charAt(0).toUpperCase() + x.slice(1));
    const box = $('tr' + x.charAt(0).toUpperCase() + x.slice(1) + 'Box');
    if (btn) btn.className = t === x ? 'btn r-btn' : 'btn r-btn b-sec';
    if (box) box.classList.toggle('hid', t !== x);
  });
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
  const uObj = data.users[user];
  const myTeamId = uObj.teamId;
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
  const pres = uObj.pres || { jobTitle:"İş İnsanı", jobInc:2.5, wealth:20, assets:[] };
  const dateInfo = getGameDate(data.week);
  const pow = getPower(me);

  $('dRoom').innerText = 'ODA: ' + room;
  $('dDate').innerText = `📅 ${dateInfo.text} (Hf.${data.week})`;
  $('dWin').innerText = dateInfo.winName;
  $('dWin').className = dateInfo.isOpen ? 'bdg bg-g' : 'bdg bg-r';
  $('dClub').innerHTML = `<div style="display:flex;align-items:center;gap:8px">${getCrest(me, 32)}<span>${me.name}</span></div>`;
  $('dClub').style.color = me.color; $('dPres').innerText = `${'⭐'.repeat(me.rep||3)} • ${mc.name}`;

  const loanPay = (me.loanWeeks || 0) > 0 ? 2.2 : 0;
  const cf = +(cash(me) - loanPay).toFixed(1);
  $('dCash').innerText = (cf>=0?'+':'') + cf + ' M€'; $('dCash').style.color = cf>=0?'var(--grn)':'var(--red)';
  $('sBud').innerText = me.budget.toFixed(1)+'M'; $('sBud').style.color = me.budget < 0 ? 'var(--red)' : 'var(--grn)';
  $('sPow').innerText = pow; $('sMor').innerText = '%'+me.morale;
  $('sPersW').innerText = pres.wealth.toFixed(1)+'M';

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
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Kongre & Hoca Güveni</div><div style="font-size:14px;font-weight:800;color:var(--grn)">%${me.congress??80} / %${me.trust??75}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Takımın Golcüsü</div><div style="font-size:12.5px;font-weight:700">${topScorer?`${topScorer.name} (${topScorer.goals||0}G)`:'-'}</div></div>
      <div class="cbox" style="margin:0"><div style="font-size:10.5px;color:var(--mut)">Sosyal Takipçi</div><div style="font-size:12.5px;font-weight:700;color:var(--blu)">📱 ${(me.fans||150)}B Takipçi</div></div>
    </div>`;

  // 📱 AI Sosyal Medya (X Gündemi) & Başkan Paylaşımları
  const tweets = data.tweets || [];
  $('pressBox').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <h3 style="margin:0">📱 Kulüp Sosyal Medyası (X)</h3>
      <span class="bdg bg-b">${me.fans||150}B Takipçi</span>
    </div>
    <div class="g3" style="margin-bottom:8px">
      <button class="btn r-btn b-pur" ${me.tweeted||me.ready?'disabled':''} onclick="postPresTweet('trash')">🎯 Rakibe Sapla</button>
      <button class="btn r-btn b-blu" ${me.tweeted||me.ready?'disabled':''} onclick="postPresTweet('unity')">🔥 Kenetlenme</button>
      <button class="btn r-btn b-wrn" ${me.tweeted||me.ready?'disabled':''} onclick="postPresTweet('ref')">⚖️ TFF Bildirisi</button>
    </div>
    <div style="max-height:145px;overflow-y:auto">` +
    tweets.slice(0, 6).map(tw => `<div class="cbox" style="padding:8px;margin-bottom:6px">
      <div style="display:flex;justify-content:space-between;font-size:10.5px"><b style="color:var(--blu)">${tw.user}</b><span class="bdg">${tw.tag||'Gündem'}</span></div>
      <div style="font-size:11.5px;margin-top:3px;line-height:1.35">${tw.text}</div>
    </div>`).join('') + `</div>`;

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

  $('ffpBox').innerHTML = `<h3>⚖️ Finansal Fair Play (FFP) & Şahsi Sermaye</h3>
    <div style="font-size:11.5px;color:${me.ffpWarn?'var(--red)':'var(--grn)'}">${me.ffpWarn ? '🚨 TRANSFER YASAĞI AKTİF! Kasa -10 M€ üzerine çıkana kadar transfer yapamazsın.' : '✅ Mali tablo FFP kurallarına uygun.'}</div>
    <div style="display:flex;gap:6px;margin-top:8px">
      <button class="btn r-btn b-pur" ${pres.wealth<10||me.ready?'disabled':''} onclick="capitalBoost()">💼 Şahsi Servetten Aktar (+10M€ Kulüp / -10M€ Şahsi)</button>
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
    <div class="row"><div><b>Gelecek Gelirleri Kırdırma</b><div style="font-size:11px;color:var(--mut)">${fw>0?`Kesinti: ${fw} hf (-2.0 M€/hf)`:'Yayın gelirini kırdır (+12 M€)'}</div></div><button class="btn r-btn b-blu" ${(fw>0||me.ready)?'disabled':''} onclick="factorIncome()">${fw>0?'Aktif':'+12 M€'}</button></div>`;

  const trLv = me.trainLv || 1, trCost = trLv * 7;
  $('sTrainLv').innerText = `Sv.${trLv}/5`; $('bTrain').innerText = trLv>=5 ? 'MAKS' : `${trCost} M€`;
  $('bTrain').disabled = trLv>=5 || me.budget<trCost || me.ready;

  const acLv = me.acadLv || 1, acCost = acLv * 8;
  $('sAcadLv').innerText = `Sv.${acLv}/5`; $('bAcad').innerText = acLv>=5 ? 'MAKS' : `${acCost} M€`;
  $('bAcad').disabled = acLv>=5 || me.budget<acCost || me.ready;

  const stLv = me.storeLv || 1, stCost = stLv * 6;
  $('sStoreLv').innerText = `Sv.${stLv}/5`; $('bStore').innerText = stLv>=5 ? 'MAKS' : `${stCost} M€`;
  $('bStore').disabled = stLv>=5 || me.budget<stCost || me.ready;

  $('stdNameTxt').innerText = `${me.stdName||me.name+' Stadı'} • Kapasite: ${me.stadium.toLocaleString()}`;
  $('bStd').disabled = me.budget<8||me.ready;
  $('selTck').value = me.ticket||'normal'; $('selTck').disabled = me.ready;
  $('bRdy').innerText = me.ready ? '⏳ Bekleniyor (İptal Et)' : '✅ Kararlarım Tamam (Hazırım)';
  $('bRdy').className = me.ready ? 'btn b-sec' : 'btn b-wrn';
  const humans = Object.values(data.teams).filter(t=>!t.isBot);
  $('rdyTxt').innerText = `Hazır Başkanlar: ${humans.filter(x=>x.ready).length} / ${humans.length}`;
  $('bSim').classList.toggle('hid', data.hostUser !== user);

  if ($('pitchBox') && typeof renderPitch === 'function') $('pitchBox').innerHTML = renderPitch(me, mc);
  const filteredSq = (me.squad || []).map((p, origIdx) => ({...p, origIdx})).filter(p => p.tier === subTab);
  const aCount = (me.squad || []).filter(p => p.tier === 'A').length;
  $('squadList').innerHTML = filteredSq.map(p => {
    const rel = getCoachRel(mc, p), s = p.stats || {};
    const fTxt = (p.form||0) > 0 ? `<span class="bdg bg-g">🔥 +${p.form}</span>` : ((p.form||0) < 0 ? `<span class="bdg bg-r">❄️ ${p.form}</span>` : '');
    const injTxt = (p.injury||0) > 0 ? `<span class="bdg bg-r">🏥 Sakat (${p.injury}hf)</span>` : '';
    const suspTxt = (p.suspended||0) > 0 ? `<span class="bdg bg-r">⛔ Kadro Dışı (${p.suspended}hf)</span>` : '';
    const saleTxt = p.onSale ? `<span class="bdg bg-w">🏷️ Satılık Listesinde</span>` : '';
    const legTxt = isClubLegend(p) ? `<span class="bdg gold-shimmer">👑 Efsane</span>` : '';
    const cLeft = p.contract ?? 2;
    const cBadge = cLeft <= 1 ? `<span class="bdg bg-r">⏳ Son ${cLeft} Yıl!</span>` : `<span class="bdg">${cLeft} Yıl</span>`;
    const renewCost = +(p.ovr * 0.035).toFixed(1);
    const renewBtn = (subTab === 'A' && cLeft <= 1) ? `<button class="btn r-btn b-wrn" style="margin-right:3px" ${(me.budget<renewCost||me.ready)?'disabled':''} onclick="renewPl(${p.origIdx},${renewCost})">Uzat</button>` : '';
    const loanBtn = (subTab === 'RES' || subTab === 'U19') && !(p.suspended>0) ? `<button class="btn r-btn b-sec" style="margin-right:3px" ${me.ready?'disabled':''} onclick="loanOutPl(${p.origIdx})">Kirala</button>` : '';
    const actBtn = subTab === 'A'
      ? `<div style="display:flex;align-items:center">${renewBtn}<button class="btn r-btn ${p.onSale?'b-sec':'b-wrn'}" ${(aCount<=11||me.ready)?'disabled':''} onclick="toggleSale(${p.origIdx})">${p.onSale?'Listeden Çek':'Satılığa Koy'}</button></div>`
      : (subTab === 'LOAN' ? `<span class="bdg bg-b">Kiralıkta Gelişiyor</span>` : ((p.suspended||0)>0 ? `<span class="bdg bg-r">Cezalı</span>` : `<div style="display:flex;align-items:center">${loanBtn}<button class="btn r-btn b-blu" ${me.ready?'disabled':''} onclick="promotePl(${p.origIdx})">A Takım</button></div>`));
    return `<div class="row"><div style="flex:1;padding-right:6px"><b>${p.nat||'🇹🇷'} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span> ${fTxt} ${injTxt} ${suspTxt} ${saleTxt} ${legTxt}
      <div style="font-size:10px;color:var(--mut);margin-top:2px">${p.age}y • ${p.foot||'Sağ'} • ${p.goals||0}G ${p.assists||0}A • Katılım: ${p.joined||'1 Tem 2026'}</div>
      <div style="font-size:9.5px;color:#94a3b8;margin-top:2px">Hız:${s.pac||70} Şut:${s.sho||70} Pas:${s.pas||70} Def:${s.def||70} Fiz:${s.phy||70} Men:${s.men||70}</div>
      <div style="margin-top:3px"><span class="bdg bg-p">${p.pers}</span> <span class="${rel.cls}">${rel.label}</span> ${cBadge}</div></div>${actBtn}</div>`;
  }).join('') || '<div style="font-size:12px;color:var(--mut);padding:8px 0">Bu kategoride oyuncu kalmadı.</div>';
  const disc = 1 - ((st.scout - 1) * 0.08);
  const ban = !!me.ffpWarn;
  $('trWldBox').innerHTML = `<div style="font-size:11px;color:var(--grn);margin-bottom:6px">🆓 Bonservissiz Serbest Oyuncular (Yılın Her Günü İmzalanabilir)</div>` +
    (data.market || []).map((m, idx) => {
      const pCost = +(m.val * 0.35 * disc).toFixed(1), s = m.stats || {};
      const medWarn = (st.medical >= 3 && m.chronic) ? `<span class="bdg bg-r">🏥 Kronik Risk!</span>` : '';
      const persTxt = st.scout >= 3 ? `<span class="bdg bg-p">${m.pers}</span> <span class="bdg">Pot:${m.pot}</span> <span class="bdg">Hız:${s.pac} Şut:${s.sho}</span> ${medWarn}` : `<span class="bdg">❓ Scout Sv.3 Gerekli</span>`;
      return `<div class="row"><div><b>${m.nat||'🇹🇷'} ${m.name}</b> <span class="bdg bg-b">${m.pos} • ${m.ovr}</span> <span style="font-size:10px;color:var(--mut)">(${m.age}y)</span><div style="margin-top:3px">${persTxt}</div></div>
      <button class="btn r-btn" ${ban||me.budget<pCost||me.ready?'disabled':''} onclick="openNego('WLD',${idx},${pCost})">İmza (${pCost}M)</button></div>`;
    }).join('');

  const allPl = [];
  Object.values(data.teams).forEach(t => (t.squad||[]).forEach(p => allPl.push({...p, teamName:t.name, teamColor:t.color, teamId:t.id, isBot:t.isBot})));
  const listedPlayers = allPl.filter(p => p.teamId !== me.id && p.onSale).sort((a,b)=>b.ovr-a.ovr);
  $('trClbBox').innerHTML = `<div style="font-size:11px;color:${dateInfo.isOpen?'var(--grn)':'var(--red)'};margin-bottom:6px">${dateInfo.isOpen?'🟢 Transfer Dönemi Açık! Tüm kulüplerin satılık listesi:':'🔒 Transfer Dönemi Kapalı! Bonservisli transferler sadece Yaz (Tem-Ağu) ve Kış (Oca) aylarında açık.'}</div>` +
    (listedPlayers.map(p => {
      const baseVal = p.val, adj = bidAdj[p.id] || 0, bid = Math.max(1, +(baseVal + adj).toFixed(1));
      const tag = p.isBot ? '🤖 BOT' : '👤 Başkan';
      return `<div class="row"><div style="flex:1;padding-right:4px"><b>${p.nat||''} ${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span> <span class="bdg bg-w">🏷️ Satılık</span>
        <div style="font-size:10px;color:${p.teamColor}">${p.teamName} (${tag}) • Değer: ${baseVal}M€</div></div>
        <div style="display:flex;align-items:center;gap:3px">
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',-1)">-</button>
          <button class="btn r-btn b-blu" ${!dateInfo.isOpen||ban||me.budget<bid||me.ready?'disabled':''} onclick="sendOffer('${p.teamId}','${p.id}',${bid})">${bid}M€</button>
          <button class="btn r-btn b-sec" onclick="adjBid('${p.id}',1)">+</button>
        </div></div>`;
    }).join('') || '<div style="font-size:12px;color:var(--mut)">Şu an satılık listesinde oyuncu yok.</div>');

  const missions = me.scoutMissions || [], reports = me.scoutReports || [];
  $('trSctBox').innerHTML = `<div style="font-size:11px;color:var(--mut);margin-bottom:6px">Baş Scout Seviyene (Sv.${st.scout}/5) göre dünyanın 7 bölgesine gözlemci gönder (2 hafta sürer):</div>` +
    SCOUT_REGIONS.map(r => {
      const locked = st.scout < r.reqLv;
      const activeM = missions.find(m => m.regId === r.id);
      return `<div class="row"><div><b>${r.name}</b> <span class="bdg">Sv.${r.reqLv}+</span><div style="font-size:10.5px;color:var(--mut)">${r.desc}</div></div>
      <button class="btn r-btn b-blu" ${locked||activeM||me.budget<r.cost||me.ready?'disabled':''} onclick="sendScout('${r.id}',${r.cost})">${locked?`Kilitli`:(activeM?`⏳ ${activeM.weeksLeft}hf`:`${r.cost} M€`)}</button></div>`;
    }).join('') +
    (reports.length ? `<h4 style="margin:10px 0 6px 0">📋 Gelen Scout Raporları</h4>` + reports.map((rp, rIdx) => {
      const fee = +(rp.val * 0.85).toFixed(1);
      return `<div class="row"><div><b>${rp.nat} ${rp.name}</b> <span class="bdg bg-g">${rp.pos} • ${rp.ovr} (Pot:${rp.pot})</span><div style="font-size:10px;color:var(--mut)">${rp.age}y • ${rp.regionName} • ${rp.pers}</div></div>
      <button class="btn r-btn" ${!dateInfo.isOpen||ban||me.budget<fee||me.ready?'disabled':''} onclick="signScouted(${rIdx},${fee})">Al (${fee}M)</button></div>`;
    }).join('') : '');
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

  const ownedAssets = pres.assets || [];
  const totalAssetInc = ownedAssets.reduce((s, aid) => s + (PRES_ASSETS.find(x => x.id === aid)?.inc || 0), 0);
  $('presProfileBox').innerHTML = `<h3>🎩 Başkanlık Makamı & Şahsi Servet</h3>
    <div class="cbox" style="border-color:var(--pur)">
      <div style="display:flex;justify-content:space-between;align-items:center"><b>👤 Başkan ${user}</b><span class="bdg bg-p">Servet: ${pres.wealth.toFixed(1)} M€</span></div>
      <div style="font-size:12px;color:var(--blu);margin-top:4px">${pres.jobTitle}</div>
      <div style="font-size:11px;color:var(--mut);margin-top:3px">Haftalık İş Geliri: <b>+${(pres.jobInc||2.5).toFixed(1)} M€</b> • Taşınmaz Kira Geliri: <b>+${totalAssetInc.toFixed(1)} M€</b></div>
    </div>
    <button class="btn b-pur" ${pres.wealth<10||me.ready?'disabled':''} onclick="capitalBoost()">💼 Şahsi Servetten Kulübe Aktar (-10 M€ Şahsi / +10 M€ Kulüp)</button>`;

  $('presAssetsBox').innerHTML = `<h3>🏛️ Şahsi Taşınmazlar & Yatırımlar</h3>
    <p style="font-size:11px;color:var(--mut);margin:0 0 8px 0">Kişisel servetinle mülk ve işletme satın alarak pasif gelirini büyüt ve kulübüne prestij kazandır:</p>` +
    PRES_ASSETS.map(a => {
      const hasIt = ownedAssets.includes(a.id);
      return `<div class="row"><div><b>${a.name}</b> ${hasIt?'<span class="bdg bg-g">✅ Sahipsin</span>':''}<div style="font-size:11px;color:var(--mut)">${a.desc}</div></div>
      <button class="btn r-btn b-wrn" ${hasIt||pres.wealth<a.cost?'disabled':''} onclick="buyAsset('${a.id}')">${hasIt?'Alındı':a.cost+' M€'}</button></div>`;
    }).join('');

  $('stBody').innerHTML = sorted.map((t,i)=>`<tr><td>${i+1}</td><td><div style="display:flex;align-items:center;gap:6px">${getCrest(t, 22)}<div><b style="color:${t.color}">${t.name}</b> ${!t.isBot&&t.ready?'✅':''}<br><span style="font-size:10px;color:var(--mut)">${t.owner ? '👤 '+t.owner : '🤖 BOT'} • Güç:${getPower(t)}</span></div></div></td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('');
  $('leagueFixBox').innerHTML = (data.fixture || []).map((rnd, idx) => `<div class="cbox"><b style="color:var(--blu)">${idx+1}. Hafta (${getGameDate(idx+1).text})</b>` +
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
  $('euroBox').innerHTML = `<h3>🌍 Avrupa Kupaları Hedefi</h3><p style="font-size:12px;color:var(--mut)">Sezon sonunda Süper Lig'i <b>İlk 3</b> sırada bitiren kulüpler Avrupa Kupası katılım ödülü (+9M€ / +6M€ / +4M€) ve prestij yıldızı kazanır!</p>`;
  $('nBox').innerHTML = (data.news||[]).map(n=>`<div class="log">${n}</div>`).join('');
}
window.pickTeam = async tid => {
  const t = data.teams[tid]; if (t.owner) return alert("Bu kulüp alındı!");
  const randDil = Math.random() < 0.7 ? pickRandomDilemma(t) : null;
  await dbPatch(`rooms_v23/${room}/teams/${tid}`, { owner:user, isBot:false, ready:false, activeDilemma:randDil });
  await dbPatch(`rooms_v23/${room}/users/${user}`, { teamId:tid });
  const n = data.news || []; n.unshift(`✍️ ${user}, ${t.name} kulübünün yeni başkanı oldu! (Kasa: ${t.budget} M€)`);
  await dbPatch(`rooms_v23/${room}`, { news:n.slice(0,50) }); refresh();
};

const myTid = () => data.users[user].teamId;

// 📱 Başkanın Resmi Sosyal Medya Paylaşımı (AI Destekli)
window.postPresTweet = async type => {
  const me = data.teams[myTid()];
  if (!me || me.tweeted) return;
  let prompt = "", fb = {}, morDelta = 0, budDelta = 0, fanDelta = 15;
  if (type === 'trash') {
    prompt = `${me.name} kulübü başkanı ${user} olarak Süper Lig'deki rakiplere gözdağı veren iddialı bir tweet at.`;
    fb = { user:`@${me.name.replace(/\s+/g,'')}_Baskan`, tag:"🎯 Gözdağı", text:`Biz sahada konuşuruz! Kimse ${me.name} büyüklüğünü test etmeye kalkmasın! #HedefŞampiyonluk` };
    morDelta = 3; fanDelta = 25;
  } else if (type === 'unity') {
    prompt = `${me.name} kulübü başkanı olarak taraftarlara birlik, beraberlik ve kenetlenme çağrısı yapan duygusal bir tweet at.`;
    fb = { user:`@${me.name.replace(/\s+/g,'')}_Resmi`, tag:"🔥 Kenetlenme", text:`Gün birlik olma günüdür! Büyük ${me.name} taraftarıyla birlikte tüm zorlukları aşacağız! #OmuzOmuza` };
    morDelta = 5; fanDelta = 20;
  } else {
    prompt = `${me.name} kulübü başkanı olarak TFF ve hakem kararlarını sert dille eleştiren resmi bir bildiri tweeti at.`;
    fb = { user:`@${me.name.replace(/\s+/g,'')}_Resmi`, tag:"⚖️ Resmi Bildiri", text:`Adalet herkes için geçerlidir! ${me.name} hakkını kimseye yedirmeyeceğiz! #Adaletİstiyoruz` };
    morDelta = 6; fanDelta = 35;
    if (Math.random() < 0.4) budDelta = -1.5;
  }
  const tw = await generateAITweet(prompt, fb);
  const tweets = [tw, ...(data.tweets || [])].slice(0, 15);
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, {
    tweeted: true, morale: Math.min(100, me.morale + morDelta),
    fans: (me.fans || 150) + fanDelta, budget: +(me.budget + budDelta).toFixed(1)
  });
  await dbPatch(`rooms_v23/${room}`, { tweets });
  showFloater(budDelta < 0 ? "📱 Tweet Atıldı (-1.5M€ PFDK Cezası!)" : `📱 Tweet Atıldı (+${fanDelta}B Takipçi)`, "#38bdf8");
  refresh();
};

window.giveMatchPrime = async () => {
  const me = data.teams[myTid()]; if (me.matchPrime || me.budget < 1.5) return;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget-1.5).toFixed(1), matchPrime:true });
  showFloater("-1.5 M€ • Prim Dağıtıldı!", "#fbbf24"); refresh();
};

window.makeDerbyBet = async oppId => {
  const me = data.teams[myTid()]; if (me.budget < 2) return;
  const bets = data.bets || [];
  bets.push({ t1: me.id, t2: oppId, amount: 2 });
  await dbPatch(`rooms_v23/${room}`, { bets });
  showFloater("🎲 2 M€ Derbi İddiası Açıldı!", "#c084fc"); refresh();
};

window.toggleSale = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  if (!p.onSale && isClubLegend(p)) {
    if (!confirm(`⚠️ DİKKAT: ${p.name} bir KULÜP EFSANESİ! Satılık listesine koyarsan taraftar tepki gösterecek (-10 Moral). Emin misin?`)) return;
    me.morale = Math.max(15, me.morale - 10);
  }
  p.onSale = !p.onSale;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { squad: me.squad, morale: me.morale });
  showFloater(p.onSale ? `🏷️ ${p.name} Satılık Listesinde` : `Listeden Çekildi`, "#fbbf24"); refresh();
};

window.sendScout = async (regId, cost) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  if (me.budget < cost) return;
  const missions = me.scoutMissions || [];
  if (missions.some(m => m.regId === regId)) return;
  missions.push({ regId, weeksLeft: 2 });
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget: +(me.budget - cost).toFixed(1), scoutMissions: missions });
  showFloater(`🕵️ Scout Ekibi Yola Çıktı (2 Hf)`, "#38bdf8"); refresh();
};

window.signScouted = async (rIdx, fee) => {
  if (!getGameDate(data.week).isOpen) return alert("Transfer dönemi kapalı!");
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const reports = me.scoutReports || [];
  const pl = reports[rIdx]; if (!pl || me.budget < fee) return;
  pl.tier = 'A'; pl.joined = getGameDate(data.week).text; pl.contract = 4; pl.seasonsAtClub = 0; pl.id = "pl_" + Date.now();
  me.squad.push(pl);
  reports.splice(rIdx, 1);
  me.budget = +(me.budget - fee).toFixed(1);
  const n = data.news || []; n.unshift(`🕵️ SCOUT TRANSFERİ: ${me.name}, keşfettiği ${pl.name} (${pl.pos} • ${pl.ovr}) ile sözleşme imzaladı!`);
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget: me.budget, squad: me.squad, scoutReports: reports });
  await dbPatch(`rooms_v23/${room}`, { news: n.slice(0,50) });
  showFloater(`-${fee} M€ • ${pl.name} İmzayı Attı!`, "#34d399"); refresh();
};
window.openNego = (src, idx, fee) => {
  const me = data.teams[myTid()], pl = (data.market || [])[idx];
  if (!pl) return;
  const reqRep = pl.ovr >= 85 ? 4 : (pl.ovr >= 80 ? 3 : 2);
  const repDiff = (me.rep || 3) - reqRep;
  const minSignBonus = repDiff < 0 ? Math.abs(repDiff) * 2.5 : 0.5;
  negoTarget = { src, idx, fee, pl, bonus: minSignBonus, years: 3, agentQuote: "🤖 Menajer masaya oturuyor..." };
  renderNegoModal();

  // 🤖 AI Menajer & Oyuncu Pazarlık Mesajı
  fetchAIMatchText(
    `${pl.pers} karakterli ${pl.ovr} reytingli futbolcu ${pl.name} menajeri olarak ${me.name} başkanıyla transfer pazarlığı yapıyorsun. Kısa, karakterine uygun bir pazarlık cümlesi söyle.`,
    `🕴️ Menajer: "Oyuncum ${pl.name} (${pl.pers}) ${me.name} projesine sıcak bakıyor ama şartlarımızı zorlamanı bekliyoruz Başkan!"`
  ).then(q => {
    if (negoTarget && negoTarget.pl.name === pl.name) {
      negoTarget.agentQuote = q;
      const qEl = $('aiAgentBox');
      if (qEl) qEl.innerText = q;
    }
  });
};

function renderNegoModal() {
  if (!negoTarget) return;
  const { pl, fee, bonus, years, agentQuote } = negoTarget;
  const me = data.teams[myTid()];
  const reqRep = pl.ovr >= 85 ? 4 : (pl.ovr >= 80 ? 3 : 2);
  const totalCost = +(fee + bonus).toFixed(1);
  $('negoModal').classList.remove('hid');
  $('negoContent').innerHTML = `<h3>✍️ AI Oyuncu & Menajer Masası</h3>
    <div id="aiAgentBox" style="background:rgba(56,189,248,.12);border:1px solid #38bdf8;border-radius:10px;padding:8px;margin-bottom:8px;font-size:11.5px;color:#e0f2fe">${agentQuote}</div>
    <div class="cbox"><b>${pl.nat||''} ${pl.name}</b> <span class="bdg bg-b">${pl.pos} • ${pl.ovr}</span>
    <div style="font-size:11px;color:var(--mut);margin-top:4px">Karakter: <b>${pl.pers}</b> • İstenen Prestij: ${'⭐'.repeat(reqRep)} (Senin: ${'⭐'.repeat(me.rep||3)})</div></div>
    <div class="row"><span>İmza Bedeli:</span><b>${fee} M€</b></div>
    <div class="row"><span>Menajer Komisyonu:</span>
      <div style="display:flex;align-items:center;gap:6px">
        <button class="btn r-btn b-sec" onclick="adjNegoBonus(-0.5)">-</button><b>${bonus.toFixed(1)} M€</b><button class="btn r-btn b-sec" onclick="adjNegoBonus(0.5)">+</button>
      </div>
    </div>
    <div class="row"><span>Sözleşme:</span><b>${years} Yıl</b></div>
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
  const newPl = {...pl, tier:'A', joined:getGameDate(data.week).text, contract:years, goals:0, assists:0, seasonsAtClub:0, onSale:false, id:"pl_"+Date.now()};
  const sq = [...me.squad, newPl]; const newMkt = data.market.filter((_,i)=>i!==idx);
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-totalCost).toFixed(1),squad:sq,morale:Math.min(100,me.morale+6)});
  const n=data.news||[]; n.unshift(`🚨 İMZA TÖRENİ: ${me.name}, serbest oyuncu ${pl.name} (${pl.pos} • ${pl.ovr}) ile sözleşme imzaladı!`);
  await dbPatch(`rooms_v23/${room}`,{market:newMkt, news:n.slice(0,50)});
  $('negoModal').classList.add('hid'); negoTarget = null;
  showFloater(`-${totalCost} M€ • ${pl.name} İmzayı Attı!`, "#38bdf8"); refresh();
};
window.sendOffer = async (toTid, plId, amount) => {
  if (!getGameDate(data.week).isOpen) return alert("Transfer dönemi kapalı!");
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const targetT = JSON.parse(JSON.stringify(data.teams[toTid]));
  const plIdx = (targetT?.squad || []).findIndex(x => x.id === plId);
  if (plIdx === -1 || me.budget < amount) return;
  const pl = targetT.squad[plIdx], n = data.news || [];

  if (targetT.isBot) {
    const aCount = (targetT.squad || []).filter(x => x.tier === 'A').length;
    const minAccept = +(pl.val * 0.95).toFixed(1);
    if (aCount <= 11) return alert(`${targetT.name} kadro yetersizliğinden satışı iptal etti!`);
    if (amount >= minAccept) {
      targetT.squad.splice(plIdx, 1);
      pl.joined = getGameDate(data.week).text; pl.contract = 3; pl.seasonsAtClub = 0; pl.onSale = false; pl.tier = 'A';
      me.squad.push(pl);
      me.budget = +(me.budget - amount).toFixed(1);
      targetT.budget = +(targetT.budget + amount).toFixed(1);
      n.unshift(`🤝 TRANSFER: ${me.name}, ${targetT.name} listesindeki ${pl.name} (${pl.ovr}) için ${amount} M€ ödedi!`);
      await dbPatch(`rooms_v23/${room}/teams/${me.id}`, me);
      await dbPatch(`rooms_v23/${room}/teams/${targetT.id}`, targetT);
      await dbPatch(`rooms_v23/${room}`, { news: n.slice(0,50) });
      showFloater(`-${amount} M€ • ${pl.name} Transfer Edildi!`, "#34d399"); refresh();
    } else alert(`❌ ${targetT.name} teklifini reddetti! En az ${minAccept} M€ istiyorlar.`);
    return;
  }

  const offers = data.offers || [];
  offers.push({ id:"off_"+Date.now(), fromTeam:me.id, fromName:me.name, toTeam:toTid, playerId:plId, playerName:pl.name, playerOvr:pl.ovr, amount });
  await dbPatch(`rooms_v23/${room}`, { offers });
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
    pl.joined = getGameDate(data.week).text; pl.contract = 3; pl.seasonsAtClub = 0; pl.onSale = false; pl.tier = 'A';
    buyer.squad.push(pl);
    buyer.budget = +(buyer.budget - off.amount).toFixed(1);
    seller.budget = +(seller.budget + off.amount).toFixed(1);
    n.unshift(`🤝 SATIŞ TAMAM: ${buyer.name}, ${seller.name} oyuncusu ${pl.name} için ${off.amount} M€ ödedi!`);
    await dbPatch(`rooms_v23/${room}/teams/${seller.id}`, seller);
    await dbPatch(`rooms_v23/${room}/teams/${buyer.id}`, buyer);
  } else n.unshift(`❌ TRANSFER REDDİ: ${seller.name}, ${buyer.name} kulübünün ${off.playerName} teklifini reddetti.`);
  await dbPatch(`rooms_v23/${room}`, { offers: rest, news: n.slice(0,50) }); refresh();
};

window.resolveDil = async isYes => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const d = DILEMMAS.find(x => x.id === me.activeDilemma);
  if (!d) return;
  const msg = isYes ? d.applyYes(me) : d.applyNo(me);
  me.activeDilemma = null;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, me);
  const n = data.news || []; n.unshift(`⚡ KARAR: ${msg}`);
  await dbPatch(`rooms_v23/${room}`, { news:n.slice(0,50) }); refresh();
};

window.capitalBoost = async () => {
  const me = data.teams[myTid()], uObj = data.users[user];
  const pres = uObj.pres || { wealth: 0 };
  if (pres.wealth < 10) return alert("❌ Şahsi servetin yetersiz! Önce iş/taşınmaz gelirleriyle servetini büyüt.");
  pres.wealth = +(pres.wealth - 10).toFixed(1);
  await dbPatch(`rooms_v23/${room}/users/${user}`, { pres });
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget+10).toFixed(1), congress:Math.min(100,(me.congress??80)+4) });
  showFloater("-10 M€ Şahsi Servet -> +10 M€ Kulüp!", "#c084fc"); refresh();
};
window.buyAsset = async aid => {
  const uObj = data.users[user], pres = uObj.pres || { wealth: 0, assets: [] };
  const asset = PRES_ASSETS.find(x => x.id === aid);
  if (!asset || (pres.assets||[]).includes(aid) || pres.wealth < asset.cost) return;
  pres.wealth = +(pres.wealth - asset.cost).toFixed(1);
  pres.assets = [...(pres.assets || []), aid];
  await dbPatch(`rooms_v23/${room}/users/${user}`, { pres });
  if (asset.repBonus > 0) {
    const me = data.teams[myTid()];
    await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { rep: Math.min(5, (me.rep || 3) + asset.repBonus) });
  }
  showFloater(`🏛️ ${asset.name} Satın Alındı!`, "#fbbf24"); refresh();
};

window.signSponsor = async spId => {
  const me = data.teams[myTid()], sp = SPONSORS.find(x => x.id === spId);
  if (!sp || me.sponsor) return;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget + sp.advance).toFixed(1), sponsor:sp.id });
  showFloater(`+${sp.advance} M€ Sponsorluk!`, "#38bdf8"); refresh();
};

window.signStdSponsor = async stId => {
  const me = data.teams[myTid()], sp = STADIUM_SPONSORS.find(x => x.id === stId);
  if (!sp || me.stdSponsor) return;
  const cong = sp.id === 'st_tech' ? Math.max(10,(me.congress??80)-4) : (me.congress??80);
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget + sp.advance).toFixed(1), stdSponsor:sp.id, stdName:`${me.name} ${sp.suffix}`, congress:cong });
  showFloater(`+${sp.advance} M€ Stadyum İsim Hakkı!`, "#fbbf24"); refresh();
};

window.takeLoan = async () => {
  const me = data.teams[myTid()]; if ((me.loanWeeks || 0) > 0) return;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget + 15).toFixed(1), loanWeeks:8 });
  showFloater("+15 M€ Banka Kredisi", "#fbbf24"); refresh();
};

window.factorIncome = async () => {
  const me = data.teams[myTid()]; if ((me.factorWeeks || 0) > 0) return;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget:+(me.budget + 12).toFixed(1), factorWeeks:8 });
  showFloater("+12 M€ Faktoring Nakdi", "#38bdf8"); refresh();
};

window.renewPl = async (idx, cost) => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p || me.budget < cost) return;
  me.budget = +(me.budget - cost).toFixed(1); p.contract = 3; p.wage = +((p.wage || 0.3) * 1.2).toFixed(2);
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { budget: me.budget, squad: me.squad });
  showFloater(`-${cost} M€ • Kontrat Uzatıldı`, "#34d399"); refresh();
};

window.promotePl = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  p.tier = 'A'; p.contract = 4; p.joined = getGameDate(data.week).text;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { squad: me.squad });
  showFloater(`⬆️ ${p.name} A Takımda!`, "#38bdf8"); refresh();
};

window.loanOutPl = async idx => {
  const me = JSON.parse(JSON.stringify(data.teams[myTid()]));
  const p = me.squad[idx]; if (!p) return;
  p.tier = 'LOAN';
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`, { squad: me.squad });
  showFloater(`✈️ ${p.name} Kiralandı`, "#c084fc"); refresh();
};

$('bTrain').onclick = async () => { const me=data.teams[myTid()], lv=me.trainLv||1, cst=lv*7; if(lv<5 && me.budget>=cst){ await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),trainLv:lv+1}); showFloater(`🏋️ Antrenman Sv.${lv+1}`, "#38bdf8"); refresh(); } };
$('bAcad').onclick = async () => { const me=data.teams[myTid()], lv=me.acadLv||1, cst=lv*8; if(lv<5 && me.budget>=cst){ await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),acadLv:lv+1}); showFloater(`🌱 Akademi Sv.${lv+1}`, "#34d399"); refresh(); } };
$('bStore').onclick = async () => { const me=data.teams[myTid()], lv=me.storeLv||1, cst=lv*6; if(lv<5 && me.budget>=cst){ await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),storeLv:lv+1}); showFloater(`🛍️ Mağaza Sv.${lv+1}`, "#fbbf24"); refresh(); } };
$('bStd').onclick = async () => { const me=data.teams[myTid()]; if(me.budget>=8){ await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-8).toFixed(1),stadium:me.stadium+5000}); showFloater("+5.000 Kapasite", "#34d399"); refresh(); } };

window.hireC = async cid => {
  const me=data.teams[myTid()], oc=getC(me.coachId), nc=getC(cid), tot=+(nc.fee+oc.sev).toFixed(1);
  const taken = Object.values(data.teams).some(t => t.coachId === cid);
  if(taken || me.budget<tot) return;
  await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-tot).toFixed(1),coachId:cid,trust:80});
  const n=data.news||[]; n.unshift(`👔 HOCA DEĞİŞİMİ: ${me.name}, ${nc.name} (${nc.style}) ile anlaştı!`);
  await dbPatch(`rooms_v23/${room}`,{news:n.slice(0,50)}); showFloater(`👔 ${nc.name} İmzayı Attı!`, "#38bdf8"); refresh();
};

window.upS = async (k,cst) => { const me=data.teams[myTid()], st={...(me.staff||{scout:1,finance:1,medical:1,youth:1})}; if(me.budget>=cst&&st[k]<5){st[k]++; await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),staff:st}); showFloater("💼 Ekip Seviyesi Arttı!", "#34d399"); refresh();} };
$('selTck').onchange = async () => { await dbPatch(`rooms_v23/${room}/teams/${myTid()}`,{ticket:$('selTck').value}); refresh(); };
$('bRdy').onclick = async () => { const me=data.teams[myTid()]; await dbPatch(`rooms_v23/${room}/teams/${me.id}`,{ready:!me.ready}); refresh(); };

document.querySelectorAll('.tab').forEach(el => el.onclick = () => {
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('act')); el.classList.add('act');
  ['Home','Office','Squad','Transfer','Pres','League','Cup'].forEach(x=>$('t'+x).classList.toggle('hid', x!==el.dataset.t));
});
window.logout = () => { localStorage.removeItem('fk_r23'); localStorage.removeItem('fk_u23'); location.reload(); };
