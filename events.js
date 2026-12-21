const DILEMMAS = [
  {
    id:"d1", title:"🍾 Gece Kulübü Skandalı!",
    canTrigger: (t) => (t.squad||[]).some(p=>p.tier==="A" && p.pers==="Hovarda"),
    getDesc: (t) => {
      const hov = (t.squad||[]).find(p=>p.tier==="A" && p.pers==="Hovarda") || t.squad[0];
      const fine = hov ? +((hov.wage||0.3) * 2).toFixed(2) : 0.6;
      return `Hovarda yıldızınız <b>${hov ? hov.name : 'Golcünüz'}</b> sabaha karşı gece kulübü çıkışında yakalandı! Hocanız <b>2 hafta kadro dışı</b> ve <b>2 haftalık maaş (${fine} M€)</b> cezası istiyor.`;
    },
    yesText:"Hocayı Dinle (2 Hf Kadro Dışı & Maaş Cezası)", noText:"Oyuncuyu Koru (-12 Hoca Güveni, +4 Moral)",
    applyYes: (t) => {
      const hov = (t.squad||[]).find(p=>p.tier==="A" && p.pers==="Hovarda");
      let fine = 0.5;
      if (hov) {
        fine = +((hov.wage||0.3) * 2).toFixed(2);
        hov.tier = "RES";
        hov.suspended = 2;
      }
      t.budget = +(t.budget + fine).toFixed(2);
      t.morale = Math.max(15, t.morale - 8);
      t.trust = Math.min(100, (t.trust??75) + 8);
      return `${t.name} başkanı disiplini seçti: ${hov ? hov.name : 'Oyuncu'} 2 hafta kadro dışı bırakıldı ve ${fine} M€ maaş cezası kesildi!`;
    },
    applyNo: (t) => { t.trust = Math.max(10, (t.trust??75)-12); t.morale = Math.min(100, t.morale+4); return `${t.name} başkanı yıldız oyuncusuna sahip çıktı; teknik direktör küplere bindi!`; }
  },
  {
    id:"d2", title:"📝 Sözleşme Yenileme Baskısı!",
    canTrigger: (t) => (t.squad||[]).some(p => p.tier === "A" && (p.contract ?? 2) <= 1),
    getDesc: (t) => {
      const exp = (t.squad||[]).find(p => p.tier === "A" && (p.contract ?? 2) <= 1);
      return `Sözleşmesi son yılına giren <b>${exp ? exp.name : 'Yıldızınız'}</b> menajerini ofise gönderdi: 'Zamlı 3 yıllık kontrat imzalamazsak sezon sonu bedelsiz giderim!'`;
    },
    yesText:"3 Yıl Uzat (-3.5 M€ İmza, +6 Moral)", noText:"Masadan Kalk (-8 Moral)",
    applyYes: (t) => {
      t.budget = +(t.budget-3.5).toFixed(1);
      t.morale = Math.min(100, t.morale+6);
      const exp = (t.squad||[]).find(p => p.tier === "A" && (p.contract ?? 2) <= 1);
      if(exp) { exp.contract = 3; exp.wage = +(exp.wage*1.25).toFixed(2); }
      return `${t.name} yıldızıyla 3 yıllık yeni sözleşme imzaladı!`;
    },
    applyNo: (t) => { t.morale = Math.max(15, t.morale-8); return `${t.name} sözleşme görüşmesinde rest çekti; oyuncu ayrılığı kafasına koydu.`; }
  },
  {
    id:"d3", title:"🐪 Çöl Liginden Çılgın Teklif!",
    canTrigger: (t) => (t.squad||[]).filter(p=>p.tier==="A").length > 12,
    getDesc: (t) => {
      const star = [...(t.squad||[])].filter(p=>p.tier==="A").sort((a,b)=>b.ovr-a.ovr)[0];
      const offer = star ? +(star.val * 1.7).toFixed(1) : 15;
      return `Petrol zengini bir kulüp yıldızınız <b>${star ? star.name : 'Golcünüz'}</b> için piyasa değerinin çok üstünde <b>${offer} M€</b> teklif etti!`;
    },
    yesText:"Teklifi Kabul Et (Kasayı Doldur, -6 Moral)", noText:"Reddet (+7 Moral)",
    applyYes: (t) => {
      const idx = (t.squad||[]).findIndex(p=>p.tier==="A");
      if(idx > -1) {
        const st = t.squad[idx];
        const offer = +(st.val * 1.7).toFixed(1);
        t.budget = +(t.budget + offer).toFixed(1);
        t.squad.splice(idx, 1);
        t.morale = Math.max(15, t.morale-6);
        return `${t.name}, ${st.name} transferinden kasasına tam ${offer} M€ koydu!`;
      }
      return `${t.name} transferi tamamladı.`;
    },
    applyNo: (t) => { t.morale = Math.min(100, t.morale+7); return `${t.name} astronomik teklifi elinin tersiyle itti; tribünler mest oldu!`; }
  },
  {
    id:"d4", title:"🧾 Vergi Müfettişleri Baskını!",
    canTrigger: () => true,
    getDesc: () => "Maliye müfettişleri geçmiş dönem transfer sözleşmelerinde usulsüzlük tespit etti. Ya uzlaşma ödeyeceksin ya da itiraz edip puan silme riskine gireceksin.",
    yesText:"Uzlaş & Öde (-4.5 M€)", noText:"İtiraz Et (%50 Ceza Yok / %50 -3 Puan)",
    applyYes: (t) => { t.budget = +(t.budget-4.5).toFixed(1); return `${t.name} vergi cezasını ödeyip dosyayı kapattı.`; },
    applyNo: (t) => {
      if(Math.random() < 0.5) return `${t.name} hukuk ekibi itirazı kazandı; tek kuruş ödenmedi!`;
      t.pts = Math.max(0, t.pts - 3);
      return `🚨 MAHKEME ŞOKU: ${t.name} itirazı kaybetti ve federasyon -3 Puan sildi!`;
    }
  }
];
DILEMMAS.push(
  {
    id:"d5", title:"🗣️ Hoca Transfer Baskısı Yapıyor!",
    canTrigger: () => true,
    getDesc: (t) => {
      const c = COACHES.find(x=>x.id===t.coachId) || COACHES[0];
      return `Teknik direktör <b>${c.name}</b> rapor sundu: 'Başkan, scout ekibinin önerdiği özel oyuncuyu hemen almazsak zirve yarışından koparız!'`;
    },
    yesText:"Hocanın İstediği Yıldızı Al (-9 M€)", noText:"Bütçe Yok De (-10 Hoca Güveni)",
    applyYes: (t) => {
      t.budget = +(t.budget-9).toFixed(1);
      t.trust = Math.min(100, (t.trust??75)+12);
      const usedLn = new Set((t.squad||[]).map(x=>x.name.split(" ")[1]));
      const np = genPlayer("A", 81, 85, 24, 28, data?.week||1, usedLn);
      np.pers = "Profesyonel";
      t.squad.push(np);
      return `${t.name} hocasının isteğini kırmadı ve ${np.name} (${np.pos} • ${np.ovr}) ile sözleşme imzaladı!`;
    },
    applyNo: (t) => { t.trust = Math.max(10, (t.trust??75)-10); return `${t.name} yönetimi hocanın transfer talebini reddetti.`; }
  },
  {
    id:"d6", title:"🕴️ Menajer Ağı Şantajı!",
    canTrigger: () => true,
    getDesc: () => "Ünlü bir menajer grubu kulübe komisyon teklif etti: 'Bize 3 M€ danışmanlık ücreti vermezseniz elimizdeki genç yetenekleri sözleşme yenilememeye kışkırtırız!'",
    yesText:"Komisyonu Öde (-3 M€, -6 Kongre Oyu)", noText:"Reddet (+6 Kongre Oyu, -8 Moral)",
    applyYes: (t) => { t.budget = +(t.budget-3).toFixed(1); t.congress = Math.max(10, (t.congress??80)-6); return `${t.name} menajer ağına boyun eğdi; kongre üyeleri tepkili.`; },
    applyNo: (t) => { t.congress = Math.min(100, (t.congress??80)+6); t.morale = Math.max(15, t.morale-8); return `${t.name} başkanı menajer şantajını reddetti; soyunma odasında huzursuzluk var.`; }
  },
  {
    id:"d7", title:"📣 Ultra Taraftar Grubu Tesis Önünde!",
    canTrigger: (t) => t.morale < 65,
    getDesc: () => "Tribün liderleri tesis önünde toplandı: 'Bilet fiyatlarını indirip deplasman otobüsü desteği vermezseniz tribünleri boşaltacağız!'",
    yesText:"Talebi Kabul Et (-1.5 M€, +12 Moral)", noText:"Taviz Verme (-10 Moral)",
    applyYes: (t) => { t.budget = +(t.budget-1.5).toFixed(1); t.ticket = "low"; t.morale = Math.min(100, t.morale+12); return `${t.name} taraftarlarla barıştı; stat yeniden dolacak!`; },
    applyNo: (t) => { t.morale = Math.max(10, t.morale-10); return `${t.name} yönetimi tribün liderlerini geri çevirdi; boykot başlıyor!`; }
  }
);

function pickRandomDilemma(t) {
  const valid = DILEMMAS.filter(d => !d.canTrigger || d.canTrigger(t));
  if (!valid.length) return null;
  return valid[Math.floor(Math.random() * valid.length)].id;
}

const SPONSORS = [
  { id:"sp_safe", name:"🛡️ Yerel Banka (Güvenli)", advance:6, targetRank:12, penalty:0, desc:"Peşin 6 M€ verir. Lig sıralaması şartı yoktur." },
  { id:"sp_top4", name:"🚀 Global Havayolu (Hedefli)", advance:15, targetRank:4, penalty:18, desc:"Peşin 15 M€ verir! Şart: 10. haftada İlk 4'te olmak (Olmazsa 18 M€ ceza)." },
  { id:"sp_champ", name:"👑 Dev Holding (Şampiyonluk)", advance:24, targetRank:1, penalty:28, desc:"Peşin 24 M€ verir! Şart: 10. haftada Lider olmak (Olmazsa 28 M€ ceza)." }
];

const STADIUM_SPONSORS = [
  { id:"st_enerji", suffix:"Enerji Arena", advance:14, desc:"2 sezon boyunca stadyum ismini taşır (+14 M€ peşin)." },
  { id:"st_tech", suffix:"Tech Park", advance:18, desc:"2 sezon boyunca stadyum ismini taşır (+18 M€ peşin, -4 Kongre Oyu)." }
];

const PRESS_OPTS = [
  { id:"calm", label:"🕊️ Sakin & Profesyonel", desc:"+2 Hoca Güveni, risk yok." },
  { id:"ref", label:"🔥 Hakemlere & TFF'ye Gözdağı", desc:"+5 Taraftar Morali, ama %35 ihtimalle -1.5 M€ PFDK cezası!" },
  { id:"hype", label:"📣 Derbi & Şampiyonluk Sözü", desc:"Kazanırsan +8 Moral & +4 Kongre, kaybedersen -8 Moral & -6 Kongre!" }
];

function buildIntelReport(t) {
  const c = COACHES.find(x=>x.id===t.coachId) || COACHES[0];
  const sq = t.squad || [];
  const haters = sq.filter(p => getCoachRel(c, p).score < 0);
  const injured = sq.filter(p => (p.injury||0) > 0);
  const susp = sq.filter(p => (p.suspended||0) > 0);
  const expiring = sq.filter(p => p.tier === "A" && (p.contract??2) <= 1);
  const lines = [];
  if (haters.length) lines.push(`⚠️ <b>Hoca Krizi:</b> ${c.name}, ${haters.map(x=>x.name).slice(0,2).join(", ")} ile hiç anlaşamıyor.`);
  else lines.push(`✅ <b>Soyunma Odası:</b> ${c.name} ile kadro arasında ciddi bir kriz yok.`);
  if (susp.length) lines.push(`⛔ <b>Kadro Dışı:</b> ${susp.map(x=>`${x.name} (${x.suspended} hf)`).join(", ")} rezervde cezalı.`);
  if (injured.length) lines.push(`🏥 <b>Revir Raporu:</b> ${injured.map(x=>`${x.name} (${x.injury} hf)`).join(", ")} sakat.`);
  if (expiring.length) lines.push(`⏳ <b>Sözleşme Uyarısı:</b> ${expiring.map(x=>x.name).slice(0,2).join(", ")} son yılına girdi!`);
  return lines.join("<br>");
}
