const COACHES = [
  {id:"c0",name:"Yılmaz Hoca",style:"Dengeli Oyun",trait:"Uyumlu & Ekonomik",atk:0,def:0,mor:0,fee:0,sal:.3,sev:.5,desc:"Kulübün öz evladı. Düşük maaş alır, yönetimle tartışmaz."},
  {id:"c1",name:"Jürgen K.",style:"Gegenpress",trait:"Coşkulu & Karizmatik",atk:5,def:-1,mor:3,fee:5,sal:1.2,sev:3.5,desc:"Şok presle bol gol attırır, tribünleri coşturur (+%3 moral)."},
  {id:"c2",name:"José M.",style:"Otobüs Taktik",trait:"Kibirli & Polemikçi",atk:-1,def:6,mor:-1,fee:5.5,sal:1.3,sev:4.5,desc:"Kalesini gole kapatır, 1-0 kazanır ama sıkıcı futbol morali düşürür."},
  {id:"c3",name:"Pep G.",style:"Tiki-Taka",trait:"Taktik Dehası",atk:4,def:3,mor:1,fee:7,sal:1.5,sev:5,desc:"Hem hücumu hem savunmayı güçlendirir ama maaşı yüksektir."},
  {id:"c4",name:"İmparator F.",style:"Kaos Futbolu",trait:"Otoriter Lider",atk:4,def:0,mor:4,fee:4,sal:1,sev:3,desc:"Takımı ateşler (+%4 moral). Kaybedince yönetimi eleştirebilir."},
  {id:"c5",name:"Marcelo B.",style:"Gençlik Projesi",trait:"İşkolik Analist",atk:2,def:1,mor:0,fee:3,sal:.7,sev:1.5,desc:"Her hafta genç yetenek parlatarak kadroya +1 kalıcı güç ekler."}
];

const STAFFS = [
  {k:"scout",t:"🕵️ Sportif Direktör",d:"Transfer pazarındaki oyuncu fiyatlarını seviye başı %8 düşürür.",c:4},
  {k:"finance",t:"💰 Finans Müdürü",d:"Haftalık sponsorluk gelirini seviye başı +0.8 M€ artırır.",c:4},
  {k:"medical",t:"🩺 Sağlık Ekibi",d:"Sakatlıkları önler, maçlarda +1 istikrar gücü verir.",c:3.5},
  {k:"youth",t:"🌱 Altyapı Şefi",d:"Sv.3+ olunca her 2 haftada bir genç oyuncuyu +2 güçlendirir.",c:3.5}
];

const PRESET_TEAMS = [
  {id:"t1",name:"Aslan Saray SK",color:"#f59e0b",budget:42,stadium:45000,morale:82,stars:["Mauro İ.","Dries M.","Lucas T.","Fernando M.","Barış A.","Davinson S."]},
  {id:"t2",name:"Kadıköy Boğaları",color:"#38bdf8",budget:40,stadium:44000,morale:80,stars:["Edin D.","Dusan T.","Fred R.","Sebastian S.","İrfan C.","Ferdi K."]},
  {id:"t3",name:"Boğaz Kartalları",color:"#e2e8f0",budget:34,stadium:38000,morale:78,stars:["Ciro İ.","Rafa S.","Gedson F.","Semih K.","Mert G.","Gabriel P."]},
  {id:"t4",name:"Karadeniz Fırtınası",color:"#a855f7",budget:28,stadium:32000,morale:76,stars:["Edin V.","Uğurcan Ç.","Anthony N.","Simon B.","Okay Y.","Enis D."]},
  {id:"t5",name:"Başkent Gücü",color:"#ef4444",budget:22,stadium:20000,morale:70,stars:["Ali S.","Efecan K.","Emre K.","Bahadır G.","Tolga C.","Riad B."]},
  {id:"t6",name:"Ege Efeleri FK",color:"#10b981",budget:19,stadium:18000,morale:74,stars:["Romulo C.","Dennis M.","Taha A.","Doğan E.","Yalçın K.","David T."]},
  {id:"t7",name:"Anadolu Kaplanları",color:"#f97316",budget:16,stadium:25000,morale:68,stars:["Guilherme S.","Sokol C.","Soner D.","Adil D.","Deniz T.","Jakub S."]},
  {id:"t8",name:"Akdeniz Şimşekleri",color:"#38bdf8",budget:14,stadium:22000,morale:65,stars:["Yusuf S.","Semih G.","Maestro","Gravillon","Bünyamin B.","Sam L."]},
  {id:"t9",name:"Boğaziçi Kasımpaşa",color:"#60a5fa",budget:18,stadium:14000,morale:66,stars:["Nuno Da C.","Aytaç K.","Haris H.","Mamadou F.","Claudio W.","Gökhan G."]},
  {id:"t10",name:"Sivas Yiğidolar",color:"#ef4444",budget:13,stadium:20000,morale:69,stars:["Rey M.","Uğur Ç.","Charis C.","Fode K.","Emrah B.","Ali Ş."]},
  {id:"t11",name:"Gaziantep Şahinleri",color:"#f43f5e",budget:12,stadium:19000,morale:64,stars:["Alexandru M.","Mustafa E.","Deian S.","Furkan S.","Arda K.","Ertuğrul E."]},
  {id:"t12",name:"Bodrum Korsanları",color:"#10b981",budget:11,stadium:10000,morale:75,stars:["George P.","Fredy R.","Gökdeniz B.","Taylan A.","Celustka","Sousa"]}
];

const MARKET_POOL = [
  {name:"Victor O. (25)",pos:"FV",ovr:86,price:24},{name:"Anderson T. (30)",pos:"OS",ovr:83,price:16},
  {name:"Mario B. (33)",pos:"FV",ovr:79,price:9},{name:"Sergio R. (38)",pos:"DF",ovr:81,price:11},
  {name:"Arda Y. (19)",pos:"OS",ovr:78,price:13},{name:"Wilfried Z. (31)",pos:"FV",ovr:82,price:14},
  {name:"Hakan Ç. (30)",pos:"OS",ovr:85,price:21},{name:"Merih D. (26)",pos:"DF",ovr:80,price:12},
  {name:"Kerem A. (25)",pos:"FV",ovr:80,price:13},{name:"Altay B. (26)",pos:"KL",ovr:78,price:10}
];

function buildSquad(t) {
  const baseOvr = t.budget >= 35 ? 77 : (t.budget >= 20 ? 72 : 67);
  const posList = ["FV","OS","OS","DF","KL","FV","OS","DF","DF","DF","OS"];
  const extraNames = ["Kaan Y.","Emre D.","Burak K.","Caner E.","Ozan T.","Serdar A."];
  const allNames = [...t.stars, ...extraNames];
  return allNames.slice(0,11).map((n, i) => {
    const ovr = baseOvr + (i < 4 ? 4 : 0) + Math.floor(Math.random()*3);
    return { id: "pl_"+i+"_"+Math.floor(Math.random()*999), name: n, pos: posList[i], ovr: ovr, val: +(ovr * 0.14).toFixed(1) };
  });
}
