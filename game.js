const DB_BASE = ["https://", "baskanlikoyunu-4184a-default-rtdb", ".", "firebaseio", ".", "com"].join("");
const dbGet = async p => (await fetch(`${DB_BASE}/${p}.json`)).json();
const dbPut = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PUT", body:JSON.stringify(d)})).json();
const dbPatch = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PATCH", body:JSON.stringify(d)})).json();

let room = localStorage.getItem('fk_r12') || '';
let user = localStorage.getItem('fk_u12') || '';
let data = null, timer = null;
const $ = id => document.getElementById(id);
const getC = id => COACHES.find(c=>c.id===id) || COACHES[0];

if (room && user) startSync(room);

$('loginBtn').onclick = async () => {
  const r = $('rIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  const u = $('uIn').value.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
  const pw = $('pIn').value.trim();
  if (!r || !u || !pw) return alert("Oda kodu, kullanıcı adı ve şifre gerekli!");
  $('loginBtn').disabled = true; $('errBox').innerText = "Hesap kontrol ediliyor...";
  try {
    let snap = await dbGet(`rooms_v12/${r}`);
    if (!snap) {
      const teamsObj = {};
      PRESET_TEAMS.forEach(t => {
        teamsObj[t.id] = {
          id:t.id, name:t.name, color:t.color, c2:t.c2, icon:t.icon, owner:null, isBot:true,
          budget:t.budget, stadium:t.stadium, morale:t.morale, ticket:'normal',
          coachId:'c0', trust:75, staff:{scout:1,finance:1,medical:1,youth:1},
          squad:buildSquad(t), ready:true, played:0, won:0, drawn:0, lost:0, gf:0, ga:0, pts:0
        };
      });
      snap = { week:1, hostUser:u, users:{[u]:{pass:pw, teamId:null}}, teams:teamsObj, news:[`🎉 ${r} Süper Ligi 12 takımla kuruldu!`] };
      await dbPut(`rooms_v12/${r}`, snap);
    } else {
      const users = snap.users || {};
      if (users[u]) {
        if (users[u].pass !== pw) {
          $('errBox').innerText = "❌ Hatalı şifre! Bu kullanıcı adı başka bir başkana ait.";
          $('loginBtn').disabled = false; return;
        }
      } else {
        await dbPut(`rooms_v12/${r}/users/${u}`, {pass:pw, teamId:null});
      }
    }
    localStorage.setItem('fk_r12', r); localStorage.setItem('fk_u12', u);
    room = r; user = u; startSync(r);
  } catch (e) {
    $('errBox').innerText = "Bağlantı hatası: " + e.message;
    $('loginBtn').disabled = false;
  }
};

async function refresh() {
  const d = await dbGet(`rooms_v12/${room}`);
  if (d) { data = d; render(); }
}

function startSync(r) {
  $('loginBox').classList.add('hid');
  refresh();
  if (timer) clearInterval(timer);
  timer = setInterval(refresh, 3000);
}

const getPower = t => {
  if (!t?.squad?.length) return 60;
  const top11 = [...t.squad].sort((a,b)=>b.ovr-a.ovr).slice(0,11);
  return Math.round(top11.reduce((s,p)=>s+p.ovr,0) / top11.length);
};

function cash(t) {
  const c = getC(t.coachId), st = t.staff || {scout:1,finance:1,medical:1,youth:1};
  const pow = getPower(t);
  const tp = t.ticket==='low'?15:(t.ticket==='high'?50:30);
  const inc = (t.stadium * Math.min(1,(t.morale/100)+.15) * tp)/1e6 + 1.4 + (pow*.025) + ((st.finance-1)*.8);
  const exp = (pow*.038) + c.sal + ((st.scout+st.finance+st.medical+st.youth)*.2);
  return +(inc - exp).toFixed(1);
}
function render() {
  if (!data?.users?.[user]) return;
  const myTeamId = data.users[user].teamId;

  if (!myTeamId) {
    $('pickBox').classList.remove('hid');
    $('gameBox').classList.add('hid');
    $('bTabs').classList.add('hid');
    const teams = Object.values(data.teams || {});
    $('teamGrid').innerHTML = teams.map(t => {
      const taken = !!t.owner;
      return `<div class="team-card ${taken?'taken':''}" onclick="${taken?'':`pickTeam('${t.id}')`}">
        <div style="margin-bottom:6px">${getCrest(t, 44)}</div>
        <div style="font-weight:800;font-size:13.5px;color:${t.color}">${t.name}</div>
        <div style="font-size:11px;color:var(--mut);margin-top:4px">${taken ? '🔒 Başkan: ' + t.owner : '❓ Güç: ??? • Bütçe: ???'}</div>
      </div>`;
    }).join('');
    return;
  }

  $('pickBox').classList.add('hid');
  $('gameBox').classList.remove('hid');
  $('bTabs').classList.remove('hid');

  const me = data.teams[myTeamId], mc = getC(me.coachId), st = me.staff || {scout:1,finance:1,medical:1,youth:1};
  const pow = getPower(me);
  $('dRoom').innerText = 'ODA: ' + room; $('dWeek').innerText = 'HAFTA ' + data.week;
  $('dClub').innerHTML = `<div style="display:flex;align-items:center;gap:8px">${getCrest(me, 32)}<span>${me.name}</span></div>`;
  $('dClub').style.color = me.color;
  $('dPres').innerText = `Başkan: ${user} • ${mc.name}`;
  const cf = cash(me); $('dCash').innerText = (cf>=0?'+':'') + cf + ' M€'; $('dCash').style.color = cf>=0?'var(--grn)':'var(--red)';
  $('sBud').innerText = me.budget.toFixed(1)+'M'; $('sPow').innerText = pow; $('sMor').innerText = '%'+me.morale; $('sStd').innerText = (me.stadium/1000)+'B';

  $('bStd').disabled = me.budget<8||me.ready; $('bFac').disabled = me.budget<10||me.ready;
  $('selTck').value = me.ticket||'normal'; $('selTck').disabled = me.ready;

  $('bRdy').innerText = me.ready ? '⏳ Bekleniyor (İptal Et)' : '✅ Hamlelerim Tamam (Hazırım)';
  $('bRdy').className = me.ready ? 'btn b-sec' : 'btn b-wrn';
  const humans = Object.values(data.teams).filter(t=>!t.isBot);
  $('rdyTxt').innerText = `Hazır Başkanlar: ${humans.filter(x=>x.ready).length} / ${humans.length}`;
  $('bSim').classList.toggle('hid', data.hostUser !== user);

  const disc = 1 - ((st.scout - 1) * 0.08);
  $('marketList').innerHTML = MARKET_POOL.map((m, idx) => {
    const pCost = +(m.price * disc).toFixed(1);
    const owned = (me.squad||[]).some(x=>x.name===m.name);
    return `<div class="row"><div><b>${m.name}</b> <span class="bdg bg-b">${m.pos} • ${m.ovr}</span><div style="font-size:11px;color:var(--mut)">Piyasa Değeri: ${pCost} M€</div></div><button class="btn r-btn" ${owned||me.budget<pCost||me.ready?'disabled':''} onclick="buyPl(${idx},${pCost})">${owned?'Kadroda':pCost+' M€'}</button></div>`;
  }).join('');

  $('squadList').innerHTML = (me.squad||[]).map((p, idx) => `
    <div class="row"><div><b>${p.name}</b> <span class="bdg">${p.pos} • ${p.ovr}</span></div>
    <button class="btn r-btn b-red" ${(me.squad.length<=11||me.ready)?'disabled':''} onclick="sellPl(${idx})">Sat (+${p.val}M)</button></div>
  `).join('');

  const tr = me.trust ?? 75;
  $('curC').innerHTML = `<div class="cbox" style="border-color:var(--grn)"><div style="display:flex;justify-content:space-between"><b>${mc.name}</b><span class="bdg bg-w">Maaş: ${mc.sal}M€</span></div><div style="font-size:11.5px;color:var(--blu);margin:2px 0">${mc.style} • ${mc.trait}</div><div style="font-size:11.5px;color:#cbd5e1;margin:4px 0">${mc.desc}</div><span class="bdg bg-b">Hücum ${mc.atk>=0?'+'+mc.atk:mc.atk}</span> <span class="bdg bg-g">Savunma ${mc.def>=0?'+'+mc.def:mc.def}</span> <span class="bdg bg-r">Tazminat ${mc.sev}M€</span><div style="font-size:11px;margin-top:8px;display:flex;justify-content:space-between"><span>Yönetim Güveni</span><span>%${tr}</span></div><div class="bar"><div class="fill" style="width:${tr}%;background:${tr<40?'var(--red)':'var(--grn)'}"></div></div></div>`;

  $('cList').innerHTML = COACHES.filter(c=>c.id!==mc.id).map(c => {
    const tot = +(c.fee+mc.sev).toFixed(1);
    return `<div class="cbox"><div style="display:flex;justify-content:space-between"><b>${c.name}</b><span class="bdg">Maaş: ${c.sal}M€</span></div><div style="font-size:11px;color:var(--blu)">${c.style} • ${c.trait}</div><div style="font-size:11px;color:var(--mut);margin:4px 0">${c.desc}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:11px">İmza ${c.fee}M + Tazm. ${mc.sev}M</span><button class="btn r-btn b-blu" ${me.budget>=tot&&!me.ready?'':'disabled'} onclick="hireC('${c.id}')">Anlaş (${tot}M€)</button></div></div>`;
  }).join('');

  $('sList').innerHTML = STAFFS.map(s => {
    const lv = st[s.k]||1, cst = +(s.c*lv).toFixed(1), max = lv>=5;
    return `<div class="row"><div><b>${s.t} <span class="bdg bg-g">Sv.${lv}/5</span></b><div style="font-size:11px;color:var(--mut)">${s.d}</div></div><button class="btn r-btn" ${!max&&me.budget>=cst&&!me.ready?'':'disabled'} onclick="upS('${s.k}',${cst})">${max?'MAKS':cst+' M€'}</button></div>`;
  }).join('');

  const sorted = Object.values(data.teams).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
  $('stBody').innerHTML = sorted.map((t,i)=>`<tr><td>${i+1}</td><td><div style="display:flex;align-items:center;gap:6px">${getCrest(t, 22)}<div><b style="color:${t.color}">${t.name}</b> ${!t.isBot&&t.ready?'✅':''}<br><span style="font-size:10px;color:var(--mut)">${t.owner ? '👤 '+t.owner : '🤖 BOT'} • Güç:${getPower(t)}</span></div></div></td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('');
  $('nBox').innerHTML = (data.news||[]).map(n=>`<div class="log">${n}</div>`).join('');
}
window.pickTeam = async tid => {
  const t = data.teams[tid];
  if (t.owner) return alert("Bu kulüp az önce başka bir başkan tarafından alındı!");
  await dbPatch(`rooms_v12/${room}/teams/${tid}`, { owner:user, isBot:false, ready:false });
  await dbPatch(`rooms_v12/${room}/users/${user}`, { teamId:tid });
  const n = data.news || []; n.unshift(`✍️ ${user}, ${t.name} kulübünün yeni başkanı oldu! (Kasa: ${t.budget} M€)`);
  await dbPatch(`rooms_v12/${room}`, { news:n.slice(0,30) });
  refresh();
};

const myTid = () => data.users[user].teamId;
$('bStd').onclick = async () => { const me=data.teams[myTid()]; if(me.budget>=8){ await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget-8).toFixed(1),stadium:me.stadium+5000}); refresh(); } };
$('bFac').onclick = async () => {
  const me=data.teams[myTid()]; if(me.budget<10) return;
  const sq = me.squad.map(p=>({...p, ovr:Math.min(95,p.ovr+1), val:+((p.ovr+1)*0.14).toFixed(1)}));
  await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget-10).toFixed(1),squad:sq,trust:Math.min(100,(me.trust??75)+5)}); refresh();
};
window.buyPl = async (idx, cost) => {
  const me=data.teams[myTid()], m=MARKET_POOL[idx]; if(me.budget<cost) return;
  const sq = [...me.squad, {id:"pl_"+Date.now(), name:m.name, pos:m.pos, ovr:m.ovr, val:+(m.ovr*0.14).toFixed(1)}];
  await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget-cost).toFixed(1),squad:sq,morale:Math.min(100,me.morale+6)});
  const n=data.news||[]; n.unshift(`🚨 TRANSFER: ${me.name}, ${m.name} (${m.ovr}) ile sözleşme imzaladı!`);
  await dbPatch(`rooms_v12/${room}`,{news:n.slice(0,30)}); refresh();
};
window.sellPl = async idx => {
  const me=data.teams[myTid()]; if(me.squad.length<=11) return;
  const pl = me.squad[idx], sq = me.squad.filter((_,i)=>i!==idx);
  await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget+pl.val).toFixed(1),squad:sq,morale:Math.max(20,me.morale-2)});
  refresh();
};
window.hireC = async cid => {
  const me=data.teams[myTid()], oc=getC(me.coachId), nc=getC(cid), tot=+(nc.fee+oc.sev).toFixed(1);
  if(me.budget<tot) return;
  await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget-tot).toFixed(1),coachId:cid,trust:80});
  const n=data.news||[]; n.unshift(`👔 HOCA DEĞİŞİMİ: ${me.name}, ${nc.name} (${nc.style}) ile anlaştı!`);
  await dbPatch(`rooms_v12/${room}`,{news:n.slice(0,30)}); refresh();
};
window.upS = async (k,cst) => { const me=data.teams[myTid()], st={...(me.staff||{scout:1,finance:1,medical:1,youth:1})}; if(me.budget>=cst&&st[k]<5){st[k]++; await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{budget:+(me.budget-cst).toFixed(1),staff:st}); refresh();} };
$('selTck').onchange = async () => { await dbPatch(`rooms_v12/${room}/teams/${myTid()}`,{ticket:$('selTck').value}); refresh(); };
$('bRdy').onclick = async () => { const me=data.teams[myTid()]; await dbPatch(`rooms_v12/${room}/teams/${me.id}`,{ready:!me.ready}); refresh(); };

$('bSim').onclick = async () => {
  const teams = JSON.parse(JSON.stringify(data.teams));
  const keys = Object.keys(teams);
  const logs = [`📅 --- ${data.week}. HAFTA SONUÇLARI ---`];
  const sh = [...keys].sort(()=>Math.random()-.5);

  for(let i=0; i<sh.length-1; i+=2){
    const a=teams[sh[i]], b=teams[sh[i+1]], ca=getC(a.coachId), cb=getC(b.coachId);
    const pa=getPower(a), pb=getPower(b), ma=(a.staff?.medical||1)-1, mb=(b.staff?.medical||1)-1;
    const gA=Math.max(0,Math.round(((pa+ca.atk+ma+(a.morale-50)*.15)-(pb+cb.def+mb))*.13+1.1+(Math.random()*2.2-.8)));
    const gB=Math.max(0,Math.round(((pb+cb.atk+mb+(b.morale-50)*.15)-(pa+ca.def+ma))*.13+1.1+(Math.random()*2.2-.8)));
    a.played++;b.played++;a.gf+=gA;a.ga+=gB;b.gf+=gB;b.ga+=gA;
    if(gA>gB){a.won++;a.pts+=3;b.lost++;a.morale=Math.min(100,a.morale+4);b.morale=Math.max(20,b.morale-4);a.trust=Math.min(100,(a.trust??75)+5);b.trust=Math.max(10,(b.trust??75)-6);}
    else if(gB>gA){b.won++;b.pts+=3;a.lost++;b.morale=Math.min(100,b.morale+4);a.morale=Math.max(20,a.morale-4);b.trust=Math.min(100,(b.trust??75)+5);a.trust=Math.max(10,(a.trust??75)-6);}
    else{a.drawn++;b.drawn++;a.pts++;b.pts++;}
    logs.push(`⚽ ${a.name} ${gA} - ${gB} ${b.name}`);
  }

  keys.forEach(k=>{
    const t=teams[k], c=getC(t.coachId), st=t.staff||{scout:1,finance:1,medical:1,youth:1};
    if(t.ticket==='low') t.morale=Math.min(100,t.morale+3);
    if(t.ticket==='high') t.morale=Math.max(15,t.morale-4);
    t.morale=Math.max(15,Math.min(100,t.morale+c.mor));
    if(c.id==='c5' && t.squad?.length){ t.squad[0].ovr = Math.min(95, t.squad[0].ovr+1); }
    if(!t.isBot && Math.random()<.4){
      const r=Math.floor(Math.random()*3);
      if(r===0){t.budget=+(t.budget+2.5).toFixed(1);logs.push(`🤝 ${t.name} sürpriz sponsorluk imzaladı (+2.5 M€).`);}
      else if(r===1){t.morale=Math.max(15,t.morale-5);logs.push(`🔥 ${t.name} hocası ${c.name} basında yönetimi eleştirdi (-%5 Moral).`);}
      else{t.morale=Math.min(100,t.morale+5);logs.push(`📣 ${t.name} taraftarları şehri bayraklarla donattı (+%5 Moral).`);}
    }
    t.budget=+(t.budget+cash(t)).toFixed(1);
    if(!t.isBot) t.ready=false;
  });

  await dbPatch(`rooms_v12/${room}`,{week:data.week+1,teams:teams,news:[...logs,...(data.news||[])].slice(0,35)}); refresh();
};

document.querySelectorAll('.tab').forEach(el => el.onclick = () => {
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('act')); el.classList.add('act');
  ['Office','Squad','Coach','Staff','League'].forEach(x=>$('t'+x).classList.toggle('hid', x!==el.dataset.t));
});
window.logout = () => { localStorage.removeItem('fk_r12'); localStorage.removeItem('fk_u12'); location.reload(); };
