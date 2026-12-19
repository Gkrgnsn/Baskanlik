const COACHES = [
  {id:"c0",name:"Kerim Tuncer",style:"Dengeli Oyun",trait:"Uyumlu & Ekonomik",atk:0,def:0,mor:0,fee:0,sal:.3,sev:.5,desc:"Kulübün öz evladı. Düşük maaş alır, yönetimle asla tartışmaz."},
  {id:"c1",name:"Viktor Lindholm",style:"Şok Pres & Hücum",trait:"Coşkulu & Karizmatik",atk:5,def:-1,mor:3,fee:5,sal:1.2,sev:3.5,desc:"Takıma nefes aldırmayan hücum futbolu oynatır, tribünleri ayağa kaldırır (+%3 moral)."},
  {id:"c2",name:"Lorenzo Vieri",style:"Katı Savunma",trait:"Kibirli & Polemikçi",atk:-1,def:6,mor:-1,fee:5.5,sal:1.3,sev:4.5,desc:"Kalesini gole kapatır, kritik maçları 1-0 kazanır ama sıkıcı futbol morali hafif düşürür."},
  {id:"c3",name:"Matias Soriano",style:"Pas & Hakimiyet",trait:"Taktik Dehası",atk:4,def:3,mor:1,fee:7,sal:1.5,sev:5,desc:"Hem hücumu hem savunmayı zirveye taşır ama imza parası ve maaşı yüksektir."},
  {id:"c4",name:"Turgut Akıncı",style:"Baskılı & Kaos",trait:"Otoriter Lider",atk:4,def:0,mor:4,fee:4,sal:1,sev:3,desc:"Kritik haftalarda takımı inanılmaz ateşler (+%4 moral). Mağlubiyetlerde basını sarsar."},
  {id:"c5",name:"Henrik Dalgaard",style:"Gençlik Projesi",trait:"İşkolik Analist",atk:2,def:1,mor:0,fee:3,sal:.7,sev:1.5,desc:"Her hafta genç yetenek parlatarak kadroya +1 kalıcı güç ekler."}
];

const STAFFS = [
  {k:"scout",t:"🕵️ Sportif Direktör",d:"Transfer pazarındaki oyuncu fiyatlarını seviye başı %8 düşürür.",c:4},
  {k:"finance",t:"💰 Finans Müdürü",d:"Haftalık sponsorluk gelirini seviye başı +0.8 M€ artırır.",c:4},
  {k:"medical",t:"🩺 Sağlık Ekibi",d:"Sakatlıkları önler, maçlarda +1 istikrar gücü verir.",c:3.5},
  {k:"youth",t:"🌱 Altyapı Şefi",d:"Sv.3+ olunca her 2 haftada bir genç oyuncuyu +2 güçlendirir.",c:3.5}
];

const PRESET_TEAMS = [
  {id:"t1",name:"Atlantis United",color:"#38bdf8",c2:"#0f172a",icon:"🔱",budget:44,stadium:46000,morale:84,stars:["Mateo Valdes","Luka Novak","Dario Koric","Soren Lind","Arda Keskin","Bora Alkan"]},
  {id:"t2",name:"Kuzey Yıldızı FK",color:"#f59e0b",c2:"#1e293b",icon:"★",budget:40,stadium:42000,morale:80,stars:["Kasper Holm","Emir Soylu","Tariq Mansur","Lucas Ferra","Kaan Yalçın","Niko Petrov"]},
  {id:"t3",name:"Valkyrie Athletic",color:"#a855f7",c2:"#f8fafc",icon:"⚔️",budget:35,stadium:38000,morale:78,stars:["Julian Vane","Mert Karahan","Enzo Bellini","Doruk Tekin","Bruno Silva","Leo Costa"]},
  {id:"t4",name:"Olimpos Gücü",color:"#10b981",c2:"#f8fafc",icon:"⚡",budget:29,stadium:33000,morale:76,stars:["Alexios Drakos","Cem Özkan","Rami Haddad","Tarik Güneş","Ivan Ristic","Onur Yiğit"]},
  {id:"t5",name:"Demir Çelik SK",color:"#ef4444",c2:"#1e293b",icon:"🛡️",budget:24,stadium:26000,morale:72,stars:["Hakan Durmaz","Sinan Kurt","Goran Tomic","Umut Bozkurt","Melih Aksoy","Pavel Kral"]},
  {id:"t6",name:"Güneş Akademi",color:"#facc15",c2:"#b91c1c",icon:"☀️",budget:20,stadium:19000,morale:75,stars:["Yusuf Erdem","Carlos Mendez","Oğuzhan Tan","Samet Kılıç","Paco Reyes","Deniz Bulut"]},
  {id:"t7",name:"Fırtına Vadi FK",color:"#2dd4bf",c2:"#115e59",icon:"🌪️",budget:17,stadium:24000,morale:69,stars:["Burak Sezer","Nabil Darwish","Tolga Şen","Alper Yücel","Milan Jovic","Serdar Çetin"]},
  {id:"t8",name:"Kızıl Kurtlar",color:"#f43f5e",c2:"#0f172a",icon:"🐺",budget:15,stadium:21000,morale:67,stars:["Eren Polat","Marek Varga","Yunus Demir","Halil Kaya","Ozan Acar","Taylan Özer"]},
  {id:"t9",name:"Mavi Şimşekler",color:"#60a5fa",c2:"#1e3a8a",icon:"🌩️",budget:14,stadium:17000,morale:65,stars:["Batuhan Arslan","Salih Koç","Emre Güler","Berkay Aydın","İsmail Taş","Fikret Can"]},
  {id:"t10",name:"Poyraz İdman Yurdu",color:"#fb923c",c2:"#0f172a",icon:"🧭",budget:13,stadium:18000,morale:68,stars:["Furkan Çelik","Recep Yıldırım","Soner Balcı","Mustafa Duman","Ahmet Uçar","Volkan Efe"]},
  {id:"t11",name:"Anka Kuşu SK",color:"#e879f9",c2:"#4c1d95",icon:"🔥",budget:11,stadium:14000,morale:64,stars:["Ömer Sancak","Sabri Yavuz","Olcan Şahin","Tarık Özdemir","Selçuk Ateş","Yekta Bilgin"]},
  {id:"t12",name:"Liman Gençlik",color:"#34d399",c2:"#064e3b",icon:"⚓",budget:10,stadium:11000,morale:71,stars:["Caner Toprak","Mehmet Akın","Gökhan Doğan","Hasan Çınar","Alperen Kuzu","Barış Gül"]}
];

function getCrest(t, size=34) {
  const p = PRESET_TEAMS.find(x => x.id === t?.id) || {};
  const c1 = t?.color || p.color || "#10b981";
  const c2 = t?.c2 || p.c2 || "#0f172a";
  const ic = t?.icon || p.icon || "⚽";
  const uid = (t?.id || "x") + "_" + Math.floor(Math.random()*9999);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="vertical-align:middle;flex-shrink:0">
    <defs><clipPath id="cp_${uid}"><path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z"/></clipPath></defs>
    <g clip-path="url(#cp_${uid})">
      <rect x="0" y="0" width="32" height="64" fill="${c1}"/>
      <rect x="32" y="0" width="32" height="64" fill="${c2}"/>
    </g>
    <path d="M32 4 L56 14 V32 C56 47 45 56 32 60 C19 56 8 47 8 32 V14 Z" fill="none" stroke="#f8fafc" stroke-width="3"/>
    <circle cx="32" cy="31" r="14" fill="rgba(15,23,42,0.75)"/>
    <text x="32" y="37" font-size="17" text-anchor="middle" fill="#fff">${ic}</text>
  </svg>`;
}

const MARKET_POOL = [
  {name:"Kaelen Vance (24)",pos:"FV",ovr:87,price:25},{name:"Dante Moretti (29)",pos:"OS",ovr:85,price:22},
  {name:"Zoran Kolarov (34)",pos:"FV",ovr:81,price:11},{name:"Héctor Salazar (36)",pos:"DF",ovr:80,price:10},
  {name:"Noel Lindqvist (19)",pos:"FV",ovr:79,price:15},{name:"Aurelien Blanc (31)",pos:"OS",ovr:83,price:17},
  {name:"Rodrigo Navarro (27)",pos:"OS",ovr:86,price:23},{name:"Sander Van Dijk (30)",pos:"DF",ovr:84,price:19},
  {name:"Tiago Monteiro (25)",pos:"FV",ovr:82,price:16},{name:"Janek Kowalski (31)",pos:"KL",ovr:82,price:14}
];

function buildSquad(t) {
  const baseOvr = t.budget >= 35 ? 77 : (t.budget >= 20 ? 72 : 67);
  const posList = ["FV","OS","OS","DF","KL","FV","OS","DF","DF","DF","OS"];
  const extraNames = ["Kaan Yılmazer","Emre Dalkıran","Burak Karaca","Caner Ekinci","Ozan Tunç","Serdar Avcı"];
  const allNames = [...t.stars, ...extraNames];
  return allNames.slice(0,11).map((n, i) => {
    const ovr = baseOvr + (i < 4 ? 4 : 0) + Math.floor(Math.random()*3);
    return { id: "pl_"+i+"_"+Math.floor(Math.random()*999), name: n, pos: posList[i], ovr: ovr, val: +(ovr * 0.14).toFixed(1) };
  });
}
