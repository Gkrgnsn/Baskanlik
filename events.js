// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - EVENTS.JS (PARÇA 1 / 2)
// ============================================================================

// Haftalık Dinamik Olaylar, Sakatlıklar, Bosman ve Kulüp Efsanesi Krizleri
function processWeeklyClubEvents(club, currentWeek) {
    const logs = [];
    const alerts = [];

    club.squad.forEach(player => {
        // 1. Sakatlık İyileşmesi & Kondisyon Toparlanması
        if (player.injuryWeeks > 0) {
            player.injuryWeeks -= 1;
            if (player.injuryWeeks === 0) {
                player.fitness = 75;
                logs.push(`🏥 ${player.name} sakatlığını tamamen atlattı ve takımla çalışmalara başladı.`);
            }
        } else {
            player.fitness = Math.min(100, player.fitness + 8);
        }

        // 2. Kronik Sakatlık Riski (Antrenman Nüksetmesi)
        if (player.injuryWeeks === 0 && player.isChronic && Math.random() < 0.08) {
            const weeksOut = 2 + Math.floor(Math.random() * 4);
            player.injuryWeeks = weeksOut;
            player.fitness = 45;
            logs.push(`⚠️ KRONİK SAKATLIK: ${player.name} antrenmanda eski sakatlığını nüksettirdi (${weeksOut} hafta yok).`);
            alerts.push({ type: "INJURY", title: "Kronik Sakatlık Krizi!", text: `${player.name} ${weeksOut} hafta sahalardan uzak kalacak.` });
        }

        // 3. Sözleşme Süresi Azalması & Bosman Kuralı Uyarısı
        if (player.contractWeeks > 0) {
            player.contractWeeks -= 1;
            if (player.contractWeeks === 6) {
                player.isBosmanEligible = true;
                logs.push(`📜 BOSMAN UYARISI: ${player.name} sözleşmesinde son 6 haftaya girdi! Başka kulüplerle bedelsiz anlaşabilir.`);
                alerts.push({ type: "BOSMAN", title: "Bosman Tehlikesi!", text: `${player.name} ile sözleşme yenilemezseniz bedelsiz ayrılabilir.` });
            } else if (player.contractWeeks === 0) {
                player.status = "Serbest";
                logs.push(`🚪 SÖZLEŞME BİTTİ: ${player.name} sözleşmesi sona erdiği için kulüpten ayrıldı!`);
            }
        }

        // 4. Soyunma Odası & Hırs Krizleri (Düşük Moral / Yüksek Tartışma Eğilimi)
        if (player.morale < 45 && player.traits.controversy > 70 && Math.random() < 0.15) {
            club.fanHappiness = Math.max(0, club.fanHappiness - 4);
            logs.push(`🔥 SOYUNMA ODASI KRİZİ: Mutsuz olan ${player.name}, teknik direktör ${club.coach.name} ile tartıştı!`);
        }
    });

    // Sözleşmesi bitenleri kadrodan çıkar
    club.squad = club.squad.filter(p => p.contractWeeks > 0);

    // 5. Rastgele Haftalık Başkanlık Olayı (Sponsor, Taraftar, Altyapı veya Mali Ceza)
    const randomEvent = triggerRandomBoardEvent(club, currentWeek);
    if (randomEvent) {
        logs.push(randomEvent.log);
        alerts.push(randomEvent.alert);
    }

    return { logs, alerts };
}

// Kulüp Efsanesi Satış / Ayrılık Kriz Kontrolü
function checkLegendDepartureCrisis(club, player) {
    if (!player.isLegend) return null;

    const fanDrop = 18;
    const boardDrop = 12;
    club.fanHappiness = Math.max(0, club.fanHappiness - fanDrop);
    club.boardConfidence = Math.max(0, club.boardConfidence - boardDrop);

    return {
        title: "💔 KULÜP EFSANESİ AYRILIYOR!",
        message: `Taraftarın sevgilisi ${player.name} takımdan gönderildi! Tribünler tesislerin önünde protesto başlattı (Taraftar Mutluluğu -${fanDrop}, Yönetim Güveni -${boardDrop}).`
    };
}

// Rastgele Yönetim & Basın Olayları Havuzu
function triggerRandomBoardEvent(club, week) {
    if (Math.random() > 0.35) return null;

    const pool = [
        {
            log: `💰 YEREL SPONSOR DESTEĞİ: Şehrin önde gelen iş insanları kulübe 750.000 € prim bağışladı.`,
            alert: { type: "FINANCE", title: "Yeni Sponsor Desteği", text: "Kasanıza 750.000 € ek gelir girişi sağlandı." },
            apply: (c) => { c.budget += 750000; }
        },
        {
            log: `🏟️ TRİBÜN COŞKUSU: Taraftar dernekleri koreografi hazırladı, kombine satışları arttı (+450.000 €).`,
            alert: { type: "FANS", title: "Tribün Desteği", text: "Taraftar mutluluğu arttı ve 450.000 € gelir elde edildi." },
            apply: (c) => { c.budget += 450000; c.fanHappiness = Math.min(100, c.fanHappiness + 5); }
        },
        {
            log: `⚖️ FEDERASYON CEZASI: Kötü tezahürat nedeniyle kulübe 300.000 € para cezası kesildi.`,
            alert: { type: "PENALTY", title: "Disiplin Kurulu Cezası", text: "Kulüp kasasından 300.000 € ceza kesildi." },
            apply: (c) => { c.budget = Math.max(0, c.budget - 300000); }
        },
        {
            log: `🌟 ALTYAPI PARLAMASI: Genç takımdan A takıma göz kırpan bir yetenek antrenmanda göz doldurdu!`,
            alert: { type: "YOUTH", title: "Altyapı Raporu", text: "Yönetim altyapı çalışmalarından memnun (+4 Güven)." },
            apply: (c) => { c.boardConfidence = Math.min(100, c.boardConfidence + 4); }
        }
    ];

    const picked = pool[Math.floor(Math.random() * pool.length)];
    picked.apply(club);
    return picked;
}

// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - EVENTS.JS (PARÇA 2 / 2)
// ============================================================================

// Menajer Pazarlık Oturumu Başlatıcı (Transfer, Serbest veya Sözleşme Yenileme)
function createNegotiationSession(player, club, mode = "TRANSFER") {
    const isBosman = (player.isBosmanEligible && mode === "BOSMAN");
    const transferFee = (mode === "TRANSFER" && player.status !== "Serbest" && !isBosman) ? player.marketValue : 0;

    // Menajer Talebi: Hırs ve tartışma eğilimi yüksekse maaş beklentisi artar
    const greedMultiplier = 1 + ((player.traits.ambition + player.traits.controversy) / 500);
    const demandedWage = Math.round((player.wage * greedMultiplier) / 500) * 500;
    const demandedBonus = Math.round((demandedWage * (isBosman ? 8 : 4)) / 1000) * 1000;

    return {
        player: player,
        clubId: club.id,
        mode: mode, // "TRANSFER", "BOSMAN", "RENEW"
        transferFee: transferFee,
        demandedWage: demandedWage,
        demandedBonus: demandedBonus,
        patience: 3, // 3 tur pazarlık hakkı
        status: "ACTIVE",
        agentComment: getInitialAgentComment(player, mode)
    };
}

function getInitialAgentComment(player, mode) {
    if (mode === "RENEW") {
        return player.isLegend
            ? `"${player.name} bu kulübün evladı. Değerini bilen bir teklifle masaya oturalım."`
            : `"Oyuncumun performansı ortada Başkan. Yeni sözleşmede şartların iyileşmesini bekliyoruz."`;
    }
    if (mode === "BOSMAN") {
        return `"Sözleşmemiz bitmek üzere, bonservis bedeli yok. Bu avantajı imza parasına yansıtmanızı bekliyoruz."`;
    }
    return `"${player.name} projenize sıcak bakıyor ancak masada başka teklifler de var. Şartlarımızı sunuyoruz."`;
}

// Menajer Teklif Değerlendirme Motoru
function evaluateAgentOffer(session, offeredWage, offeredBonus, offeredWeeks, club) {
    const totalCostNow = session.transferFee + offeredBonus;

    if (club.budget < totalCostNow) {
        return {
            accepted: false,
            broken: false,
            message: "❌ Kulüp kasasında bu bonservis ve imza parasını karşılayacak yeterli bütçe yok!"
        };
    }

    // Oyuncunun kulübe ve teklife bakış puanı (Sadakat ve kulüp itibarı etkili)
    const wageRatio = offeredWage / session.demandedWage;
    const bonusRatio = session.demandedBonus > 0 ? (offeredBonus / session.demandedBonus) : 1.0;
    const loyaltyBoost = session.mode === "RENEW" ? (session.player.traits.loyalty / 800) : 0;
    const repBoost = (club.rep - 70) / 400;

    const satisfactionScore = (wageRatio * 0.65) + (bonusRatio * 0.35) + loyaltyBoost + repBoost;

    if (satisfactionScore >= 0.96) {
        session.status = "ACCEPTED";
        return {
            accepted: true,
            broken: false,
            message: `🤝 ANLAŞMA TAMAM! Menajer ve ${session.player.name} teklifinizi kabul etti!`
        };
    }

    session.patience -= 1;

    if (session.patience <= 0 || satisfactionScore < 0.65) {
        session.status = "BROKEN";
        return {
            accepted: false,
            broken: true,
            message: `💢 MASA DAĞILDI! Menajer teklifi hakaret saydı ve görüşmeyi sonlandırdı.`
        };
    }

    // Karşı teklif üret (Talebi bir miktar esnetir)
    session.demandedWage = Math.round(((session.demandedWage + offeredWage) / 2) / 500) * 500;
    session.demandedBonus = Math.round(((session.demandedBonus + offeredBonus) / 2) / 1000) * 1000;

    return {
        accepted: false,
        broken: false,
        message: `🤔 Menajer düşünüyor (Kalan Sabır: ${session.patience}): "Rakamlar biraz düşük kaldı. Haftalık ${session.demandedWage.toLocaleString()} € ve ${session.demandedBonus.toLocaleString()} € imza parasına el sıkışalım."`
    };
}

// Anlaşma Sonrası Transfer / Bosman / Yenileme İşlemini Uygula
function finalizeNegotiationDeal(leagueData, session, offeredWage, offeredWeeks, offeredBonus) {
    const club = leagueData.clubs[session.clubId];
    const p = session.player;

    club.budget -= (session.transferFee + offeredBonus);
    p.wage = offeredWage;
    p.contractWeeks = offeredWeeks;
    p.isBosmanEligible = false;
    p.morale = Math.min(100, p.morale + 12);

    if (session.mode === "RENEW") {
        const idx = club.squad.findIndex(item => item.id === p.id);
        if (idx !== -1) club.squad[idx] = p;
        leagueData.news.unshift({
            week: leagueData.week,
            type: "CONTRACT",
            text: `✍️ ${club.name}, ${p.name} ile ${offeredWeeks} haftalık yeni sözleşme imzaladı.`
        });
    } else {
        // Transfer pazarından veya eski kulübünden düş
        leagueData.transferMarket = leagueData.transferMarket.filter(item => item.id !== p.id);
        Object.values(leagueData.clubs).forEach(otherClub => {
            if (otherClub.id !== club.id) {
                const hadPlayer = otherClub.squad.some(item => item.id === p.id);
                if (hadPlayer) {
                    otherClub.squad = otherClub.squad.filter(item => item.id !== p.id);
                    otherClub.budget += session.transferFee;
                }
            }
        });

        p.clubId = club.id;
        p.status = "Kadroda";
        club.squad.push(p);

        const tag = session.mode === "BOSMAN" ? "Bosman kuralıyla bedelsiz" : `${session.transferFee.toLocaleString()} € bonservisle`;
        leagueData.news.unshift({
            week: leagueData.week,
            type: "TRANSFER",
            text: `🚨 TRANSFER: ${club.name}, ${p.name} (${p.pos} - ${p.ovr} GEN) oyuncusunu ${tag} kadrosuna kattı!`
        });
    }

    const updatedLineup = getBestLineup(club.squad, club.formation);
    club.teamStrength = updatedLineup.avgStrength;
}
