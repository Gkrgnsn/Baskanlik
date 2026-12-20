// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - ENGINE.JS (PARÇA 1 / 2)
// ============================================================================

const GameEngine = {
    db: null,
    roomCode: null,
    playerUid: null,
    playerName: null,
    selectedClubId: null,
    leagueData: null,
    roomRef: null,

    init(firebaseDb) {
        this.db = firebaseDb;
        this.playerUid = localStorage.getItem("kb_uid") || ("user_" + Math.random().toString(36).substring(2, 10));
        localStorage.setItem("kb_uid", this.playerUid);
    },

    // 22 Haftalık Çift Devreli Lig Fikstürü Üretici (12 Takım -> 11 + 11 Hafta)
    generateDoubleRoundRobinFixture(clubIds) {
        const teams = [...clubIds];
        const numTeams = teams.length;
        const halfRounds = numTeams - 1;
        const matchesPerRound = numTeams / 2;
        const fixture = {};

        const rotating = teams.slice(1);
        const fixed = teams[0];

        for (let round = 0; round < halfRounds; round++) {
            const firstLegWeek = round + 1;
            const secondLegWeek = round + 1 + halfRounds;
            fixture[firstLegWeek] = [];
            fixture[secondLegWeek] = [];

            const currentList = [fixed, ...rotating];

            for (let m = 0; m < matchesPerRound; m++) {
                const home = currentList[m];
                const away = currentList[numTeams - 1 - m];

                // İlk Devre
                fixture[firstLegWeek].push({
                    id: `w${firstLegWeek}_m${m + 1}`,
                    homeId: round % 2 === 0 ? home : away,
                    awayId: round % 2 === 0 ? away : home,
                    played: false,
                    homeScore: 0,
                    awayScore: 0
                });

                // İkinci Devre (Rövanş)
                fixture[secondLegWeek].push({
                    id: `w${secondLegWeek}_m${m + 1}`,
                    homeId: round % 2 === 0 ? away : home,
                    awayId: round % 2 === 0 ? home : away,
                    played: false,
                    homeScore: 0,
                    awayScore: 0
                });
            }

            rotating.unshift(rotating.pop());
        }
        return fixture;
    },

    // Yeni Çok Oyunculu Oda Kurma (rooms_v20)
    async createRoom(presidentName) {
        this.playerName = presidentName || "Başkan";
        this.roomCode = Math.floor(100000 + Math.random() * 900000).toString();

        const initialLeague = createInitialLeagueData();
        initialLeague.fixture = this.generateDoubleRoundRobinFixture(Object.keys(initialLeague.clubs));
        initialLeague.hostUid = this.playerUid;
        initialLeague.readyPlayers = {};

        this.roomRef = this.db.ref(`${GAME_CONFIG.roomPath}/${this.roomCode}`);
        await this.roomRef.set(initialLeague);
        this.listenToRoom();
        return this.roomCode;
    },

    // Mevcut Odaya Katılma
    async joinRoom(code, presidentName) {
        this.playerName = presidentName || "Başkan";
        this.roomCode = code.trim();
        this.roomRef = this.db.ref(`${GAME_CONFIG.roomPath}/${this.roomCode}`);

        const snap = await this.roomRef.once("value");
        if (!snap.exists()) {
            throw new Error("Bu koda sahip aktif bir oda bulunamadı!");
        }
        this.listenToRoom();
        return snap.val();
    },

    // Firebase Anlık Veri Dinleyicisi
    listenToRoom() {
        if (!this.roomRef) return;
        this.roomRef.on("value", (snapshot) => {
            const data = snapshot.val();
            if (!data) return;
            this.leagueData = data;

            // Kullanıcının seçtiği kulübü otomatik tespit et
            Object.values(data.clubs || {}).forEach(c => {
                if (c.ownerUid === this.playerUid) {
                    this.selectedClubId = c.id;
                }
            });

            if (typeof UI !== "undefined" && UI.renderAll) {
                UI.renderAll(data, this.playerUid, this.selectedClubId);
            }
        });
    },

    // Kapalı Kutu Kulüp Seçme ve Kutuyu Açma
    async claimMysteryClub(clubId) {
        if (!this.roomRef || !this.leagueData) return;
        const club = this.leagueData.clubs[clubId];
        if (!club || club.ownerUid) {
            throw new Error("Bu kulüp başka bir başkan tarafından seçilmiş!");
        }

        this.selectedClubId = clubId;
        await this.roomRef.child(`clubs/${clubId}`).update({
            ownerUid: this.playerUid,
            ownerName: this.playerName,
            isRevealed: true
        });

        const newsItem = {
            week: this.leagueData.week,
            type: "CLUB_REVEAL",
            text: `📦 KUTU AÇILDI: Başkan ${this.playerName}, ${club.name} kulübünün başına geçti! (Kasa: ${(club.budget / 1000000).toFixed(1)}M €)`
        };

        const updatedNews = [newsItem, ...(this.leagueData.news || [])].slice(0, 40);
        await this.roomRef.update({
            phase: "PLAYING",
            news: updatedNews
        });
    }
};

// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - ENGINE.JS (PARÇA 2 / 2)
// ============================================================================

// Maç Sonucunu Puan Durumuna ve Kulüp Ekonomisine İşle
GameEngine.applyMatchResult = function(league, matchObj, homeScore, awayScore) {
    matchObj.played = true;
    matchObj.homeScore = homeScore;
    matchObj.awayScore = awayScore;

    const home = league.clubs[matchObj.homeId];
    const away = league.clubs[matchObj.awayId];

    home.stats.played += 1;
    away.stats.played += 1;
    home.stats.gf += homeScore;
    home.stats.ga += awayScore;
    away.stats.gf += awayScore;
    away.stats.ga += homeScore;

    // İç Saha Bilet ve Maç Günü Geliri (Stadyum kapasitesi ve taraftar mutluluğuna bağlı)
    const attendanceRatio = Math.min(1, (home.fanHappiness / 100) * 0.85 + 0.15);
    const ticketIncome = Math.round(home.stadiumCap * attendanceRatio * 22);
    home.budget += ticketIncome;

    if (homeScore > awayScore) {
        home.stats.won += 1;
        home.stats.points += 3;
        home.budget += 350000; // Galibiyet primi
        home.fanHappiness = Math.min(100, home.fanHappiness + 3);
        home.boardConfidence = Math.min(100, home.boardConfidence + 2);

        away.stats.lost += 1;
        away.fanHappiness = Math.max(0, away.fanHappiness - 2);
    } else if (awayScore > homeScore) {
        away.stats.won += 1;
        away.stats.points += 3;
        away.budget += 350000;
        away.fanHappiness = Math.min(100, away.fanHappiness + 4);
        away.boardConfidence = Math.min(100, away.boardConfidence + 3);

        home.stats.lost += 1;
        home.fanHappiness = Math.max(0, home.fanHappiness - 3);
    } else {
        home.stats.drawn += 1;
        home.stats.points += 1;
        home.budget += 150000;

        away.stats.drawn += 1;
        away.stats.points += 1;
        away.budget += 150000;
    }
};

// Haftalık Maaş Ödemeleri, Borç Faizi ve Dinamik Olayları Çalıştır
GameEngine.processWeeklyFinancesAndEvents = function(league) {
    const weekNews = [];

    Object.values(league.clubs).forEach(club => {
        // Haftalık Futbolcu + Teknik Direktör Maaş Gideri
        const squadWages = (club.squad || []).reduce((sum, p) => sum + (p.wage || 0), 0);
        const coachWage = club.coach ? club.coach.wage : 0;
        const debtInterest = Math.round((club.debt || 0) * 0.005);
        const totalExpense = squadWages + coachWage + debtInterest;

        club.budget -= totalExpense;

        // Dinamik Olaylar, Sakatlıklar ve Bosman Kontrolleri
        const eventResult = processWeeklyClubEvents(club, league.week);
        eventResult.logs.forEach(logText => {
            weekNews.push({ week: league.week, type: "EVENT", text: `[${club.short}] ${logText}` });
        });

        // Güncel İlk 11 Gücünü Yeniden Hesapla
        const lineupInfo = getBestLineup(club.squad, club.formation);
        club.teamStrength = lineupInfo.avgStrength;
    });

    league.news = [...weekNews, ...(league.news || [])].slice(0, 50);
};

// Kalan AI Maçlarını Simüle Et ve Bir Sonraki Haftaya Geç
GameEngine.completeWeekAndAdvance = async function(liveMatchResult = null) {
    if (!this.roomRef || !this.leagueData) return;

    const league = JSON.parse(JSON.stringify(this.leagueData));
    const currentWeek = league.week;
    const weekMatches = league.fixture[currentWeek] || [];

    // Canlı izlenen maçın sonucunu işle
    if (liveMatchResult) {
        const targetMatch = weekMatches.find(
            m => m.homeId === liveMatchResult.homeId && m.awayId === liveMatchResult.awayId
        );
        if (targetMatch && !targetMatch.played) {
            this.applyMatchResult(league, targetMatch, liveMatchResult.homeScore, liveMatchResult.awayScore);
        }
    }

    // O haftanın oynanmamış diğer tüm maçlarını AI ile simüle et
    weekMatches.forEach(m => {
        if (!m.played) {
            const sim = simulateQuickAIMatch(league.clubs[m.homeId], league.clubs[m.awayId]);
            this.applyMatchResult(league, m, sim.homeScore, sim.awayScore);
        }
    });

    // Haftalık finans ve olayları uygula
    this.processWeeklyFinancesAndEvents(league);

    // Sezon sonu kontrolü (22. Hafta bittiyse)
    if (currentWeek >= GAME_CONFIG.totalWeeks) {
        league.phase = "SEASON_END";
        league.news.unshift({
            week: currentWeek,
            type: "CHAMPION",
            text: "🏆 22 HAFTALIK MARATON SONA ERDİ! Şampiyon belli oldu!"
        });
    } else {
        league.week = currentWeek + 1;
        // Her 4 haftada bir transfer pazarını tazele
        if (league.week % 4 === 0) {
            league.transferMarket = generateTransferMarket();
        }
    }

    await this.roomRef.set(league);
};

// Teknik Direktör Değişikliği ve Diziliş Güncelleme
GameEngine.hireNewCoach = async function(coachId) {
    if (!this.roomRef || !this.selectedClubId) return;
    const league = JSON.parse(JSON.stringify(this.leagueData));
    const club = league.clubs[this.selectedClubId];
    const newCoach = (league.freeCoaches || []).find(c => c.id === coachId);

    if (!newCoach) throw new Error("Teknik direktör bulunamadı.");
    const compensation = club.coach ? club.coach.wage * 6 : 0;

    if (club.budget < compensation + newCoach.wage * 2) {
        throw new Error("Tazminat ve imza bedeli için bütçeniz yetersiz!");
    }

    club.budget -= compensation;
    const oldCoach = club.coach;
    club.coach = newCoach;
    club.formation = newCoach.formation;

    // Eski hocayı serbest havuzuna geri gönder
    league.freeCoaches = league.freeCoaches.filter(c => c.id !== coachId);
    if (oldCoach) league.freeCoaches.push(oldCoach);

    const lineup = getBestLineup(club.squad, club.formation);
    club.teamStrength = lineup.avgStrength;

    league.news.unshift({
        week: league.week,
        type: "COACH",
        text: `👔 ${club.name}, yeni teknik direktörü ${newCoach.name} (${newCoach.formation}) ile sözleşme imzaladı!`
    });

    await this.roomRef.set(league);
};

// Kulüp Dizilişini Manuel Değiştirme
GameEngine.changeFormation = async function(newFormation) {
    if (!this.roomRef || !this.selectedClubId) return;
    const club = this.leagueData.clubs[this.selectedClubId];
    const lineup = getBestLineup(club.squad, newFormation);

    await this.roomRef.child(`clubs/${this.selectedClubId}`).update({
        formation: newFormation,
        teamStrength: lineup.avgStrength
    });
};

// Oyuncuyu Satış Listesine Koyma veya Kulüp Efsanesi Kriziyle Satma
GameEngine.sellPlayer = async function(playerId) {
    if (!this.roomRef || !this.selectedClubId) return null;
    const league = JSON.parse(JSON.stringify(this.leagueData));
    const club = league.clubs[this.selectedClubId];
    const player = club.squad.find(p => p.id === playerId);

    if (!player) return null;
    if (club.squad.length <= GAME_CONFIG.minSquadSize) {
        throw new Error(`Kadronuzda en az ${GAME_CONFIG.minSquadSize} oyuncu bulunmalıdır!`);
    }

    const salePrice = Math.round(player.marketValue * 0.85);
    club.budget += salePrice;
    club.squad = club.squad.filter(p => p.id !== playerId);

    // Kulüp efsanesi ise kriz tetikle
    const crisis = checkLegendDepartureCrisis(club, player);

    const lineup = getBestLineup(club.squad, club.formation);
    club.teamStrength = lineup.avgStrength;

    league.news.unshift({
        week: league.week,
        type: "TRANSFER",
        text: `💸 ${club.name}, ${player.name} oyuncusunu ${salePrice.toLocaleString()} € bedelle sattı.`
    });

    await this.roomRef.set(league);
    return crisis;
};
