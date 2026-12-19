const COACHES = [
  {id:"c0",name:"Kerim Tuncer",style:"Dengeli Oyun",trait:"Uyumlu & Babacan",strict:2,atk:0,def:0,mor:0,fee:0,sal:.3,sev:.5,desc:"Kulübün öz evladı. Oyuncularla iyi geçinir, hovarda yıldızları bile idare eder."},
  {id:"c1",name:"Viktor Lindholm",style:"Şok Pres & Hücum",trait:"Coşkulu & Disiplinli",strict:4,atk:5,def:-1,mor:3,fee:5,sal:1.2,sev:3.5,desc:"Yüksek tempo ister; tembel ve gece hayatına düşkün oyuncularla sık sık çatışır."},
  {id:"c2",name:"Lorenzo Vieri",style:"Katı Savunma",trait:"Kibirli & Otoriter",strict:5,atk:-1,def:6,mor:-1,fee:5.5,sal:1.3,sev:4.5,desc:"Aşırı kuralcıdır. Egoist ve hovarda futbolculardan nefret eder, kadro dışı bırakmak ister."},
  {id:"c3",name:"Matias Soriano",style:"Pas & Hakimiyet",trait:"Taktik Dehası",strict:3,atk:4,def:3,mor:1,fee:7,sal:1.5,sev:5,desc:"Profesyonel oyuncuları parlatır, sahada kusursuz sistem kurar."},
  {id:"c4",name:"Turgut Akıncı",style:"Baskılı & Kaos",trait:"Otoriter Lider",strict:4,atk:4,def:0,mor:4,fee:4,sal:1,sev:3,desc:"Aidiyetli ve savaşçı oyuncular ona tapar; disiplinsizliğe tahammülü yoktur."},
  {id:"c5",name:"Henrik Dalgaard",style:"Gençlik Projesi",trait:"İşkolik Analist",strict:3,atk:2,def:1,mor:0,fee:3,sal:.7,sev:1.5,desc:"U19 ve Rezerv gençleri her hafta hızla geliştirir."}
];

const STAFFS = [
  {k:"scout",t:"🕵️ Baş Scout (İstihbarat)",d:"Transfer pazarındaki oyuncuların gizli karakterlerini açığa çıkarır ve fiyatı %8 düşürür.",c:4},
  {k:"finance",t:"💰 Finans Müdürü",d:"Haftalık sponsorluk gelirini seviye başı +0.8 M€ artırır.",c:4},
  {k:"medical",t:"🩺 Sağlık Ekibi",d:"Sakatlığa meyilli oyuncuları korur ve maçlarda +1 istikrar sağlar.",c:3.5},
  {k:"youth",t:"🌱 Altyapı Direktörü",d:"U19 Akademi ve Rezerv oyuncuların haftalık gelişim hızını katlar.",c:3.5}
];

const PRESET_TEAMS = [
  {id:"t1",name:"Atlantis United",color:"#38bdf8",c2:"#0f172a",icon:"🔱",budget:44,stadium:46000,morale:84},
  {id:"t2",name:"Kuzey Yıldızı FK",color:"#f59e0b",c2:"#1e293b",icon:"★",budget:40,stadium:42000,morale:80},
  {id:"t3",name:"Valkyrie Athletic",color:"#a855f7",c2:"#f8fafc",icon:"⚔️",budget:35,stadium:38000,morale:78},
  {id:"t4",name:"Olimpos Gücü",color:"#10b981",c2:"#f8fafc",icon:"⚡",budget:29,stadium:33000,morale:76},
  {id:"t5",name:"Demir Çelik SK",color:"#ef4444",c2:"#1e293b",icon:"🛡️",budget:24,stadium:26000,morale:72},
  {id:"t6",name:"Güneş Akademi",color:"#facc15",c2:"#b91c1c",icon:"☀️",budget:20,stadium:19000,morale:75},
  {id:"t7",name:"Fırtına Vadi FK",color:"#2dd4bf",c2:"#115e59",icon:"🌪️",budget:17,stadium:24000,morale:69},
  {id:"t8",name:"Kızıl Kurtlar",color:"#f43f5e",c2:"#0f172a",icon:"🐺",budget:15,stadium:21000,morale:67},
  {id:"t9",name:"Mavi Şimşekler",color:"#60a5fa",c2:"#1e3a8a",icon:"🌩️",budget:14,stadium:17000,morale:65},
  {id:"t10",name:"Poyraz İdman Yurdu",color:"#fb923c",c2:"#0f172a",icon:"🧭",budget:13,stadium:18000,morale:68},
  {id:"t11",name:"Anka Kuşu SK",color:"#e879f9",c2:"#4c1d95",icon:"🔥",budget:11,stadium:14000,morale:64},
  {id:"t12",name:"Liman Gençlik",color:"#34d399",c2:"#064e3b",icon:"⚓",budget:10,stadium:11000,morale:71}
];

const FIRST_NAMES = ["Arda","Kaan","Emir","Mert","Bora","Kerem","Yusuf","Can","Ozan","Tarik","Sinan","Umut","Doruk","Eren","Berk","Mateo","Luka","Soren","Julian","Enzo","Ivan","Goran","Carlos","Paco","Nabil","Marek","Sander","Tiago","Janek","Kaelen","Dante","Zoran","Noel","Rodrigo","Alper","Deniz"];
const LAST_NAMES = ["Yılmaz","Kaya","Demir","Şahin","Çelik","Yıldız","Öztürk","Aydın","Özdemir","Arslan","Doğan","Kılıç","Aslan","Çetin","Koç","Kurt","Özkan","Şimşek","Polat","Keskin","Valdes","Novak","Koric","Lind","Holm","Ferra","Petrov","Vane","Bellini","Silva","Costa","Drakos","Haddad","Ristic","Tomic","Mendez"];
const PERSONALITIES = ["Profesyonel","Hovarda","Egoist","Aidiyetli","Sakatlığa Meyilli","Çalışkan"];

function genPlayer(tier, minOvr, maxOvr, minAge, maxAge) {
  const fn = FIRST_NAMES[Math.floor(Math.random()*FIRST_NAMES.length)];
  const ln = LAST_NAMES[Math.floor(Math.random()*LAST_NAMES.length)];
  const pos = ["KL","DF","DF","OS","OS","FV"][Math.floor(Math.random()*6)];
  const ovr = minOvr + Math.floor(Math.random()*(maxOvr - minOvr + 1));
  const age = minAge + Math.floor(Math.random()*(maxAge - minAge + 1));
  const pot = Math.min(96, ovr + (age <= 20 ? 8 + Math.floor(Math.random()*10) : (age <= 24 ? 3 + Math.floor(Math.random()*5) : 0)));
  const pers = PERSONALITIES[Math.floor(Math.random()*PERSONALITIES.length)];
  return {
    id: "p_" + Math.random().toString(36).substr(2,7),
    name: `${fn} ${ln}`, pos, age, ovr, pot, tier, pers,
    val: +((ovr * 0.13) + (pot - ovr)*0.18).toFixed(1)
  };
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
  const list = [];
  for(let i=0; i<11; i++) list.push(genPlayer("A", base, base+6, 22, 33));
  for(let i=0; i<5; i++) list.push(genPlayer("A", base-5, base-1, 20, 31));
  for(let i=0; i<4; i++) list.push(genPlayer("RES", base-9, base-4, 19, 23));
  for(let i=0; i<4; i++) list.push(genPlayer("U19", 56, 65, 16, 18));
  return list;
}

function genMarket() {
  const m = [];
  for(let i=0; i<10; i++) m.push(genPlayer("MKT", 73, 88, 18, 34));
  return m;
}

function getCrest(t, size=34) {
  const p = PRESET_TEAMS.find(x => x.id === t?.id) || {};
  const c1 = t?.color || p.color || "#10b981", c2 = t?.c2 || p.c2 || "#0f172a", ic = t?.icon || p.icon || "⚽";
  const uid = (t?.id || "x") + "_" + Math.floor(Math.random()*9999);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="vertical-align:middle;flex-shrink:0"><defs><clipPath id="cp_${uid}"><path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z"/></clipPath></defs><g clip-path="url(#cp_${uid})"><rect x="0" y="0" width="32" height="64" fill="${c1}"/><rect x="32" y="0" width="32" height="64" fill="${c2}"/></g><path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z" fill="none" stroke="#f8fafc" stroke-width="3"/><circle cx="32" cy="31" r="14" fill="rgba(15,23,42,0.75)"/><text x="32" y="37" font-size="17" text-anchor="middle" fill="#fff">${ic}</text></svg>`;
}
