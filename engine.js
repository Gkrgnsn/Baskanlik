// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - ENGINE.JS (PARÇA 1 / 3)
// ============================================================================

const DB_BASE_URL = "https://baskanlikoyunu-4184a-default-rtdb.firebaseio.com/";

const GameEngine = {
    roomCode: null,
    playerUid: null,
    playerName: null,
    selectedClubId: null,
    leagueData: null,
    pollTimer: null,

    init() {
        const saved = JSON.parse(localStorage.getItem("kb_session_v20") || "null");
        if (saved && saved.roomCode && saved.playerUid) {
            this.roomCode = saved.roomCode;
            this.playerUid = saved.playerUid;
            this.playerName = saved.playerName;
            this.startSync();
        }
    },

    getRoomUrl() {
        return `${DB_BASE_URL}/${GAME_CONFIG.roomPath}/${this.roomCode}.json`;
    },

    async fetchRoom() {
        const res = await fetch(this.getRoomUrl());
        if (!res.ok) throw new Error("Firebase bağlantı hatası!");
        return await res.json();
    },

    async saveRoom(data) {
        const res = await fetch(this.getRoomUrl(), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("Veri kaydedilemedi!");
        this.leagueData = data;
    },

    generateDoubleRoundRobinFixture(clubIds) {
        const teams = [...clubIds];
        const numTeams = teams.length;
        const halfRounds = numTeams - 1;
        const matchesPerRound = numTeams / 2;
        const fixture = {};
        const rotating = teams.slice(1);
        const fixed = teams[0];

        for (let round = 0; round < halfRounds; round++) {
            const w1 = round + 1;
            const w2 = round + 1 + halfRounds;
            fixture[w1] = [];
            fixture[w2] = [];
            const list = [fixed, ...rotating];

            for (let m = 0; m < matchesPerRound; m++) {
                const home = list[m];
                const away = list[numTeams - 1 - m];
                fixture[w1].push({ id: `w${w1}_m${m + 1}`, homeId: round % 2 === 0 ? home : away, awayId: round % 2 === 0 ? away : home, played: false, homeScore: 0, awayScore: 0 });
                fixture[w2].push({ id: `w${w2}_m${m + 1}`, homeId: round % 2 === 0 ? away : home, awayId: round % 2 === 0 ? home : away, played: false, homeScore: 0, awayScore: 0 });
            }
            rotating.unshift(rotating.pop());
        }
        return fixture;
    }
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - ENGINE.JS (PARÇA 2 / 3)
// ============================================================================

GameEngine.loginOrRegister = async function(roomCodeInput, usernameInput, passwordInput) {
    const code = roomCodeInput.trim().toUpperCase();
    const uname = usernameInput.trim();
    const pass = passwordInput.trim();

    if (!code || !uname || !pass) {
        throw new Error("Lütfen Oda Kodu, Kullanıcı Adı ve Şifre girin!");
    }

    this.roomCode = code;
    this.playerUid = uname.toLowerCase().replace(/[^a-z0-9]/g, "_");
    this.playerName = uname;

    let data = await this.fetchRoom();

    if (!data) {
        data = createInitialLeagueData();
        data.fixture = this.generateDoubleRoundRobinFixture(Object.keys(data.clubs));
        data.users = { [this.playerUid]: { name: uname, pass: pass } };
        await this.saveRoom(data);
    } else {
        data.users = data.users || {};
        if (data.users[this.playerUid]) {
            if (data.users[this.playerUid].pass !== pass) {
                throw new Error("Hatalı şifre! Bu kullanıcı adı farklı bir şifre ile kayıtlı.");
            }
        } else {
            data.users[this.playerUid] = { name: uname, pass: pass };
            await this.saveRoom(data);
        }
    }

    localStorage.setItem("kb_session_v20", JSON.stringify({
        roomCode: this.roomCode,
        playerUid: this.playerUid,
        playerName: this.playerName
    }));

    this.leagueData = data;
    this.startSync();
    return data;
};

GameEngine.startSync = function() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    const syncNow = async () => {
        try {
            const data = await this.fetchRoom();
            if (!data) return;
            this.leagueData = data;
            this.selectedClubId = null;
            Object.values(data.clubs || {}).forEach(c => {
                if (c.ownerUid === this.playerUid) this.selectedClubId = c.id;
            });
            if (typeof UI !== "undefined" && UI.renderAll) {
                UI.renderAll(data, this.playerUid, this.selectedClubId);
            }
        } catch (e) { console.log("Senkronizasyon bekleniyor:", e); }
    };
    syncNow();
    this.pollTimer = setInterval(syncNow, 3000);
};

GameEngine.logout = function() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    localStorage.removeItem("kb_session_v20");
    location.reload();
};

GameEngine.claimMysteryClub = async function(clubId) {
    const data = await this.fetchRoom();
    const club = data.clubs[clubId];
    if (!club || club.ownerUid) throw new Error("Bu kulüp başka bir başkan tarafından seçilmiş!");

    club.ownerUid = this.playerUid;
    club.ownerName = this.playerName;
    club.isRevealed = true;
    this.selectedClubId = clubId;

    data.news = [{
        week: data.week,
        type: "CLUB_REVEAL",
        text: `📦 KUTU AÇILDI: Başkan ${this.playerName}, ${club.name} kulübünün başına geçti! (Kasa: ${(club.budget / 1000000).toFixed(1)}M €)`
    }, ...(data.news || [])].slice(0, 40);

    await this.saveRoom(data);
    if (typeof UI !== "undefined") UI.renderAll(data, this.playerUid, this.selectedClubId);
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - ENGINE.JS (PARÇA 3 / 3)
// ============================================================================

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

    const ticketPrice = home.ticketPolicy === "low" ? 18 : (home.ticketPolicy === "high" ? 52 : 34);
    const attendanceRatio = Math.min(1, (home.fanHappiness / 100) * 0.85 + 0.15);
    home.budget += Math.round(home.stadiumCap * attendanceRatio * ticketPrice);

    if (homeScore > awayScore) {
        home.stats.won += 1; home.stats.points += 3; home.budget += 350000;
        home.fanHappiness = Math.min(100, home.fanHappiness + 3);
        home.boardConfidence = Math.min(100, home.boardConfidence + 2);
        away.stats.lost += 1; away.fanHappiness = Math.max(0, away.fanHappiness - 2);
    } else if (awayScore > homeScore) {
        away.stats.won += 1; away.stats.points += 3; away.budget += 350000;
        away.fanHappiness = Math.min(100, away.fanHappiness + 4);
        away.boardConfidence = Math.min(100, away.boardConfidence + 3);
        home.stats.lost += 1; home.fanHappiness = Math.max(0, home.fanHappiness - 3);
    } else {
        home.stats.drawn += 1; home.stats.points += 1; home.budget += 150000;
        away.stats.drawn += 1; away.stats.points += 1; away.budget += 150000;
    }
};

GameEngine.processWeeklyFinancesAndEvents = function(league) {
    const weekNews = [];
    Object.values(league.clubs).forEach(club => {
        const squadWages = (club.squad || []).reduce((sum, p) => sum + (p.wage || 0), 0);
        const coachWage = club.coach ? club.coach.wage : 0;
        const debtInterest = Math.round((club.debt || 0) * 0.005);
        const storeIncome = ((club.facilities && club.facilities.store) || 1) * 180000;

        club.budget = club.budget + storeIncome - (squadWages + coachWage + debtInterest);

        const eventResult = processWeeklyClubEvents(club, league.week);
        eventResult.logs.forEach(logText => {
            weekNews.push({ week: league.week, type: "EVENT", text: `[${club.short}] ${logText}` });
        });

        club.teamStrength = getBestLineup(club.squad, club.formation).avgStrength;
    });
    league.news = [...weekNews, ...(league.news || [])].slice(0, 50);
};

GameEngine.completeWeekAndAdvance = async function(liveMatchResult = null) {
    const league = await this.fetchRoom();
    const currentWeek = league.week;
    const weekMatches = league.fixture[currentWeek] || [];

    if (liveMatchResult) {
        const targetMatch = weekMatches.find(m => m.homeId === liveMatchResult.homeId && m.awayId === liveMatchResult.awayId);
        if (targetMatch && !targetMatch.played) {
            this.applyMatchResult(league, targetMatch, liveMatchResult.homeScore, liveMatchResult.awayScore);
        }
    }

    weekMatches.forEach(m => {
        if (!m.played) {
            const sim = simulateQuickAIMatch(league.clubs[m.homeId], league.clubs[m.awayId]);
            this.applyMatchResult(league, m, sim.homeScore, sim.awayScore);
        }
    });

    this.processWeeklyFinancesAndEvents(league);

    if (currentWeek >= GAME_CONFIG.totalWeeks) {
        league.phase = "SEASON_END";
        league.news.unshift({ week: currentWeek, type: "CHAMPION", text: "🏆 22 HAFTALIK MARATON SONA ERDİ! Şampiyon belli oldu!" });
    } else {
        league.week = currentWeek + 1;
        if (league.week % 4 === 0) league.transferMarket = generateTransferMarket();
    }

    await this.saveRoom(league);
    if (typeof UI !== "undefined") UI.renderAll(league, this.playerUid, this.selectedClubId);
};

GameEngine.hireNewCoach = async function(coachId) {
    const league = await this.fetchRoom();
    const club = league.clubs[this.selectedClubId];
    const newCoach = (league.freeCoaches || []).find(c => c.id === coachId);
    if (!newCoach) throw new Error("Teknik direktör bulunamadı.");

    const compensation = club.coach ? club.coach.wage * 6 : 0;
    if (club.budget < compensation + newCoach.wage * 2) throw new Error("Tazminat ve imza bedeli için bütçe yetersiz!");

    club.budget -= compensation;
    const oldCoach = club.coach;
    club.coach = newCoach;
    club.formation = newCoach.formation;
    league.freeCoaches = league.freeCoaches.filter(c => c.id !== coachId);
    if (oldCoach) league.freeCoaches.push(oldCoach);

    club.teamStrength = getBestLineup(club.squad, club.formation).avgStrength;
    league.news.unshift({ week: league.week, type: "COACH", text: `👔 ${club.name}, ${newCoach.name} (${newCoach.formation}) ile anlaştı!` });
    await this.saveRoom(league);
    if (typeof UI !== "undefined") UI.renderAll(league, this.playerUid, this.selectedClubId);
};

GameEngine.changeFormation = async function(newFormation) {
    const league = await this.fetchRoom();
    const club = league.clubs[this.selectedClubId];
    club.formation = newFormation;
    club.teamStrength = getBestLineup(club.squad, newFormation).avgStrength;
    await this.saveRoom(league);
    if (typeof UI !== "undefined") UI.renderAll(league, this.playerUid, this.selectedClubId);
};

GameEngine.sellPlayer = async function(playerId) {
    const league = await this.fetchRoom();
    const club = league.clubs[this.selectedClubId];
    const player = club.squad.find(p => p.id === playerId);
    if (!player) return null;
    if (club.squad.length <= GAME_CONFIG.minSquadSize) throw new Error(`Kadroda en az ${GAME_CONFIG.minSquadSize} oyuncu kalmalıdır!`);

    const salePrice = Math.round(player.marketValue * 0.85);
    club.budget += salePrice;
    club.squad = club.squad.filter(p => p.id !== playerId);

    const crisis = checkLegendDepartureCrisis(club, player);
    club.teamStrength = getBestLineup(club.squad, club.formation).avgStrength;
    league.news.unshift({ week: league.week, type: "TRANSFER", text: `💸 ${club.name}, ${player.name} oyuncusunu ${salePrice.toLocaleString()} € bedelle sattı.` });

    await this.saveRoom(league);
    if (typeof UI !== "undefined") UI.renderAll(league, this.playerUid, this.selectedClubId);
    return crisis;
};
