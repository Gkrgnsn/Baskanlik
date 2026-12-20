const COACHES = [
  {id:"c1",name:"Viktor Lindholm",nat:"🇸🇪",style:"4-3-3 Şok Pres",trait:"Coşkulu & Disiplinli",strict:4,atk:5,def:-1,mor:3,fee:5,sal:1.2,sev:3.5,desc:"Yüksek tempo ister; tembel ve hovarda oyuncularla çatışır."},
  {id:"c2",name:"Lorenzo Vieri",nat:"🇮🇹",style:"5-3-2 Katı Savunma",trait:"Kibirli & Otoriter",strict:5,atk:-1,def:6,mor:-1,fee:5.5,sal:1.3,sev:4.5,desc:"Aşırı kuralcıdır. Egoist ve hovarda futbolculardan nefret eder."},
  {id:"c3",name:"Matias Soriano",nat:"🇪🇸",style:"4-2-3-1 Tiki-Taka",trait:"Taktik Dehası",strict:3,atk:4,def:3,mor:1,fee:7,sal:1.5,sev:5,desc:"Profesyonel oyuncuları parlatır, sahada kusursuz pas oyunu kurar."},
  {id:"c4",name:"Turgut Akıncı",nat:"🇹🇷",style:"4-2-4 Kaos Hücum",trait:"Otoriter Lider",strict:4,atk:4,def:0,mor:4,fee:4,sal:1,sev:3,desc:"Aidiyetli oyuncular ona tapar; disiplinsizliğe tahammülü yoktur."},
  {id:"c5",name:"Henrik Dalgaard",nat:"🇩🇰",style:"3-4-3 Gençlik",trait:"İşkolik Analist",strict:3,atk:2,def:1,mor:0,fee:3,sal:.7,sev:1.5,desc:"U19 ve Rezerv gençleri her hafta hızla geliştirir."},
  {id:"c6",name:"Kerim Tuncer",nat:"🇹🇷",style:"4-4-2 Dengeli",trait:"Uyumlu & Babacan",strict:2,atk:1,def:1,mor:2,fee:2.5,sal:.5,sev:1,desc:"Oyuncularla iyi geçinir, hovarda yıldızları bile idare eder."},
  {id:"c7",name:"Jean-Luc Moreau",nat:"🇫🇷",style:"4-3-3 Kontratak",trait:"Soğukkanlı Stratejist",strict:3,atk:3,def:2,mor:0,fee:4.5,sal:1.1,sev:3,desc:"Büyük maçlarda rakibi kilitleyip hızlı hücumlarla vurur."},
  {id:"c8",name:"Dieter Hoffman",nat:"🇩🇪",style:"4-2-3-1 Disiplin",trait:"Demir Yumruk",strict:5,atk:2,def:4,mor:-2,fee:4,sal:1,sev:2.5,desc:"Kondisyon ve savunma disiplini mükemmeldir ama kimseye taviz vermez."},
  {id:"c9",name:"Carlos Mendoza",nat:"🇦🇷",style:"4-3-3 Samba",trait:"Hücum Tutkunu",strict:2,atk:6,def:-2,mor:4,fee:5,sal:1.2,sev:3,desc:"Bol gollü maçlar oynatır, taraftarı coşturur ama savunma açık verir."},
  {id:"c10",name:"Zoran Petrović",nat:"🇷🇸",style:"5-3-2 Fizik Güç",trait:"Sert & İnatçı",strict:4,atk:0,def:5,mor:0,fee:3.5,sal:.8,sev:2,desc:"Sert futbol oynatır, zor yenilen bir takım kurar."},
  {id:"c11",name:"Kenji Takahashi",nat:"🇯🇵",style:"3-4-3 Sistem",trait:"Veri Odaklı",strict:3,atk:3,def:2,mor:1,fee:3.5,sal:.8,sev:2,desc:"İstatistik ve analizle çalışır, formda oyuncuları asla kesmez."},
  {id:"c12",name:"Mustafa Karahan",nat:"🇹🇷",style:"4-4-2 Klasik",trait:"Tecrübeli Kurt",strict:3,atk:2,def:2,mor:1,fee:3,sal:.7,sev:1.8,desc:"Lig dinamiklerini çok iyi bilir, kriz anlarında takımı toplar."},
  {id:"c13",name:"Rafael Monteiro",nat:"🇵🇹",style:"4-2-3-1 Teknik",trait:"Karizmatik",strict:3,atk:4,def:1,mor:2,fee:5.5,sal:1.3,sev:3.5,desc:"Yıldız oyuncuların dilinden anlar, hücum hattını parlatır."},
  {id:"c14",name:"Willem Van Der Berg",nat:"🇳🇱",style:"4-3-3 Total Futbol",trait:"Yenilikçi",strict:3,atk:4,def:2,mor:1,fee:6,sal:1.4,sev:4,desc:"Altyapı ve A takım arasında akıcı hücum futbolu kurar."},
  {id:"c15",name:"Yalçın Demirci",nat:"🇹🇷",style:"4-4-2 Mücadele",trait:"Hırslı",strict:4,atk:1,def:3,mor:2,fee:2.2,sal:.5,sev:1.2,desc:"Mütevazı kadrolarla dev takımlara kök söktürür."},
  {id:"c16",name:"Antonín Kováč",nat:"🇨🇿",style:"5-3-2 Blok",trait:"Sabırlı",strict:3,atk:1,def:4,mor:0,fee:2.8,sal:.6,sev:1.5,desc:"Savunma güvenliğini ön planda tutar."},
  {id:"c17",name:"Marco Bellucci",nat:"🇮🇹",style:"4-2-3-1 Taktik",trait:"Kurnaz",strict:4,atk:2,def:4,mor:0,fee:4.8,sal:1.1,sev:3,desc:"Maç içi hamleleriyle skor koruma ustasıdır."},
  {id:"c18",name:"Samet Özkan",nat:"🇹🇷",style:"4-3-3 Genç",trait:"Enerjik",strict:2,atk:3,def:0,mor:3,fee:2,sal:.4,sev:1,desc:"Genç oyuncularla çok iyi iletişim kurar."}
];

const STAFFS = [
  {k:"scout",t:"🕵️ Baş Scout (İstihbarat)",d:"Oyuncuların gizli karakterlerini ve FM detay özelliklerini açar, fiyatı %8 düşürür.",c:4},
  {k:"finance",t:"💰 Finans Müdürü",d:"Haftalık sponsorluk gelirini seviye başı +0.9 M€ artırır.",c:4},
  {k:"medical",t:"🩺 Sağlık Ekibi",d:"Kronik sakatlık risklerini önceden raporlar ve sakatlık sürelerini kısaltır.",c:3.5},
  {k:"youth",t:"🌱 Altyapı Direktörü",d:"U19 Akademi ve Rezerv oyuncuların haftalık gelişim hızını katlar.",c:3.5}
];

const PRESET_TEAMS = [
  {id:"t1",name:"Atlantis United",color:"#38bdf8",c2:"#0f172a",icon:"🔱",budget:44,stadium:46000,morale:84,coachId:"c3",rep:4},
  {id:"t2",name:"Kuzey Yıldızı FK",color:"#f59e0b",c2:"#1e293b",icon:"★",budget:40,stadium:42000,morale:80,coachId:"c1",rep:4},
  {id:"t3",name:"Valkyrie Athletic",color:"#a855f7",c2:"#f8fafc",icon:"⚔️",budget:35,stadium:38000,morale:78,coachId:"c2",rep:4},
  {id:"t4",name:"Olimpos Gücü",color:"#10b981",c2:"#f8fafc",icon:"⚡",budget:29,stadium:33000,morale:76,coachId:"c13",rep:3},
  {id:"t5",name:"Demir Çelik SK",color:"#ef4444",c2:"#1e293b",icon:"🛡️",budget:24,stadium:26000,morale:72,coachId:"c4",rep:3},
  {id:"t6",name:"Güneş Akademi",color:"#facc15",c2:"#b91c1c",icon:"☀️",budget:20,stadium:19000,morale:75,coachId:"c5",rep:3},
  {id:"t7",name:"Fırtına Vadi FK",color:"#2dd4bf",c2:"#115e59",icon:"🌪️",budget:17,stadium:24000,morale:69,coachId:"c7",rep:2},
  {id:"t8",name:"Kızıl Kurtlar",color:"#f43f5e",c2:"#0f172a",icon:"🐺",budget:15,stadium:21000,morale:67,coachId:"c10",rep:2},
  {id:"t9",name:"Mavi Şimşekler",color:"#60a5fa",c2:"#1e3a8a",icon:"🌩️",budget:14,stadium:17000,morale:65,coachId:"c11",rep:2},
  {id:"t10",name:"Poyraz İdman Yurdu",color:"#fb923c",c2:"#0f172a",icon:"🧭",budget:13,stadium:18000,morale:68,coachId:"c12",rep:2},
  {id:"t11",name:"Anka Kuşu SK",color:"#e879f9",c2:"#4c1d95",icon:"🔥",budget:11,stadium:14000,morale:64,coachId:"c15",rep:2},
  {id:"t12",name:"Liman Gençlik",color:"#34d399",c2:"#064e3b",icon:"⚓",budget:10,stadium:11000,morale:71,coachId:"c6",rep:2}
];
const WORLD_POOLS = [
  {nat:"🇹🇷",fn:["Arda","Kaan","Emir","Mert","Bora","Kerem","Yusuf","Can","Ozan","Tarık","Sinan","Umut","Doruk","Eren","Berk","Alper","Deniz","Burak","Enes","Serdar","Batuhan","Salih","Furkan","Volkan","Gökhan","Barış","İsmail","Tolga","Orkun","Ferdi"],ln:["Yılmaz","Kaya","Demir","Şahin","Çelik","Yıldız","Öztürk","Aydın","Özdemir","Arslan","Doğan","Kılıç","Aslan","Çetin","Koç","Kurt","Özkan","Şimşek","Polat","Keskin","Aksoy","Karahan","Soylu","Tekin","Güneş","Bozkurt","Sezer","Sancak","Toprak","Yılmazer"]},
  {nat:"🇧🇷",fn:["Mateus","Lucas","Gabriel","Rafael","Thiago","Bruno","Vinicius","Rodrigo","Caio","Igor","Felipe","Gustavo","Henrique","Diego","Arthur"],ln:["Silva","Santos","Oliveira","Souza","Lima","Costa","Ferreira","Alves","Pereira","Ribeiro","Carvalho","Gomes","Martins","Rocha","Mendes"]},
  {nat:"🇦🇷",fn:["Mateo","Julian","Enzo","Lautaro","Facundo","Joaquin","Nicolas","Franco","Lisandro","Exequiel","Thiago","Nahuel","Gonzalo","Leandro","Valentin"],ln:["Valdes","Bellini","Alvarez","Fernandez","Gomez","Diaz","Romero","Acuna","Molina","Paredes","Correa","Almiron","Palacios","Benitez","Sosa"]},
  {nat:"🇫🇷",fn:["Kylian","Aurelien","Antoine","Ousmane","Theo","Jules","Eduardo","Adrien","Marcus","Randal","Ibrahima","William","Moussa","Kingsley","Nabil"],ln:["Moreau","Blanc","Laurent","Dubois","Bernard","Robert","Richard","Petit","Durand","Leroy","Simon","Michel","Lefevre","Mercier","Garnier"]},
  {nat:"🇩🇪",fn:["Florian","Kai","Jamal","Joshua","Leon","Julian","Leroy","Serge","Nico","Maximilian","Tim","Lukas","Jonas","Bastian","Felix"],ln:["Hoffman","Weber","Wagner","Becker","Schulz","Schäfer","Koch","Bauer","Richter","Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann"]},
  {nat:"🇪🇸",fn:["Lamine","Pedri","Gavi","Dani","Rodri","Ferran","Nico","Mikel","Pau","Alejandro","Unai","Isco","Alvaro","Carlos","Paco"],ln:["Soriano","Navarro","Reyes","Ruiz","Torres","Ramos","Morata","Olmo","Merino","Oyarzabal","Zubimendi","Grimaldo","Porro","Soler","Vazquez"]},
  {nat:"🇭🇷",fn:["Luka","Mateo","Josko","Ivan","Marcelo","Andrej","Lovro","Bruno","Dominik","Borna","Mario","Nikola","Ante","Dario","Mislav"],ln:["Novak","Koric","Peric","Ristic","Jovic","Kovacic","Modric","Gvardiol","Brozovic","Kramaric","Majer","Petkovic","Livakovic","Sosa","Pasalic"]},
  {nat:"🇳🇱",fn:["Sander","Willem","Frenkie","Cody","Xavi","Matthijs","Virgil","Tijjani","Denzel","Jurrien","Jeremie","Teun","Brian","Micky","Ryan"],ln:["Van Dijk","De Jong","Gakpo","Simons","De Ligt","Reijnders","Dumfries","Timber","Frimpong","Koopmeiners","Brobbey","Van De Ven","Gravenberch","Blind","Bergwijn"]},
  {nat:"🇳🇬",fn:["Victor","Ademola","Wilfred","Alex","Samuel","Kelechi","Taiwo","Calvin","Ola","Frank","Terem","Paul","Moses","Chidera","Gift"],ln:["Osimhen","Lookman","Ndidi","Iwobi","Chukwueze","Iheanacho","Awoniyi","Bassey","Aina","Onyeka","Moffi","Onuachu","Simon","Ejuke","Orban"]}
];

const PERSONALITIES = ["Profesyonel","Hovarda","Egoist","Aidiyetli","Çalışkan"];
const FEET = ["Sağ","Sol","Çift Ayak"];
const USED_FULL_NAMES = new Set();

function genPlayer(tier, minOvr, maxOvr, minAge, maxAge, currentWeek=1, usedLastNames=new Set(), forcedPos=null) {
  let fullName = "", nat = "🇹🇷", ln = "";
  for (let attempt = 0; attempt < 80; attempt++) {
    const pool = Math.random() < 0.45 ? WORLD_POOLS[0] : WORLD_POOLS[1 + Math.floor(Math.random()*(WORLD_POOLS.length-1))];
    const fn = pool.fn[Math.floor(Math.random()*pool.fn.length)];
    ln = pool.ln[Math.floor(Math.random()*pool.ln.length)];
    fullName = `${fn} ${ln}`;
    nat = pool.nat;
    if (!USED_FULL_NAMES.has(fullName) && !usedLastNames.has(ln)) {
      USED_FULL_NAMES.add(fullName);
      usedLastNames.add(ln);
      break;
    }
  }
  const pos = forcedPos || ["KL","DF","DF","OS","OS","FV"][Math.floor(Math.random()*6)];
  const ovr = minOvr + Math.floor(Math.random()*(maxOvr - minOvr + 1));
  const age = minAge + Math.floor(Math.random()*(maxAge - minAge + 1));
  const pot = Math.min(96, ovr + (age <= 20 ? 8 + Math.floor(Math.random()*10) : (age <= 24 ? 3 + Math.floor(Math.random()*5) : 0)));
  const pers = PERSONALITIES[Math.floor(Math.random()*PERSONALITIES.length)];
  const chronic = Math.random() < 0.18;
  const contract = tier === "U19" ? 3 : (1 + Math.floor(Math.random()*4));
  const joined = currentWeek === 1 ? `202${2 + Math.floor(Math.random()*5)} Yazı` : `Hafta ${currentWeek}`;
  const wage = +(ovr * 0.0045).toFixed(2);
  const rStat = (bias) => Math.max(40, Math.min(99, ovr + bias + Math.floor(Math.random()*9 - 4)));
  const stats = pos === "KL"
    ? { pac:rStat(-15), sho:rStat(-25), pas:rStat(-5), def:rStat(5), phy:rStat(2), men:rStat(3) }
    : pos === "DF"
    ? { pac:rStat(-2), sho:rStat(-14), pas:rStat(-2), def:rStat(5), phy:rStat(4), men:rStat(2) }
    : pos === "OS"
    ? { pac:rStat(0), sho:rStat(-2), pas:rStat(5), def:rStat(-3), phy:rStat(-1), men:rStat(4) }
    : { pac:rStat(4), sho:rStat(5), pas:rStat(-1), def:rStat(-22), phy:rStat(2), men:rStat(1) };

  return {
    id: "p_" + Math.random().toString(36).substr(2,7),
    name: fullName, nat, foot: FEET[Math.floor(Math.random()*FEET.length)],
    pos, age, ovr, pot, tier, pers, chronic, stats,
    contract, joined, wage, form: 0, injury: 0,
    goals: 0, assists: 0, seasonsAtClub: currentWeek === 1 ? (1 + Math.floor(Math.random()*3)) : 0,
    releaseClause: +((ovr * 0.18) + (pot - ovr)*0.25).toFixed(1),
    val: +((ovr * 0.13) + (pot - ovr)*0.18).toFixed(1)
  };
}

function isClubLegend(p) {
  return (p.seasonsAtClub || 0) >= 3 || (p.goals || 0) >= 18;
}

function getCoachRel(coach, p) {
  if (!coach || !p) return { label:"😐 Nötr", cls:"bdg", score:0 };
  if ((p.pers === "Hovarda" || p.pers === "Egoist") && coach.strict >= 4) return { label:"😡 Sevmiyor", cls:"bdg bg-r", score:-2 };
  if (p.pers === "Hovarda" && coach.strict <= 2) return { label:"😍 Çok Seviyor", cls:"bdg bg-g", score:1 };
  if ((p.pers === "Profesyonel" || p.pers === "Çalışkan" || p.pers === "Aidiyetli") && coach.strict >= 3) return { label:"😍 Çok Seviyor", cls:"bdg bg-g", score:2 };
  return { label:"😐 Nötr", cls:"bdg", score:0 };
}

function buildSquad(t) {
  const base = t.budget >= 35 ? 77 : (t.budget >= 20 ? 72 : 67);
  const usedLn = new Set(), list = [];
  ["KL","DF","DF","DF","DF","OS","OS","OS","FV","FV","FV"].forEach(pos => list.push(genPlayer("A", base, base+6, 22, 33, 1, usedLn, pos)));
  ["KL","DF","DF","OS","FV"].forEach(pos => list.push(genPlayer("A", base-5, base-1, 20, 31, 1, usedLn, pos)));
  ["DF","OS","OS","FV"].forEach(pos => list.push(genPlayer("RES", base-9, base-4, 19, 23, 1, usedLn, pos)));
  ["KL","DF","OS","FV"].forEach(pos => list.push(genPlayer("U19", 56, 65, 16, 18, 1, usedLn, pos)));
  return list;
}

function genMarket(w=1) {
  const m = [], usedLn = new Set();
  ["KL","DF","DF","DF","OS","OS","OS","FV","FV","FV"].forEach(pos => {
    m.push(genPlayer("MKT", 73, 89, 18, 34, w, usedLn, pos));
  });
  return m;
}

function getBestLineup(t, coach) {
  const forms = {
    c1:{name:"4-3-3 Şok Pres",slots:["KL","DF","DF","DF","DF","OS","OS","OS","FV","FV","FV"],xy:[[50,90],[16,72],[38,75],[62,75],[84,72],[28,50],[50,54],[72,50],[20,24],[50,18],[80,24]]},
    c2:{name:"5-3-2 Katı Savunma",slots:["KL","DF","DF","DF","DF","DF","OS","OS","OS","FV","FV"],xy:[[50,90],[14,68],[32,76],[50,78],[68,76],[86,68],[28,50],[50,52],[72,50],[36,24],[64,24]]},
    c3:{name:"4-2-3-1 Tiki-Taka",slots:["KL","DF","DF","DF","DF","OS","OS","OS","OS","OS","FV"],xy:[[50,90],[18,72],[39,75],[61,75],[82,72],[36,56],[64,56],[20,36],[50,34],[80,36],[50,16]]},
    c4:{name:"4-2-4 Kaos Hücum",slots:["KL","DF","DF","DF","DF","OS","OS","FV","FV","FV","FV"],xy:[[50,90],[18,72],[39,75],[61,75],[82,72],[36,52],[64,52],[16,24],[38,20],[62,20],[84,24]]},
    c5:{name:"3-4-3 Gençlik",slots:["KL","DF","DF","DF","OS","OS","OS","OS","FV","FV","FV"],xy:[[50,90],[26,75],[50,77],[74,75],[16,50],[38,52],[62,52],[84,50],[22,24],[50,18],[78,24]]}
  };
  const f = forms[coach?.id] || {name:coach?.style||"4-4-2 Dengeli",slots:["KL","DF","DF","DF","DF","OS","OS","OS","OS","FV","FV"],xy:[[50,90],[18,72],[39,75],[61,75],[82,72],[18,48],[39,50],[61,50],[82,48],[36,22],[64,22]]};
  const pool = (t?.squad || []).filter(p => p.tier === 'A' && !(p.injury > 0))
    .map(p => ({ ...p, eff: p.ovr + (p.form||0) + getCoachRel(coach, p).score }))
    .sort((a,b) => b.eff - a.eff);
  const usedIds = new Set();
  const XI = f.slots.map((reqPos, i) => {
    let pick = pool.find(p => !usedIds.has(p.id) && p.pos === reqPos);
    if (!pick) pick = pool.find(p => !usedIds.has(p.id));
    if (pick) usedIds.add(pick.id);
    return { player: pick || null, xy: f.xy[i], reqPos };
  });
  return { formName: f.name, XI };
}

function getCrest(t, size=34) {
  const p = PRESET_TEAMS.find(x => x.id === t?.id) || {};
  const c1 = t?.color || p.color || "#10b981", c2 = t?.c2 || p.c2 || "#0f172a", ic = t?.icon || p.icon || "⚽";
  const uid = (t?.id || "x") + "_" + Math.floor(Math.random()*9999);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="vertical-align:middle;flex-shrink:0"><defs><clipPath id="cp_${uid}"><path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z"/></clipPath></defs><g clip-path="url(#cp_${uid})"><rect x="0" y="0" width="32" height="64" fill="${c1}"/><rect x="32" y="0" width="32" height="64" fill="${c2}"/></g><path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z" fill="none" stroke="#f8fafc" stroke-width="3"/><circle cx="32" cy="31" r="14" fill="rgba(15,23,42,0.75)"/><text x="32" y="37" font-size="17" text-anchor="middle" fill="#fff">${ic}</text></svg>`;
}

function renderPitch(t, coach) {
  const { formName, XI } = getBestLineup(t, coach);
  const dots = XI.map((slot, i) => {
    const p = slot.player; if (!p) return "";
    const rel = getCoachRel(coach, p).score;
    const ring = rel < 0 ? "#ef4444" : (rel > 0 ? "#34d399" : "#f8fafc");
    const bg = i === 0 ? "#f59e0b" : (t.color || "#10b981");
    const shortName = p.name.split(" ")[1] || p.name;
    return `<div style="position:absolute;left:${slot.xy[0]}%;top:${slot.xy[1]}%;transform:translate(-50%,-50%);text-align:center;width:66px">
      <div style="width:26px;height:26px;margin:0 auto;border-radius:50%;background:${bg};border:2.5px solid ${ring};color:#0f172a;font-weight:900;font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.6)">${p.eff}</div>
      <div style="background:rgba(15,23,42,.85);color:#fff;font-size:9px;font-weight:700;padding:1px 4px;border-radius:4px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${shortName}</div>
    </div>`;
  }).join("");
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">🏟️ Hocanın İlk 11 Dizilişi</h3><span class="bdg bg-g">${formName}</span></div>
  <div style="position:relative;width:100%;height:330px;background:repeating-linear-gradient(0deg,#15803d,#15803d 27px,#166534 27px,#166534 54px);border:2px solid rgba(255,255,255,.5);border-radius:12px;overflow:hidden">
    <div style="position:absolute;top:50%;left:0;right:0;height:2px;background:rgba(255,255,255,.4)"></div>
    <div style="position:absolute;top:50%;left:50%;width:66px;height:66px;border:2px solid rgba(255,255,255,.4);border-radius:50%;transform:translate(-50%,-50%)"></div>
    <div style="position:absolute;top:0;left:25%;right:25%;height:42px;border:2px solid rgba(255,255,255,.4);border-top:none"></div>
    <div style="position:absolute;bottom:0;left:25%;right:25%;height:42px;border:2px solid rgba(255,255,255,.4);border-bottom:none"></div>${dots}
  </div><div style="font-size:10.5px;color:var(--mut);margin-top:6px;text-align:center">🟢 Gözde • 🔴 Sorunlu • Mevkii garantili ilk 11</div>`;
}
