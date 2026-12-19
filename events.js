const DILEMMAS = [
  {
    id:"d1", title:"💰 Yıldız Oyuncudan Zam Talebi",
    text:"Takımın en golcü oyuncusu menajeriyle ofisine geldi: 'Maaşıma zam yapmazsanız antrenmanlara çıkmam!'",
    yesText:"Zam Yap (-3 M€, +8 Moral)", noText:"Rest Çek (-8 Moral, -1 Güç)",
    applyYes: (t) => { t.budget = +(t.budget-3).toFixed(1); t.morale = Math.min(100, t.morale+8); return `${t.name} yıldızına zam yaptı; soyunma odası rahatladı.`; },
    applyNo: (t) => { t.morale = Math.max(15, t.morale-8); if(t.squad?.length) t.squad[0].ovr = Math.max(60, t.squad[0].ovr-1); return `${t.name} başkanı rest çekti; yıldız oyuncu küstü!`; }
  },
  {
    id:"d2", title:"🏗️ Belediye'den Stadyum Arazisi Teklifi",
    text:"Belediye başkanı stadyum yanındaki arsayı kulübe devretmek istiyor ancak inşaat maliyeti var.",
    yesText:"Satın Al (-6 M€, +7.000 Kapasite)", noText:"Reddet (Kasa Korunur)",
    applyYes: (t) => { t.budget = +(t.budget-6).toFixed(1); t.stadium += 7000; return `${t.name} yeni araziyle stadyum kapasitesini 7.000 artırdı!`; },
    applyNo: (t) => { return `${t.name} yönetimi arazi teklifini bütçe disiplini gereği reddetti.`; }
  },
  {
    id:"d3", title:"🕵️ Menajerlerden Gizli Komisyon Teklifi",
    text:"Ünlü bir menajer, elindeki genç yeteneği bedelsiz öneriyor ama açıktan komisyon istiyor.",
    yesText:"Kabul Et (-4 M€, +2 Güç, -6 Güven)", noText:"Kapı Dışarı Et (+5 Güven)",
    applyYes: (t) => { t.budget = +(t.budget-4).toFixed(1); if(t.squad?.length) t.squad[1].ovr = Math.min(95, t.squad[1].ovr+2); t.trust = Math.max(10, (t.trust??75)-6); return `${t.name} tartışmalı bir transferle kadrosunu güçlendirdi.`; },
    applyNo: (t) => { t.trust = Math.min(100, (t.trust??75)+5); return `${t.name} başkanı etik dışı menajer teklifini geri çevirdi.`; }
  },
  {
    id:"d4", title:"🔥 Derbi Öncesi Prim Baskısı",
    text:"Kaptanlar ve teknik direktör, bu haftaki kritik maç öncesi ekstra galibiyet primi talep ediyor.",
    yesText:"Prim Sözü Ver (-2.5 M€, +10 Moral)", noText:"Reddet (-5 Moral, -4 Güven)",
    applyYes: (t) => { t.budget = +(t.budget-2.5).toFixed(1); t.morale = Math.min(100, t.morale+10); return `${t.name} soyunma odasında prim coşkusu yaşanıyor!`; },
    applyNo: (t) => { t.morale = Math.max(15, t.morale-5); t.trust = Math.max(10, (t.trust??75)-4); return `${t.name} oyuncuları prim talebi reddedilince morali bozuldu.`; }
  },
  {
    id:"d5", title:"🌍 Avrupa Kulübünden Genç Yeteneğe Teklif",
    text:"Avrupa'dan bir kulüp akademideki genç oyuncunuz için peşin bonservis teklif etti.",
    yesText:"Sat (+7 M€, -1 Kadro Gücü)", noText:"Takımda Tut (+6 Moral)",
    applyYes: (t) => { t.budget = +(t.budget+7).toFixed(1); if(t.squad?.length) t.squad[t.squad.length-1].ovr = Math.max(58, t.squad[t.squad.length-1].ovr-1); return `${t.name} genç yeteneğini 7 M€ karşılığında ihraç etti!`; },
    applyNo: (t) => { t.morale = Math.min(100, t.morale+6); return `${t.name} taraftarı, genç yıldızın takımda tutulmasını ayakta alkışladı.`; }
  }
];

const SPONSORS = [
  { id:"sp_safe", name:"🛡️ Yerel Banka (Güvenli)", advance:5, targetRank:12, penalty:0, desc:"Peşin 5 M€ verir. Lig sıralaması şartı yoktur." },
  { id:"sp_top4", name:"🚀 Global Havayolu (Hedefli)", advance:14, targetRank:4, penalty:18, desc:"Peşin 14 M€ verir! Şart: 10. haftada İlk 4'te olmak (Olmazsa 18 M€ ceza)." },
  { id:"sp_champ", name:"👑 Dev Holding (Şampiyonluk)", advance:22, targetRank:1, penalty:28, desc:"Peşin 22 M€ verir! Şart: 10. haftada Lider olmak (Olmazsa 28 M€ ceza)." }
];
