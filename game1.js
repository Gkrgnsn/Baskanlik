const DB_BASE = ["https://", "baskanlikoyunu-4184a-default-rtdb", ".", "firebaseio", ".", "com"].join("");
const dbGet = async p => (await fetch(`${DB_BASE}/${p}.json`)).json();
const dbPut = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PUT", body:JSON.stringify(d)})).json();
const dbPatch = async (p, d) => (await fetch(`${DB_BASE}/${p}.json`, {method:"PATCH", body:JSON.stringify(d)})).json();

let room = localStorage.getItem('fk_r14') || '';
let user = localStorage.getItem('fk_u14') || '';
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
    let snap = await dbGet(`rooms_v14/${r}`);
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
      await dbPut(`rooms_v14/${r}`, snap);
    } else {
      const users = snap.users || {};
      if (users[u]) {
        if (users[u].pass !== pw) {
          $('errBox').innerText = "❌ Hatalı şifre!";
          $('loginBtn').disabled = false; return;
        }
      } else {
        await dbPut(`rooms_v14/${r}/users/${u}`, {pass:pw, teamId:null});
      }
    }
    localStorage.setItem('fk_r14', r); localStorage.setItem('fk_u14', u);
    room = r; user = u; startSync(r);
  } catch (e) {
    $('errBox').innerText = "Bağlantı hatası: " + e.message;
    $('loginBtn').disabled = false;
  }
};

async function refresh() {
  const d = await dbGet(`rooms_v14/${room}`);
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
  const pow = getPower(t), tp = t.ticket==='low'?15:(t.ticket==='high'?50:30);
  const inc = (t.stadium * Math.min(1,(t.morale/100)+.15) * tp)/1e6 + 1.4 + (pow*.025) + ((st.finance-1)*.8);
  const exp = (pow*.038) + c.sal + ((st.scout+st.finance+st.medical+st.youth)*.2);
  return +(inc - exp).toFixed(1);
}
