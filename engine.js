const DB_BASE = ["https://", "baskanlikoyunu-4184a-default-rtdb", ".", "firebaseio", ".", "com"].join("");
const dbGet = async p => (await fetch(`${DB_BASE}/${p}.json`)).json();
const dbPut = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PUT", body:JSON.stringify(d)})).json();
const dbPatch = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PATCH", body:JSON.stringify(d)})).json();

let room = localStorage.getItem('fk_r22') || '';
let user = localStorage.getItem('fk_u22') || '';
let data = null, timer = null, subTab = 'A', lTab = 'tab', trTab = 'wld', bidAdj = {}, negoTarget = null;
var $ = id => document.getElementById(id);
const getC = id => COACHES.find(c=>c.id===id) || COACHES[0];

function showFloater(txt, color="#34d399") {
  const el = document.createElement('div');
  el.className = 'floater'; el.style.color = color; el.innerText = txt;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

function generateFixture(teamIds) {
  const arr = [...teamIds], rounds = [];
  for (let r = 0; r < arr.length - 1; r++) {
    const matches = [];
    for (let i = 0; i < arr.length / 2; i++) {
      const h = r % 2 === 0 ? arr[i] : arr[arr.length - 1 - i];
      const a = r % 2 === 0 ? arr[arr.length - 1 - i] : arr[i];
      matches.push({ h, a, gH: null, gA: null });
    }
    rounds.push(matches);
    arr.splice(1, 0, arr.pop());
  }
  return rounds;
}

function generateCup(teamIds) {
  const sh = [...teamIds].sort(() => Math.random() - 0.5);
  return {
    round: "Çeyrek Final (Ön Eleme)",
    matches: [{h:sh[0],a:sh[1],w:null},{h:sh[2],a:sh[3],w:null},{h:sh[4],a:sh[5],w:null},{h:sh[6],a:sh[7],w:null}],
    byes: [sh[8], sh[9], sh[10], sh[11]], champ: null
  };
}
if (room && user) startSync(room);

function mkPresProfile() {
  const job = PRES_JOBS[Math.floor(Math.random() * PRES_JOBS.length)];
  return { jobTitle: job.title, jobInc: job.weeklyInc, wealth: job.startWealth, assets: [] };
}

$('loginBtn').onclick = async () => {
  const r = $('rIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  const u = $('uIn').value.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
  const pw = $('pIn').value.trim();
  if (!r || !u || !pw) return alert("Bilgileri eksiksiz girin!");
  $('loginBtn').disabled = true; $('errBox').innerText = "Bağlanıyor...";
  try {
    let snap = await dbGet(`rooms_v22/${r}`);
    if (!snap) {
      const teamsObj = {}, ids = [];
      PRESET_TEAMS.forEach(t => {
        ids.push(t.id);
        teamsObj[t.id] = {
          id:t.id, name:t.name, color:t.color, c2:t.c2, icon:t.icon, owner:null, isBot:true,
          budget:t.budget, stadium:t.stadium, stdName:t.name+" Stadyumu", morale:t.morale,
          ticket:'normal', press:'calm', storeLv:1, trainLv:1, acadLv:1, rep:t.rep||3, congress:80, ffpWarn:0,
          coachId:t.coachId||'c6', trust:75, staff:{scout:1,finance:1,medical:1,youth:1}, trophies:[],
          scoutMissions:[], scoutReports:[], squad:buildSquad(t), ready:true,
          played:0, won:0, drawn:0, lost:0, gf:0, ga:0, pts:0
        };
      });
      snap = {
        week:1, hostUser:u, users:{[u]:{pass:pw, teamId:null, pres:mkPresProfile()}},
        teams:teamsObj, market:genMarket(1), offers:[], bets:[],
        fixture:generateFixture(ids), cup:generateCup(ids),
        news:[`🎉 ${r} Süper Ligi 1 Temmuz 2026 itibarıyla kuruldu!`]
      };
      await dbPut(`rooms_v22/${r}`, snap);
    } else {
      const users = snap.users || {};
      if (users[u]) {
        if (users[u].pass !== pw) { $('errBox').innerText = "❌ Hatalı şifre!"; $('loginBtn').disabled = false; return; }
      } else {
        await dbPut(`rooms_v22/${r}/users/${u}`, {pass:pw, teamId:null, pres:mkPresProfile()});
      }
    }
    localStorage.setItem('fk_r22', r); localStorage.setItem('fk_u22', u);
    room = r; user = u; startSync(r);
  } catch (e) {
    $('errBox').innerText = "Bağlantı hatası: " + e.message; $('loginBtn').disabled = false;
  }
};
async function refresh() {
  const d = await dbGet(`rooms_v22/${room}`);
  if (d) { data = d; render(); }
}

function startSync(r) {
  $('loginBox').classList.add('hid');
  refresh();
  if (timer) clearInterval(timer);
  timer = setInterval(refresh, 3000);
}

const getPower = t => {
  const coach = getC(t?.coachId);
  const { XI } = getBestLineup(t, coach);
  const valid = XI.filter(s => s.player);
  if (!valid.length) return 58;
  return Math.round(valid.reduce((s, slot) => s + slot.player.eff, 0) / valid.length);
};

function cash(t) {
  const c = getC(t.coachId), st = t.staff || {scout:1,finance:1,medical:1,youth:1};
  const pow = getPower(t), tp = t.ticket==='low'?18:(t.ticket==='high'?52:34);
  const storeInc = (t.storeLv || 1) * 0.55 * Math.max(0.5, t.morale / 80);
  const factorCut = (t.factorWeeks || 0) > 0 ? 1.8 : 0;
  const tvAndComm = 2.8 + (pow * 0.032) + ((st.finance - 1) * 0.9) + storeInc - factorCut;
  const boykot = (t.ticket === 'high' && t.morale < 55) ? 0.45 : 1;
  const matchDay = (t.stadium * Math.min(1, (t.morale / 100) + 0.2) * tp * boykot) / 1e6;
  const inc = tvAndComm + matchDay;
  const playerWages = (t.squad || []).reduce((s, p) => s + (p.wage || 0.22), 0) * 0.25;
  const exp = playerWages + c.sal + ((st.scout + st.finance + st.medical + st.youth) * 0.18);
  return +(inc - exp).toFixed(1);
}

function addMatchStats(t, goals, fixedScorers=[]) {
  const active = (t.squad || []).filter(p => p.tier === 'A' && !(p.injury > 0) && !(p.suspended > 0) && p.pos !== 'KL');
  if (!active.length) return;
  for (let g = 0; g < goals; g++) {
    let sc = fixedScorers[g] ? active.find(p => p.name === fixedScorers[g]) : null;
    if (!sc) {
      const scorers = active.filter(p => p.pos === 'FV' || p.pos === 'OS');
      const pool = scorers.length ? scorers : active;
      sc = pool[Math.floor(Math.random() * pool.length)];
    }
    sc.goals = (sc.goals || 0) + 1;
    if (Math.random() < 0.75 && active.length > 1) {
      const asPool = active.filter(p => p.id !== sc.id);
      const as = asPool[Math.floor(Math.random() * asPool.length)];
      as.assists = (as.assists || 0) + 1;
    }
  }
}

function simSingleMatch(a, b) {
  const ca = getC(a.coachId), cb = getC(b.coachId);
  const pa = getPower(a), pb = getPower(b), ma = (a.staff?.medical||1)-1, mb = (b.staff?.medical||1)-1;
  const primeA = a.matchPrime ? 2.5 : 0, primeB = b.matchPrime ? 2.5 : 0;
  const gA = Math.max(0, Math.round(((pa+ca.atk+ma+primeA+(a.morale-50)*.15)-(pb+cb.def+mb))*.13+1.1+(Math.random()*2.2-.8)));
  const gB = Math.max(0, Math.round(((pb+cb.atk+mb+primeB+(b.morale-50)*.15)-(pa+ca.def+ma))*.13+1.1+(Math.random()*2.2-.8)));
  return { gA, gB };
}
$('bSim').onclick = async () => {
  const teams = JSON.parse(JSON.stringify(data.teams)), keys = Object.keys(teams);
  const users = JSON.parse(JSON.stringify(data.users || {}));
  const nextWeek = data.week + 1;
  const dateInfo = getGameDate(nextWeek);
  const logs = [`📅 --- ${dateInfo.text} (${nextWeek}. Hafta) ---`];
  const roundIdx = (data.week - 1) % 11;
  const fixture = JSON.parse(JSON.stringify(data.fixture || generateFixture(keys)));
  const roundMatches = fixture[roundIdx] || [];
  const myTidNow = users[user]?.teamId;
  const myMatchObj = roundMatches.find(m => m.h === myTidNow || m.a === myTidNow);

  const finalizeWeek = async (liveRes) => {
    roundMatches.forEach(m => {
      const a = teams[m.h], b = teams[m.a];
      if (!a || !b) return;
      let gA, gB, scA = [], scB = [];
      if (liveRes && myMatchObj && m.h === myMatchObj.h && m.a === myMatchObj.a) {
        gA = liveRes.gA; gB = liveRes.gB; scA = liveRes.scA || []; scB = liveRes.scB || [];
        if (liveRes.cost > 0 && teams[myTidNow]) teams[myTidNow].budget = +(teams[myTidNow].budget - liveRes.cost).toFixed(1);
      } else {
        const res = simSingleMatch(a, b);
        gA = res.gA; gB = res.gB;
      }
      m.gH = gA; m.gA = gB;
      a.played++; b.played++; a.gf+=gA; a.ga+=gB; b.gf+=gB; b.ga+=gA;
      addMatchStats(a, gA, scA); addMatchStats(b, gB, scB);
      const wonA = gA > gB, wonB = gB > gA;
      if (wonA) { a.won++; a.pts+=3; a.budget=+(a.budget+1.2).toFixed(1); b.lost++; a.morale=Math.min(100,a.morale+4); b.morale=Math.max(20,b.morale-4); a.trust=Math.min(100,(a.trust??75)+5); b.trust=Math.max(10,(b.trust??75)-6); a.congress=Math.min(100,(a.congress??80)+3); b.congress=Math.max(10,(b.congress??80)-4); }
      else if (wonB) { b.won++; b.pts+=3; b.budget=+(b.budget+1.2).toFixed(1); a.lost++; b.morale=Math.min(100,b.morale+4); a.morale=Math.max(20,a.morale-4); b.trust=Math.min(100,(b.trust??75)+5); a.trust=Math.max(10,(a.trust??75)-6); b.congress=Math.min(100,(b.congress??80)+3); a.congress=Math.max(10,(a.congress??80)-4); }
      else { a.drawn++; b.drawn++; a.pts++; b.pts++; a.budget=+(a.budget+0.5).toFixed(1); b.budget=+(b.budget+0.5).toFixed(1); }

      [a, b].forEach((tm, idx) => {
        tm.matchPrime = false;
        if (tm.isBot) return;
        const won = idx === 0 ? wonA : wonB;
        if (tm.press === 'calm') tm.trust = Math.min(100, (tm.trust??75) + 2);
        if (tm.press === 'ref') { tm.morale = Math.min(100, tm.morale + 5); if (Math.random() < 0.35) { tm.budget = +(tm.budget - 1.5).toFixed(1); logs.push(`⚖️ PFDK: ${tm.name} başkanına -1.5 M€ ceza!`); } }
        if (tm.press === 'hype') { tm.morale = Math.max(15, Math.min(100, tm.morale + (won ? 8 : -8))); tm.congress = Math.max(10, Math.min(100, (tm.congress??80) + (won ? 4 : -6))); }
      });
      logs.push(`⚽ ${a.name} ${gA} - ${gB} ${b.name}`);
    });
    const activeBets = data.bets || [];
    activeBets.forEach(bt => {
      const m = roundMatches.find(x => (x.h === bt.t1 && x.a === bt.t2) || (x.h === bt.t2 && x.a === bt.t1));
      if (m && m.gH !== m.gA) {
        const winnerId = m.gH > m.gA ? m.h : m.a;
        const loserId = winnerId === bt.t1 ? bt.t2 : bt.t1;
        teams[winnerId].budget = +(teams[winnerId].budget + bt.amount).toFixed(1);
        teams[loserId].budget = +(teams[loserId].budget - bt.amount).toFixed(1);
        logs.push(`🎲 DERBİ İDDİASI: ${teams[winnerId].name}, ${teams[loserId].name} başkanından ${bt.amount} M€ kazandı!`);
      }
    });

    const cup = JSON.parse(JSON.stringify(data.cup || generateCup(keys)));
    if ([3, 6, 9].includes(roundIdx + 1) && !cup.champ) {
      const winners = [];
      cup.matches.forEach(cm => {
        const ca = teams[cm.h], cb = teams[cm.a];
        const res = simSingleMatch(ca, cb);
        const winId = res.gA >= res.gB ? ca.id : cb.id;
        cm.w = winId; winners.push(winId);
        teams[winId].budget = +(teams[winId].budget + 2.5).toFixed(1);
        logs.push(`🏅 KUPA: ${teams[winId].name} tur atladı (+2.5 M€)!`);
      });
      if (roundIdx + 1 === 3) {
        const next8 = [...winners, ...(cup.byes || [])];
        cup.round = "Çeyrek Final";
        cup.matches = [{h:next8[0],a:next8[1],w:null},{h:next8[2],a:next8[3],w:null},{h:next8[4],a:next8[5],w:null},{h:next8[6],a:next8[7],w:null}];
      } else if (roundIdx + 1 === 6) {
        cup.round = "Yarı Final";
        cup.matches = [{h:winners[0],a:winners[1],w:null},{h:winners[2],a:winners[3],w:null}];
      } else if (roundIdx + 1 === 9) {
        const fin = simSingleMatch(teams[winners[0]], teams[winners[1]]);
        const cWin = fin.gA >= fin.gB ? winners[0] : winners[1];
        cup.champ = cWin; cup.round = "Tamamlandı";
        teams[cWin].budget = +(teams[cWin].budget + 10).toFixed(1);
        teams[cWin].rep = Math.min(5, (teams[cWin].rep||3) + 1);
        teams[cWin].trophies = [...(teams[cWin].trophies||[]), `🏅 Sezon ${Math.ceil(data.week/11)} Başkanlık Kupası`];
        logs.unshift(`🏅 BAŞKANLIK KUPASI ŞAMPİYONU: ${teams[cWin].name} (+10 M€ & +1 Prestij)!`);
      }
    }

    const isNewSeason = (nextWeek - 1) % 11 === 0;
    const sortedNow = Object.values(teams).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
    if (isNewSeason) {
      const sNo = (nextWeek - 1) / 11;
      const champ = sortedNow[0];
      champ.budget = +(champ.budget + 16).toFixed(1);
      champ.rep = Math.min(5, (champ.rep||3) + 1);
      champ.trophies = [...(champ.trophies||[]), `🏆 Sezon ${sNo} Süper Lig Şampiyonu`];
      sortedNow.slice(0, 3).forEach((eu, idx) => {
        const prize = [12, 8, 5][idx];
        eu.budget = +(eu.budget + prize).toFixed(1);
        logs.push(`🌍 AVRUPA KUPASI: ${eu.name} Avrupa katılım ödülü kazandı (+${prize} M€)!`);
      });
      logs.unshift(`🏆 SEZON ${sNo} ŞAMPİYONU: ${champ.name}!`);
    }
    const offers = JSON.parse(JSON.stringify(data.offers || []));

    keys.forEach(k => {
      const t = teams[k], c = getC(t.coachId), st = t.staff || {scout:1,finance:1,medical:1,youth:1};
      const trainLv = t.trainLv || 1, acadLv = t.acadLv || 1;
      if (t.ticket === 'low') t.morale = Math.min(100, t.morale + 3);
      if (t.ticket === 'high') t.morale = Math.max(15, t.morale - 4);
      t.morale = Math.max(15, Math.min(100, t.morale + c.mor));

      t.squad = (t.squad || []).map(p => {
        if ((p.injury || 0) > 0) p.injury -= 1;
        if ((p.suspended || 0) > 0) {
          p.suspended -= 1;
          if (p.suspended === 0) {
            p.tier = 'A';
            if (!t.isBot) logs.push(`✅ KADRO AFFI: ${p.name} 2 haftalık cezasını tamamladı ve A Takıma döndü.`);
          }
        }
        if (Math.random() < 0.35) p.form = Math.max(-2, Math.min(2, (p.form || 0) + (Math.random() < 0.5 ? 1 : -1)));
        const injRisk = (p.chronic ? 0.13 : 0.045) - st.medical * 0.008;
        if (p.tier === 'A' && !(p.injury > 0) && Math.random() < injRisk) {
          p.injury = 1 + Math.floor(Math.random() * 3);
          if (!t.isBot) logs.push(`🏥 SAKATLIK: ${t.name} oyuncusu ${p.name} sakatlandı (${p.injury} hf).`);
        }
        const devChance = (p.tier === 'U19' || p.tier === 'RES' || p.tier === 'LOAN' ? 0.25 : 0.08) + (trainLv * 0.06) + (st.youth * 0.08) + (c.id === 'c5' ? 0.15 : 0);
        if (p.age <= 25 && p.ovr < p.pot && Math.random() < devChance) {
          p.ovr += 1;
          p.val = +((p.ovr * 0.13) + (p.pot - p.ovr) * 0.18).toFixed(1);
          if (!t.isBot && p.tier === 'A') logs.push(`📈 GELİŞİM: ${p.name} antrenmanlarda parladı (+1 Reyting -> ${p.ovr})!`);
        }
        if (isNewSeason) {
          p.age += 1; p.contract = (p.contract ?? 2) - 1; p.goals = 0; p.assists = 0; p.seasonsAtClub = (p.seasonsAtClub || 0) + 1;
          if (p.tier === 'LOAN') p.tier = 'A';
        }
        return p;
      });

      // Gençlik Akademisi Wonderkid Keşfi (Sezon başlarında veya yüksek akademide)
      if (!t.isBot && (isNewSeason || Math.random() < acadLv * 0.06)) {
        const usedLn = new Set((t.squad || []).map(x => x.name.split(" ")[1]));
        const wk = genPlayer("U19", 58 + acadLv * 2, 64 + acadLv * 2, 16, 17, nextWeek, usedLn, null, ["🇹🇷"]);
        wk.pot = Math.min(95, 84 + acadLv * 2);
        t.squad.push(wk);
        logs.push(`🌱 AKADEMİ KEŞFİ: ${t.name} altyapısından ${wk.name} (${wk.pos} • Pot:${wk.pot}) U19 kadrosuna yükseldi!`);
      }

      // 7 Bölge Scout Görevleri Tamamlanması
      if (!t.isBot && (t.scoutMissions || []).length) {
        const rem = [];
        t.scoutMissions.forEach(m => {
          m.weeksLeft -= 1;
          if (m.weeksLeft <= 0) {
            const reg = SCOUT_REGIONS.find(r => r.id === m.regId) || SCOUT_REGIONS[0];
            const usedLn = new Set();
            const repList = t.scoutReports || [];
            for (let i = 0; i < 2; i++) {
              const sp = genPlayer("SCOUT", 72 + st.scout * 2, 82 + st.scout * 2, 17, 24, nextWeek, usedLn, null, reg.nats);
              sp.regionName = reg.name;
              repList.unshift(sp);
            }
            t.scoutReports = repList.slice(0, 8);
            logs.push(`🕵️ SCOUT RAPORU: ${reg.name} bölgesinden 2 yeni yetenek raporu masana ulaştı!`);
          } else rem.push(m);
        });
        t.scoutMissions = rem;
      }

      // Satılık Listesindeki Oyunculara BOT Kulüp Teklifleri
      if (!t.isBot && dateInfo.isOpen) {
        const forSale = (t.squad || []).filter(p => p.onSale);
        forSale.forEach(sp => {
          if (Math.random() < 0.45 && !offers.some(o => o.playerId === sp.id)) {
            const botTeams = Object.values(teams).filter(x => x.isBot && x.budget >= sp.val * 0.9);
            if (botTeams.length) {
              const buyer = botTeams[Math.floor(Math.random() * botTeams.length)];
              const bidAmt = +(sp.val * (0.9 + Math.random() * 0.25)).toFixed(1);
              offers.push({ id: "off_" + Date.now() + Math.random(), fromTeam: buyer.id, fromName: buyer.name, toTeam: t.id, playerId: sp.id, playerName: sp.name, playerOvr: sp.ovr, amount: bidAmt });
              logs.push(`📩 TRANSFER TEKLİFİ: ${buyer.name}, satılık listendeki ${sp.name} için ${bidAmt} M€ teklif etti!`);
            }
          }
        });
      }

      if (isNewSeason) {
        t.played = 0; t.won = 0; t.drawn = 0; t.lost = 0; t.gf = 0; t.ga = 0; t.pts = 0;
        if (t.isBot) {
          (t.squad || []).forEach(p => { p.onSale = false; });
          if (t.squad[13]) t.squad[13].onSale = true;
          if (t.squad[15]) t.squad[15].onSale = true;
        }
      }

      let loanPay = 0; if ((t.loanWeeks || 0) > 0) { loanPay = 2.2; t.loanWeeks -= 1; }
      if ((t.factorWeeks || 0) > 0) t.factorWeeks -= 1;
      t.budget = +(t.budget + cash(t) - loanPay).toFixed(1);
      if (!t.isBot && t.budget < -12) t.ffpWarn = 1; else t.ffpWarn = 0;
      if (!t.isBot) { t.ready = false; t.activeDilemma = Math.random() < 0.65 ? pickRandomDilemma(t) : null; }
    });

    // Başkanların Şahsi İş & Taşınmaz Gelirleri
    Object.keys(users).forEach(uk => {
      const pr = users[uk].pres;
      if (pr) {
        const assetInc = (pr.assets || []).reduce((s, aid) => s + (PRES_ASSETS.find(x => x.id === aid)?.inc || 0), 0);
        pr.wealth = +(pr.wealth + (pr.jobInc || 2.5) + assetInc).toFixed(1);
      }
    });

    await dbPatch(`rooms_v22/${room}`, {
      week: nextWeek, teams, users, offers, market: genMarket(nextWeek), bets: [],
      fixture: isNewSeason ? generateFixture(keys) : fixture,
      cup: isNewSeason ? generateCup(keys) : cup,
      news: [...logs, ...(data.news || [])].slice(0, 50)
    });
    refresh();
  };

  if (myMatchObj && typeof startLiveMatch2D === 'function') {
    startLiveMatch2D(teams[myMatchObj.h], teams[myMatchObj.a], myTidNow, finalizeWeek);
  } else {
    await finalizeWeek(null);
  }
};
