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
  {id:"t1",name:"Atlantis United",color:"#38bdf8",budget:44,stadium:46000,morale:84,stars:["Mateo Silva","Luka Novak","Diego Costa","Marco Rossi","Kerem Demir","Viktor Lind"]},
  {id:"t2",name:"Kuzey Yıldızı FK",color:"#f59e0b",budget:40,stadium:42000,morale:80,stars:["Soren Berg","Emir Kaya","Tariq Hassan","Lucas Moura","Bora Yılmaz","André Gomez"]},
  {id:"t3",name:"Valkyrie Athletic",color:"#a855f7",budget:35,stadium:38000,morale:78,stars:["Julian Vane","Arda Şahin","Nico Paz","Kaan Aksoy","Bruno Dias","Leo Santos"]},
  {id:"t4",name:"Olimpos Gücü",color:"#10b981",budget:29,stadium:33000,morale:76,stars:["Alexios K.","Mert Öztürk","Rami Malek","Cem Karaca","Ivan Peric","Tarik Alkan"]},
  {id:"t5",name:"Demir Çelik SK",color:"#ef4444",budget:24,stadium:26000,morale:72,stars:["Hakan Polat","Enes Yıldız","Goran Pandev","Umut Bulut","Sinan Kurt","Melih Can"]},
  {id:"t6",name:"Güneş Akademi",color:"#facc15",budget:20,stadium:19000,morale:75,stars:["Yusuf Aydın","Carlos Vela","Oğuzhan Ö.","Samet Akay","Paco Alcacer","Deniz Türüç"]},
  {id:"t7",name:"Fırtına Vadi FK",color:"#2dd4bf",budget:17,stadium:24000,morale:69,stars:["Burak Çelik","Nabil Fekir","Tolga Ciğer","Alper Potuk","Adem Ljajic","Serdar Gür"]},
  {id:"t8",name:"Kızıl Kurtlar",color:"#f43f5e",budget:15,stadium:21000,morale:67,stars:["Eren Derdi","Marek Hamsik","Yunus Akgün","Halil Akbu","Ozan Tufan","Taylan Ant"]},
  {id:"t9",name:"Mavi Şimşekler",color:"#60a5fa",budget:14,stadium:17000,morale:65,stars:["Batuhan K.","Salih Uçan","Emre Mor","Dorukhan T.","Berkay Öz","İsmail Köy"]},
  {id:"t10",name:"Altın Ordu 1903",color:"#fb923c",budget:13,stadium:18000,morale:68,stars:["Furkan Soy","Recep Niyaz","Soner Aydoğ","Mustafa Pek","Ahmet İlhan","Volkan Şen"]},
  {id:"t11",name:"Anka Kuşu SK",color:"#e879f9",budget:11,stadium:14000,morale:64,stars:["Ömer Bayram","Sabri Sarı","Olcan Adın","Tarık Çam","Selçuk İnan","Yekta Kurt"]},
  {id:"t12",name:"Liman Gençlik",color:"#34d399",budget:10,stadium:11000,morale:71,stars:["Caner Erkin","Mehmet Topal","Gökhan Gönül","Hasan Ali","Alperen Uysal","Barış Baş"]}
];

const MARKET_POOL = [
  {name:"Kylian V. (25)",pos:"FV",ovr:87,price:25},{name:"Kevin D.B. (31)",pos:"OS",ovr:85,price:22},
  {name:"Zlatan I. (36)",pos:"FV",ovr:81,price:11},{name:"Pepe L. (38)",pos:"DF",ovr:80,price:10},
  {name:"Lamine Y. (18)",pos:"FV",ovr:79,price:15},{name:"Antoine G. (32)",pos:"OS",ovr:83,price:17},
  {name:"Rodri H. (28)",pos:"OS",ovr:86,price:23},{name:"Virgil V.D. (32)",pos:"DF",ovr:84,price:19},
  {name:"Rafael L. (25)",pos:"FV",ovr:82,price:16},{name:"Jan O. (31)",pos:"KL",ovr:82,price:14}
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
