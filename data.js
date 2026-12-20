// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - DATA.JS (PARÇA 1 / 3)
// ============================================================================

const GAME_CONFIG = {
    version: "2.0",
    roomPath: "rooms_v20",
    totalWeeks: 22,
    startingBudgetRange:,
    maxSquadSize: 28,
    minSquadSize: 18
};


// 18 Benzersiz Teknik Direktör Havuzu
const COACH_POOL = [
    { id: "c1", name: "Kaan 'Profesör' Arslan", style: "Gegenpress", formation: "4-2-3-1", rating: 88, wage: 45000, youthFocus: 85, ego: 70, trait: "Taktik Deha" },
    { id: "c2", name: "Volkan Demir", style: "Katı Savunma", formation: "5-3-2", rating: 82, wage: 32000, youthFocus: 50, ego: 80, trait: "Otobüs Çeker" },
    { id: "c3", name: "Marco Rossi", style: "Tiki-Taka", formation: "4-3-3", rating: 90, wage: 55000, youthFocus: 90, ego: 65, trait: "Pas Makinesi" },
    { id: "c4", name: "Sami Yılmaz", style: "Kontra Atak", formation: "4-4-2", rating: 78, wage: 24000, youthFocus: 60, ego: 40, trait: "Büyük Maç Avcısı" },
    { id: "c5", name: "Hans Müller", style: "Dikey Oyun", formation: "3-4-3", rating: 85, wage: 40000, youthFocus: 75, ego: 75, trait: "Kondisyon Canavarı" },
    { id: "c6", name: "Zafer Kartal", style: "Hücum Futbolu", formation: "4-2-3-1", rating: 80, wage: 28000, youthFocus: 65, ego: 85, trait: "Taraftar Sevgilisi" },
    { id: "c7", name: "Carlos Mendez", style: "Topa Sahip Olma", formation: "4-3-3", rating: 84, wage: 38000, youthFocus: 80, ego: 60, trait: "Altyapı Mimarı" },
    { id: "c8", name: "Metin Şahin", style: "Dengeli", formation: "4-2-3-1", rating: 75, wage: 18000, youthFocus: 70, ego: 35, trait: "Kriz Çözücü" },
    { id: "c9", name: "Viktor Petrov", style: "Sert Pres", formation: "4-1-4-1", rating: 83, wage: 35000, youthFocus: 55, ego: 90, trait: "Disiplin Abidesi" },
    { id: "c10", name: "Emre Karahan", style: "Kanat Oyunu", formation: "4-4-2", rating: 77, wage: 22000, youthFocus: 75, ego: 50, trait: "Orta-Kafa Uzmanı" },
    { id: "c11", name: "Jean-Luc Moreau", style: "Akıcı Hücum", formation: "3-5-2", rating: 86, wage: 42000, youthFocus: 88, ego: 65, trait: "Genç Yıldız Parlatıcı" },
    { id: "c12", name: "Hasan Özkan", style: "Pragmatik", formation: "4-5-1", rating: 74, wage: 16000, youthFocus: 45, ego: 45, trait: "Puan Toplayıcı" },
    { id: "c13", name: "Sven Lindqvist", style: "Total Futbol", formation: "4-3-3", rating: 87, wage: 44000, youthFocus: 82, ego: 55, trait: "Sistem Adamı" },
    { id: "c14", name: "Burak Yılmazer", style: "Direkt Oyun", formation: "4-2-2-2", rating: 79, wage: 26000, youthFocus: 68, ego: 72, trait: "Motivasyon Ustası" },
    { id: "c15", name: "Antonio Conti", style: "Üçlü Savunma", formation: "3-5-2", rating: 89, wage: 52000, youthFocus: 50, ego: 95, trait: "Şampiyonluk Avcısı" },
    { id: "c16", name: "Kemal Doğan", style: "Klasik 10", formation: "4-2-3-1", rating: 76, wage: 20000, youthFocus: 78, ego: 60, trait: "Yıldız Yönetimi" },
    { id: "c17", name: "Diego Silva", style: "Joga Bonito", formation: "4-2-4", rating: 81, wage: 31000, youthFocus: 84, ego: 70, trait: "Şovmen" },
    { id: "c18", name: "Turgut Kaya", style: "Çanakkale Geçilmez", formation: "5-4-1", rating: 73, wage: 15000, youthFocus: 40, ego: 50, trait: "Kümede Tutma Uzmanı" }
];

// 12 Kapalı Kutu Kurgusal Kulüp Şablonu (Bütçe, Güç, İtibar ve Mali Durum Gizli Başlar)
const MYSTERY_CLUBS = [
    { id: "club_1", name: "Anadolu Kartalları FK", short: "ANK", color1: "#e11d48", color2: "#ffffff", tier: 1, hiddenBudget: 42000000, hiddenDebt: 5000000, rep: 85, fanBase: 90, stadiumCap: 45000 },
    { id: "club_2", name: "Boğaziçi Atletik", short: "BOG", color1: "#1d4ed8", color2: "#facc15", tier: 1, hiddenBudget: 48000000, hiddenDebt: 12000000, rep: 88, fanBase: 92, stadiumCap: 50000 },
    { id: "club_3", name: "Kuzey Yıldızı SK", short: "KUZ", color1: "#0f172a", color2: "#38bdf8", tier: 1, hiddenBudget: 38000000, hiddenDebt: 2000000, rep: 82, fanBase: 80, stadiumCap: 38000 },
    { id: "club_4", name: "Ege Fırtınası", short: "EGE", color1: "#059669", color2: "#ffffff", tier: 2, hiddenBudget: 28000000, hiddenDebt: 4000000, rep: 76, fanBase: 78, stadiumCap: 30000 },
    { id: "club_5", name: "Başkent Gücü", short: "BSK", color1: "#7c3aed", color2: "#f3f4f6", tier: 2, hiddenBudget: 31000000, hiddenDebt: 8000000, rep: 78, fanBase: 75, stadiumCap: 32000 },
    { id: "club_6", name: "Akdeniz Aslanları", short: "AKD", color1: "#ea580c", color2: "#1e293b", tier: 2, hiddenBudget: 26000000, hiddenDebt: 1500000, rep: 74, fanBase: 72, stadiumCap: 28000 },
    { id: "club_7", name: "Trakya Demirspor", short: "TRK", color1: "#b91c1c", color2: "#111827", tier: 2, hiddenBudget: 25000000, hiddenDebt: 3000000, rep: 73, fanBase: 70, stadiumCap: 25000 },
    { id: "club_8", name: "Karadeniz Dalga SK", short: "KRD", color1: "#0284c7", color2: "#991b1b", tier: 2, hiddenBudget: 29000000, hiddenDebt: 6000000, rep: 77, fanBase: 85, stadiumCap: 35000 },
    { id: "club_9", name: "Marmara Olimpik", short: "MRM", color1: "#15803d", color2: "#fde047", tier: 3, hiddenBudget: 18000000, hiddenDebt: 500000, rep: 68, fanBase: 60, stadiumCap: 18000 },
    { id: "club_10", name: "Toros Gençlik", short: "TOR", color1: "#ca8a04", color2: "#000000", tier: 3, hiddenBudget: 16000000, hiddenDebt: 0, rep: 65, fanBase: 55, stadiumCap: 15000 },
    { id: "club_11", name: "Çukurova Birlik", short: "CUK", color1: "#be123c", color2: "#fbbf24", tier: 3, hiddenBudget: 19000000, hiddenDebt: 2500000, rep: 69, fanBase: 65, stadiumCap: 20000 },
    { id: "club_12", name: "Mezopotamya United", short: "MEZ", color1: "#4338ca", color2: "#34d399", tier: 3, hiddenBudget: 17500000, hiddenDebt: 1000000, rep: 67, fanBase: 62, stadiumCap: 17000 }
];
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - DATA.JS (PARÇA 2 / 3)
// ============================================================================

const FIRST_NAMES = [
    "Arda", "Kerem", "Barış", "Ferdi", "İrfan", "Cengiz", "Hakan", "Orkun", "Mert", "Uğurcan",
    "Altay", "Merih", "Çağlar", "Abdülkerim", "Kaan", "Salih", "İsmail", "Yunus", "Semih", "Kenan",
    "Can", "Emirhan", "Eren", "Ozan", "Dorukhan", "Taylan", "Berkan", "Yusuf", "Enes", "Halil",
    "Luka", "Mateo", "Marco", "lucas", "Carlos", "Diego", "Julian", "Victor", "Dries", "Mauro",
    "Edin", "Dusan", "Fred", "Sebastian", "Rafa", "Gedson", "Rachid", "Sofyan", "Hakim", "Wilfried"
];

const LAST_NAMES = [
    "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir",
    "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek",
    "Polat", "Korkmaz", "Çakır", "Erdoğan", "Güneş", "Aksoy", "Sarı", "Güler", "Aktürkoğlu", "Kahveci",
    "Modric", "Kovacic", "Rossi", "Silva", "Mendez", "Santos", "Alvarez", "Osimhen", "Mertens", "Icardi",
    "Dzeko", "Tadic", "Szymanski", "Fernandes", "Ghezzal", "Amrabat", "Ziyech", "Zaha", "Torreira", "Muslera"
];

// 24 Kişilik Dengeli Kadro Mevki Dağılımı
const SQUAD_TEMPLATE = [
    "GK", "GK", "GK",
    "DR", "DR", "DL", "DL", "DC", "DC", "DC", "DC",
    "DMC", "DMC", "MC", "MC", "MC", "AMC", "AMC",
    "AMR", "AMR", "AML", "AML", "ST", "ST"
];

// FM Detaylı Tekil Oyuncu Üretici
function generatePlayer(id, pos, tier, clubId, forceWonderkid = false) {
    const fName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const fullName = `${fName.charAt(0).toUpperCase() + fName.slice(1)} ${lName}`;

    // Yaş ve Potansiyel Hesaplama
    let age = forceWonderkid ? (17 + Math.floor(Math.random() * 4)) : (18 + Math.floor(Math.random() * 17));
    let baseOvr = tier === 1 ? 74 : (tier === 2 ? 68 : 62);
    if (forceWonderkid) baseOvr -= 4;

    let ovr = Math.min(92, Math.max(55, baseOvr + Math.floor(Math.random() * 11) - 3));
    let pot = age <= 23 ? Math.min(96, ovr + 5 + Math.floor(Math.random() * 12)) : ovr + Math.floor(Math.random() * 3);

    // Gizli Karakter & Kronik Sakatlık Riski
    const injuryProne = Math.floor(Math.random() * 100); // > 80 ise kronik sakatlık riski yüksek
    const loyalty = 20 + Math.floor(Math.random() * 80);
    const ambition = 30 + Math.floor(Math.random() * 70);
    const professionalism = 25 + Math.floor(Math.random() * 75);
    const controversy = Math.floor(Math.random() * 100);

    // Kulüp Efsanesi Kontrolü (28+ yaş, yüksek sadakat ve iyi güç)
    const isLegend = (age >= 28 && loyalty >= 75 && ovr >= baseOvr + 2);

    // Piyasa Değeri ve Haftalık Maaş
    const ageFactor = age < 24 ? 1.35 : (age > 30 ? 0.65 : 1.0);
    const marketValue = Math.round((Math.pow(ovr - 45, 3) * 140 * ageFactor) / 10000) * 10000;
    const wage = Math.round((marketValue * 0.0045) / 500) * 500;

    return {
        id: id,
        clubId: clubId,
        name: fullName,
        age: age,
        pos: pos,
        ovr: ovr,
        pot: pot,
        morale: 75 + Math.floor(Math.random() * 15),
        fitness: 90 + Math.floor(Math.random() * 10),
        marketValue: Math.max(150000, marketValue),
        wage: Math.max(2500, wage),
        contractWeeks: 22 + Math.floor(Math.random() * 66), // 1 ila 3 sezon arası
        injuryWeeks: 0,
        injuryProne: injuryProne,
        isChronic: injuryProne >= 82,
        isLegend: isLegend,
        isWonderkid: (age <= 20 && pot >= 84),
        traits: { loyalty, ambition, professionalism, controversy },
        stats: { goals: 0, assists: 0, apps: 0, yellowCards: 0, redCards: 0, avgRating: 6.8 }
    };
}

// Kulüp İçin 24 Kişilik Tam Kadro Üretici
function generateClubSquad(club) {
    const squad = [];
    const wonderkidIndex = Math.floor(Math.random() * SQUAD_TEMPLATE.length);

    SQUAD_TEMPLATE.forEach((pos, idx) => {
        const isWk = (idx === wonderkidIndex);
        const player = generatePlayer(`${club.id}_p${idx + 1}`, pos, club.tier, club.id, isWk);
        squad.push(player);
    });

    return squad;
}

// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - DATA.JS (PARÇA 3 / 3)
// ============================================================================

const FORMATIONS = {
    "4-2-3-1": ["GK", "DR", "DC", "DC", "DL", "DMC", "MC", "AMR", "AMC", "AML", "ST"],
    "4-3-3":   ["GK", "DR", "DC", "DC", "DL", "DMC", "MC", "MC", "AMR", "AML", "ST"],
    "4-4-2":   ["GK", "DR", "DC", "DC", "DL", "AMR", "MC", "MC", "AML", "ST", "ST"],
    "3-5-2":   ["GK", "DC", "DC", "DC", "DMC", "MC", "MC", "AMR", "AML", "ST", "ST"],
    "5-3-2":   ["GK", "DR", "DC", "DC", "DC", "DL", "MC", "MC", "MC", "ST", "ST"],
    "3-4-3":   ["GK", "DC", "DC", "DC", "AMR", "MC", "MC", "AML", "AMR", "AML", "ST"],
    "4-1-4-1": ["GK", "DR", "DC", "DC", "DL", "DMC", "AMR", "MC", "MC", "AML", "ST"],
    "4-5-1":   ["GK", "DR", "DC", "DC", "DL", "DMC", "MC", "MC", "AMR", "AML", "ST"],
    "4-2-2-2": ["GK", "DR", "DC", "DC", "DL", "DMC", "MC", "AMC", "AMC", "ST", "ST"],
    "4-2-4":   ["GK", "DR", "DC", "DC", "DL", "MC", "MC", "AMR", "AML", "ST", "ST"],
    "5-4-1":   ["GK", "DR", "DC", "DC", "DC", "DL", "AMR", "MC", "MC", "AML", "ST"]
};

// Yakın Mevki Uyumluluk Haritası (Tam mevki yoksa ceza puanı düşülerek yerleştirir)
const POS_FALLBACKS = {
    "GK":  ["GK"],
    "DR":  ["DR", "DC", "DMC", "AMR"],
    "DL":  ["DL", "DC", "DMC", "AML"],
    "DC":  ["DC", "DMC", "DR", "DL"],
    "DMC": ["DMC", "MC", "DC"],
    "MC":  ["MC", "DMC", "AMC"],
    "AMC": ["AMC", "MC", "AMR", "AML", "ST"],
    "AMR": ["AMR", "AML", "AMC", "ST", "DR"],
    "AML": ["AML", "AMR", "AMC", "ST", "DL"],
    "ST":  ["ST", "AMC", "AMR", "AML"]
};

// Mevkii Garantili En İyi 11 Seçici Motor
function getBestLineup(squad, formationName = "4-2-3-1") {
    const slots = FORMATIONS[formationName] || FORMATIONS["4-2-3-1"];
    const available = squad.filter(p => p.injuryWeeks === 0 && p.fitness >= 55);
    const pool = available.length >= 11 ? [...available] : [...squad];

    const startingXI = [];
    const usedIds = new Set();

    slots.forEach((slotPos, index) => {
        const fallbacks = POS_FALLBACKS[slotPos] || [slotPos];
        let bestCandidate = null;
        let bestScore = -999;

        pool.forEach(player => {
            if (usedIds.has(player.id)) return;
            const fbIndex = fallbacks.indexOf(player.pos);
            const posPenalty = fbIndex === 0 ? 0 : (fbIndex > 0 ? fbIndex * 7 : 25);
            const score = player.ovr - posPenalty + (player.morale - 70) * 0.1;

            if (score > bestScore) {
                bestScore = score;
                bestCandidate = player;
            }
        });

        if (bestCandidate) {
            usedIds.add(bestCandidate.id);
            startingXI.push({
                slotIndex: index,
                assignedPos: slotPos,
                player: bestCandidate,
                isOutOfPosition: bestCandidate.pos !== slotPos
            });
        }
    });

    const bench = squad.filter(p => !usedIds.has(p.id)).slice(0, 7);
    const avgStrength = startingXI.length > 0
        ? Math.round(startingXI.reduce((acc, s) => acc + (s.isOutOfPosition ? s.player.ovr - 5 : s.player.ovr), 0) / startingXI.length)
        : 60;

    return { startingXI, bench, avgStrength, formation: formationName };
}

// Transfer Pazarı ve Serbest Oyuncu Havuzu Üretici
function generateTransferMarket() {
    const market = [];
    const positions = ["GK", "DR", "DL", "DC", "DMC", "MC", "AMC", "AMR", "AML", "ST"];

    for (let i = 1; i <= 30; i++) {
        const pos = positions[i % positions.length];
        const tier = i <= 8 ? 1 : (i <= 20 ? 2 : 3);
        const isFreeAgent = i % 5 === 0;
        const p = generatePlayer(`mkt_${Date.now()}_${i}`, pos, tier, isFreeAgent ? "FREE" : "EXT_CLUB", i % 7 === 0);
        if (isFreeAgent) p.marketValue = 0;
        p.status = isFreeAgent ? "Serbest" : "Transfer Listesi";
        market.push(p);
    }
    return market;
}

// Yeni Oda İçin Tüm Lig Verisini Hazırlayan Ana Fonksiyon
function createInitialLeagueData() {
    const clubs = {};
    const shuffledCoaches = [...COACH_POOL].sort(() => Math.random() - 0.5);

    MYSTERY_CLUBS.forEach((template, idx) => {
        const coach = shuffledCoaches[idx];
        const squad = generateClubSquad(template);
        const lineupInfo = getBestLineup(squad, coach.formation);

        clubs[template.id] = {
            ...template,
            ownerUid: null,
            ownerName: "Yapay Zeka",
            isRevealed: false,
            budget: template.hiddenBudget,
            debt: template.hiddenDebt,
            coach: coach,
            squad: squad,
            formation: coach.formation,
            teamStrength: lineupInfo.avgStrength,
            boardConfidence: 75,
            fanHappiness: 75,
            facilities: { stadium: 2, training: 2, youth: 2 },
            stats: { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 }
        };
    });

    return {
        week: 1,
        phase: "CLUB_SELECT",
        clubs: clubs,
        transferMarket: generateTransferMarket(),
        freeCoaches: shuffledCoaches.slice(12),
        news: [
            { week: 1, type: "SYSTEM", text: "Yeni sezon başlıyor! Başkanlar kapalı kutu kulüplerini seçiyor." }
        ]
    };
}
