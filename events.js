const DILEMMAS = [
  {
    id:"d1", title:"🍾 Gece Kulübü Skandalı!",
    getDesc: (t) => {
      const hov = (t.squad||[]).find(p=>p.pers==="Hovarda") || t.squad[0];
      return `Hovarda yıldızınız <b>${hov ? hov.name : 'Golcünüz'}</b> sabaha karşı gece kulübü çıkışında kameralara yakalandı! Teknik direktör kadro dışı bırakılmasını istiyor.`;
    },
    yesText:"Hocayı Dinle (Para Cezası +2M€, -10 Moral)", noText:"Oyuncuyu Koru (-12 Hoca Güveni, +4 Moral)",
    applyYes: (t) => { t.budget = +(t.budget+2).toFixed(1); t.morale = Math.max(15, t.morale-10); t.trust = Math.min(100, (t.trust??75)+8); return `${t.name} başkanı disiplini seçti ve gece kuşu yıldızına ağır para cezası kesti.`; },
    applyNo: (t) => { t.trust = Math.max(10, (t.trust??75)-12); t.morale = Math.min(100, t.morale+4); return `${t.name} başkanı yıldız oyuncusuna sahip çıktı; teknik direktör küplere bindi!`; }
  },
  {
    id:"d2", title:"🗣️ Hoca Transfer Baskısı Yapıyor!",
    getDesc: (t) => {
      const c = COACHES.find(x=>x.id===t.coachId) || COACHES[0];
      return `Teknik direktör <b>${c.name}</b> rapor sundu: 'Başkan, takımın omurgası zayıf! Scout ekibinin önerdiği özel oyuncuyu hemen kadroya katmalıyız.'`;
    },
    yesText:"Hocanın İstediği Yıldızı Al (-9 M€, +81 Güç Oyuncu)", noText:"Bütçe Yok De (-10 Hoca Güveni)",
    applyYes: (t) => {
      t.budget = +(t.budget-9).toFixed(1);
      t.trust = Math.min(100, (t.trust??75)+12);
      const np = genPlayer("A", 80, 84, 24, 28);
      np.pers = "Profesyonel";
      t.squad.push(np);
      return `${t.name} hocasının isteğini kırmadı ve ${np.name} (${np.ovr}) ile sözleşme imzaladı!`;
    },
    applyNo: (t) => { t.trust = Math.max(10, (t.trust??75)-10); return `${t.name} yönetimi hocanın transfer talebini reddetti.`; }
  },
  {
    id:"d3", title:"🔥 Soyunma Odasında Ego Savaşı!",
    getDesc: (t) => {
      const ego = (t.squad||[]).find(p=>p.pers==="Egoist") || t.squad[1];
      return `Egoist yıldız <b>${ego ? ego.name : 'Orta saha oyuncunuz'}</b> taktik sistemden şikayetçi olup basına bilgi sızdırdı!`;
    },
    yesText:"Kadro Dışı & Satış Listesi (-1 Güç, +8 Güven)", noText:"Maaşına Zam Yapıp Sustur (-3.5 M€, +5 Moral)",
    applyYes: (t) => {
      t.trust = Math.min(100, (t.trust??75)+8);
      if(t.squad?.length) t.squad[1].ovr = Math.max(62, t.squad[1].ovr-1);
      return `${t.name} soyunma odasını karıştıran oyuncuya haddini bildirdi.`;
    },
    applyNo: (t) => { t.budget = +(t.budget-3.5).toFixed(1); t.morale = Math.min(100, t.morale+5); return `${t.name} krizi para gücüyle örtbas etti.`; }
  },
  {
    id:"d4", title:"🏗️ Belediye'den Stadyum Arazisi Teklifi",
    getDesc: () => "Belediye başkanı stadyum yanındaki arsayı kulübe devretmek istiyor ancak inşaat maliyeti var.",
    yesText:"Satın Al (-6 M€, +7.000 Kapasite)", noText:"Reddet (Kasa Korunur)",
    applyYes: (t) => { t.budget = +(t.budget-6).toFixed(1); t.stadium += 7000; return `${t.name} yeni araziyle stadyum kapasitesini 7.000 artırdı!`; },
    applyNo: (t) => `${t.name} yönetimi arazi teklifini bütçe disiplini gereği reddetti.`
  },
  {
    id:"d5", title:"🌍 Avrupa'dan Genç Yeteneğe Teklif",
    getDesc: (t) => {
      const y = (t.squad||[]).find(p=>p.tier==="U19") || t.squad[t.squad.length-1];
      return `Avrupa'dan bir kulüp U19 akademinizdeki <b>${y ? y.name : 'genç yetenek'}</b> için 8 M€ bonservis teklif etti.`;
    },
    yesText:"Sat (+8 M€, Akademi Boşalır)", noText:"Takımda Tut (+6 Moral, +2 Genç Gücü)",
    applyYes: (t) => {
      t.budget = +(t.budget+8).toFixed(1);
      const idx = t.squad.findIndex(p=>p.tier==="U19");
      if(idx > -1) t.squad.splice(idx, 1);
      return `${t.name} akademi yıldızını 8 M€ karşılığında Avrupa'ya sattı!`;
    },
    applyNo: (t) => {
      t.morale = Math.min(100, t.morale+6);
      const y = t.squad.find(p=>p.tier==="U19");
      if(y) y.ovr = Math.min(90, y.ovr+2);
      return `${t.name} geleceğin yıldızını satmayı reddetti!`;
    }
  }
];

const SPONSORS = [
  { id:"sp_safe", name:"🛡️ Yerel Banka (Güvenli)", advance:5, targetRank:12, penalty:0, desc:"Peşin 5 M€ verir. Lig sıralaması şartı yoktur." },
  { id:"sp_top4", name:"🚀 Global Havayolu (Hedefli)", advance:14, targetRank:4, penalty:18, desc:"Peşin 14 M€ verir! Şart: 10. haftada İlk 4'te olmak (Olmazsa 18 M€ ceza)." },
  { id:"sp_champ", name:"👑 Dev Holding (Şampiyonluk)", advance:22, targetRank:1, penalty:28, desc:"Peşin 22 M€ verir! Şart: 10. haftada Lider olmak (Olmazsa 28 M€ ceza)." }
];

function buildIntelReport(t) {
  const c = COACHES.find(x=>x.id===t.coachId) || COACHES[0];
  const sq = t.squad || [];
  const haters = sq.filter(p => getCoachRel(c, p).score < 0);
  const lovers = sq.filter(p => getCoachRel(c, p).score > 0);
  const hovardalar = sq.filter(p => p.pers === "Hovarda");
  const lines = [];
  if (haters.length) lines.push(`⚠️ <b>Hoca Krizi:</b> ${c.name}, ${haters.map(x=>x.name).slice(0,2).join(", ")} ile hiç anlaşamıyor (Maç performansı düşüyor).`);
  else lines.push(`✅ <b>Soyunma Odası:</b> ${c.name} ile kadro arasında ciddi bir kriz yok.`);
  if (lovers.length) lines.push(`💚 <b>Hocanın Gözdeleri:</b> ${lovers.map(x=>x.name).slice(0,2).join(", ")} ekstra motivasyonla oynuyor.`);
  if (hovardalar.length) lines.push(`🍾 <b>Gece Hayatı İstihbaratı:</b> Kadroda ${hovardalar.length} hovarda oyuncu var (${hovardalar[0].name}); her an magazinde patlayabilir!`);
  return lines.join("<br>");
}
