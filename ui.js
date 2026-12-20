// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 1 / 3)
// ============================================================================

const UI = {
    activeTab: "tab-squad",
    currentNegotiation: null,
    matchEngine: null,

    init() {
        // Firebase & GameEngine Başlatma (index.html içindeki firebaseConfig varsa kullanır)
        if (typeof firebase !== "undefined" && firebase.apps.length > 0) {
            GameEngine.init(firebase.database());
        }

        this.matchEngine = new Match2DEngine("match-canvas");
        this.bindCoreEvents();
    },

    bindCoreEvents() {
        // Oda Kurma Butonu
        const btnCreate = document.getElementById("btn-create-room");
        if (btnCreate) {
            btnCreate.onclick = async () => {
                const nameInput = document.getElementById("president-name");
                const name = nameInput ? nameInput.value.trim() : "Başkan";
                try {
                    const code = await GameEngine.createRoom(name);
                    this.showScreen("game-screen");
                    this.notify(`Oda kuruldu! Arkadaşlarınla paylaşacağın Oda Kodu: ${code}`);
                } catch (err) {
                    alert("Oda kurulamadı: " + err.message);
                }
            };
        }

        // Odaya Katılma Butonu
        const btnJoin = document.getElementById("btn-join-room");
        if (btnJoin) {
            btnJoin.onclick = async () => {
                const name = document.getElementById("president-name")?.value.trim() || "Başkan";
                const code = document.getElementById("room-code-input")?.value.trim();
                if (!code) return alert("Lütfen 6 haneli oda kodunu girin!");
                try {
                    await GameEngine.joinRoom(code, name);
                    this.showScreen("game-screen");
                } catch (err) {
                    alert(err.message);
                }
            };
        }

        // 6 Sekme Navigasyonu
        document.querySelectorAll("[data-tab]").forEach(btn => {
            btn.onclick = () => {
                const target = btn.getAttribute("data-tab");
                this.switchTab(target);
            };
        });
    },

    showScreen(screenId) {
        document.querySelectorAll(".app-screen").forEach(el => el.classList.add("hidden"));
        const target = document.getElementById(screenId);
        if (target) target.classList.remove("hidden");
    },

    switchTab(tabId) {
        this.activeTab = tabId;
        document.querySelectorAll("[data-tab]").forEach(b => {
            b.classList.toggle("active", b.getAttribute("data-tab") === tabId);
        });
        document.querySelectorAll(".tab-panel").forEach(p => {
            p.classList.toggle("hidden", p.id !== tabId);
        });
    },

    notify(msg) {
        const box = document.getElementById("toast-box") || document.getElementById("news-ticker");
        if (box) box.textContent = msg;
    },

    // Firebase Her Güncellendiğinde Tüm Ekranları Çizen Ana Render Fonksiyonu
    renderAll(league, myUid, myClubId) {
        const headerRoom = document.getElementById("display-room-code");
        const headerWeek = document.getElementById("display-week");
        if (headerRoom) headerRoom.textContent = `Oda: ${GameEngine.roomCode}`;
        if (headerWeek) headerWeek.textContent = `Hafta ${league.week} / ${GAME_CONFIG.totalWeeks}`;

        // Kullanıcı henüz kulüp seçmediyse Kapalı Kutu Seçim Ekranını Göster
        const mysteryOverlay = document.getElementById("mystery-club-modal");
        if (!myClubId) {
            if (mysteryOverlay) mysteryOverlay.classList.remove("hidden");
            this.renderMysteryBoxes(league);
            return;
        } else if (mysteryOverlay) {
            mysteryOverlay.classList.add("hidden");
        }

        const myClub = league.clubs[myClubId];
        this.renderTopBar(myClub);
        this.renderSquadTab(myClub);
        this.renderTacticsAndCoachTab(myClub, league);
        this.renderTransferAndBosmanTab(myClub, league);
        this.renderFixtureAndTableTab(league, myClubId);
        this.renderFinanceAndNewsTab(myClub, league);
    },

    renderTopBar(club) {
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setTxt("club-name-display", `${club.name} (${club.short})`);
        setTxt("club-budget-display", `${(club.budget / 1000000).toFixed(2)}M €`);
        setTxt("club-strength-display", `Güç: ${club.teamStrength}`);
        setTxt("fan-happiness-display", `Taraftar: %${club.fanHappiness}`);
        setTxt("board-confidence-display", `Yönetim: %${club.boardConfidence}`);
    },

    renderMysteryBoxes(league) {
        const container = document.getElementById("mystery-boxes-grid");
        if (!container) return;
        container.innerHTML = "";

        Object.values(league.clubs).forEach((club, idx) => {
            const isTaken = Boolean(club.ownerUid);
            const card = document.createElement("div");
            card.className = `mystery-box-card ${isTaken ? "taken" : "available"}`;
            card.innerHTML = `
                <div class="box-title">${isTaken ? club.name : `📦 KAPALI KUTU #${idx + 1}`}</div>
                <div class="box-sub">${isTaken ? `Başkan: ${club.ownerName}` : "Bütçe, Kadro ve Lig Gücü Gizli!"}</div>
                <button ${isTaken ? "disabled" : ""} class="btn-pick-box">
                    ${isTaken ? "Dolu" : "Kutuyu Aç & Başla"}
                </button>
            `;
            if (!isTaken) {
                card.querySelector("button").onclick = async () => {
                    try {
                        await GameEngine.claimMysteryClub(club.id);
                    } catch (e) {
                        alert(e.message);
                    }
                };
            }
            container.appendChild(card);
        });
    }
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 2 / 3)
// ============================================================================

UI.renderSquadTab = function(club) {
    const tbody = document.getElementById("squad-table-body");
    if (!tbody) return;
    tbody.innerHTML = "";

    const lineup = getBestLineup(club.squad, club.formation);
    const startingIds = new Set(lineup.startingXI.map(s => s.player.id));

    const sortedSquad = [...club.squad].sort((a, b) => b.ovr - a.ovr);

    sortedSquad.forEach(p => {
        const isStarter = startingIds.has(p.id);
        const badges = [];
        if (isStarter) badges.push(`<span class="badge starter">İLK 11</span>`);
        if (p.isLegend) badges.push(`<span class="badge legend">👑 EFSANE</span>`);
        if (p.isWonderkid) badges.push(`<span class="badge wonderkid">🌟 GENÇ YETENEK</span>`);
        if (p.isChronic) badges.push(`<span class="badge chronic">⚠️ KRONİK</span>`);
        if (p.isBosmanEligible) badges.push(`<span class="badge bosman">📜 BOSMAN</span>`);
        if (p.injuryWeeks > 0) badges.push(`<span class="badge injured">🏥 ${p.injuryWeeks} Hf.</span>`);

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${p.pos}</strong></td>
            <td>${p.name} ${badges.join(" ")}</td>
            <td>${p.age}</td>
            <td><strong>${p.ovr}</strong> / <small>${p.pot}</small></td>
            <td>%${p.fitness} / %${p.morale}</td>
            <td>${p.wage.toLocaleString()} € <br><small>(${p.contractWeeks} hf.)</small></td>
            <td>
                <button class="btn-sm btn-renew" data-id="${p.id}">Sözleşme</button>
                <button class="btn-sm btn-sell" data-id="${p.id}">Sat (${Math.round((p.marketValue * 0.85) / 1000)}K €)</button>
            </td>
        `;

        tr.querySelector(".btn-renew").onclick = () => this.openNegotiationModal(p, club, "RENEW");
        tr.querySelector(".btn-sell").onclick = async () => {
            if (!confirm(`${p.name} oyuncusunu satmak istediğinize emin misiniz?`)) return;
            try {
                const crisis = await GameEngine.sellPlayer(p.id);
                if (crisis) alert(`${crisis.title}\n\n${crisis.message}`);
            } catch (e) {
                alert(e.message);
            }
        };

        tbody.appendChild(tr);
    });
};

UI.renderTacticsAndCoachTab = function(club, league) {
    // Mevcut Teknik Direktör Kartı
    const coachBox = document.getElementById("current-coach-card");
    if (coachBox && club.coach) {
        coachBox.innerHTML = `
            <h3>👔 ${club.coach.name} (${club.coach.trait})</h3>
            <p>Tarz: <strong>${club.coach.style}</strong> | Tercih Diziliş: <strong>${club.coach.formation}</strong></p>
            <p>Reyting: <strong>${club.coach.rating}</strong> | Haftalık Maaş: <strong>${club.coach.wage.toLocaleString()} €</strong></p>
        `;
    }

    // Diziliş Seçici
    const formSelect = document.getElementById("formation-select");
    if (formSelect) {
        formSelect.innerHTML = Object.keys(FORMATIONS).map(f =>
            `<option value="${f}" ${f === club.formation ? "selected" : ""}>${f}</option>`
        ).join("");
        formSelect.onchange = async (e) => {
            await GameEngine.changeFormation(e.target.value);
        };
    }

    // Mevkii Garantili İlk 11 Önizleme Listesi
    const xiList = document.getElementById("starting-xi-preview");
    if (xiList) {
        const lineup = getBestLineup(club.squad, club.formation);
        xiList.innerHTML = lineup.startingXI.map(s => `
            <div class="xi-slot">
                <span><strong>${s.assignedPos}</strong></span>
                <span>${s.player.name} (${s.player.ovr})</span>
                ${s.isOutOfPosition ? `<small style="color:#f59e0b;">(Yan Mevki: ${s.player.pos})</small>` : ""}
            </div>
        `).join("");
    }

    // Serbest Teknik Direktörler Listesi
    const freeCoachList = document.getElementById("free-coaches-list");
    if (freeCoachList) {
        freeCoachList.innerHTML = (league.freeCoaches || []).map(c => `
            <div class="coach-market-item">
                <div>
                    <strong>${c.name}</strong> (${c.rating} GEN) - ${c.style} (${c.formation})
                    <br><small>Özellik: ${c.trait} | Maaş: ${c.wage.toLocaleString()} €/hf</small>
                </div>
                <button class="btn-hire-coach" data-id="${c.id}">Anlaş</button>
            </div>
        `).join("");

        freeCoachList.querySelectorAll(".btn-hire-coach").forEach(btn => {
            btn.onclick = async () => {
                const cId = btn.getAttribute("data-id");
                if (!confirm("Mevcut hocaya 6 haftalık tazminat ödenerek yeni hoca getirilecek. Onaylıyor musunuz?")) return;
                try {
                    await GameEngine.hireNewCoach(cId);
                } catch (e) {
                    alert(e.message);
                }
            };
        });
    }
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 3 / 3)
// ============================================================================

UI.renderTransferAndBosmanTab = function(club, league) {
    const marketBody = document.getElementById("transfer-market-body");
    if (!marketBody) return;
    marketBody.innerHTML = "";

    // Transfer pazarındaki oyuncular + diğer kulüplerde Bosman statüsüne düşen oyuncular
    const bosmanTargets = [];
    Object.values(league.clubs).forEach(other => {
        if (other.id !== club.id) {
            (other.squad || []).forEach(p => {
                if (p.isBosmanEligible) {
                    bosmanTargets.push({ ...p, status: `Bosman (${other.short})` });
                }
            });
        }
    });

    const combinedList = [...bosmanTargets, ...(league.transferMarket || [])];

    combinedList.forEach(p => {
        const isBosman = p.isBosmanEligible;
        const feeText = (p.status === "Serbest" || isBosman) ? "Bedelsiz" : `${(p.marketValue / 1000000).toFixed(2)}M €`;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${p.pos}</strong></td>
            <td>${p.name} ${p.isWonderkid ? "🌟" : ""} ${p.isChronic ? "⚠️" : ""}</td>
            <td>${p.age}</td>
            <td><strong>${p.ovr}</strong> / <small>${p.pot}</small></td>
            <td>${feeText} <br><small>(${p.status})</small></td>
            <td><button class="btn-negotiate">Masaya Otur</button></td>
        `;
        tr.querySelector(".btn-negotiate").onclick = () => {
            const mode = isBosman ? "BOSMAN" : "TRANSFER";
            this.openNegotiationModal(p, club, mode);
        };
        marketBody.appendChild(tr);
    });
};

// Menajer Pazarlık Modalını Aç
UI.openNegotiationModal = function(player, club, mode) {
    const modal = document.getElementById("negotiation-modal");
    if (!modal) return;

    this.currentNegotiation = createNegotiationSession(player, club, mode);
    const neg = this.currentNegotiation;

    document.getElementById("neg-player-title").textContent = `${player.name} (${player.pos} - ${player.ovr} GEN)`;
    document.getElementById("neg-transfer-fee").textContent = `Bonservis: ${neg.transferFee.toLocaleString()} €`;
    document.getElementById("neg-agent-msg").textContent = neg.agentComment;
    document.getElementById("neg-wage-input").value = neg.demandedWage;
    document.getElementById("neg-bonus-input").value = neg.demandedBonus;
    document.getElementById("neg-weeks-input").value = 44;

    modal.classList.remove("hidden");

    document.getElementById("btn-submit-offer").onclick = async () => {
        const w = parseInt(document.getElementById("neg-wage-input").value, 10) || 0;
        const b = parseInt(document.getElementById("neg-bonus-input").value, 10) || 0;
        const wks = parseInt(document.getElementById("neg-weeks-input").value, 10) || 44;

        const res = evaluateAgentOffer(neg, w, b, wks, club);
        document.getElementById("neg-agent-msg").textContent = res.message;

        if (res.accepted) {
            finalizeNegotiationDeal(GameEngine.leagueData, neg, w, wks, b);
            await GameEngine.roomRef.set(GameEngine.leagueData);
            setTimeout(() => modal.classList.add("hidden"), 1100);
        } else if (res.broken) {
            setTimeout(() => modal.classList.add("hidden"), 1400);
        }
    };

    const closeBtn = document.getElementById("btn-close-neg");
    if (closeBtn) closeBtn.onclick = () => modal.classList.add("hidden");
};

UI.renderFixtureAndTableTab = function(league, myClubId) {
    // Puan Durumu Sıralaması
    const standingsBody = document.getElementById("standings-table-body");
    if (standingsBody) {
        const sorted = Object.values(league.clubs).sort((a, b) => {
            if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
            return (b.stats.gf - b.stats.ga) - (a.stats.gf - a.stats.ga);
        });

        standingsBody.innerHTML = sorted.map((c, idx) => `
            <tr class="${c.id === myClubId ? "my-club-row" : ""}">
                <td>${idx + 1}</td>
                <td><strong>${c.name}</strong> <small>(${c.ownerName})</small></td>
                <td>${c.stats.played}</td>
                <td>${c.stats.won}</td>
                <td>${c.stats.drawn}</td>
                <td>${c.stats.lost}</td>
                <td>${c.stats.gf - c.stats.ga}</td>
                <td><strong>${c.stats.points}</strong></td>
            </tr>
        `).join("");
    }

    // Haftanın Fikstürü & Canlı Maç Başlatma Butonu
    const fixtureList = document.getElementById("week-fixture-list");
    const btnPlayMatch = document.getElementById("btn-play-week-match");
    const weekMatches = (league.fixture && league.fixture[league.week]) || [];

    if (fixtureList) {
        fixtureList.innerHTML = weekMatches.map(m => {
            const h = league.clubs[m.homeId];
            const a = league.clubs[m.awayId];
            const scoreStr = m.played ? `${m.homeScore} - ${m.awayScore}` : "vs";
            return `<div class="fixture-row">${h.name} <strong>${scoreStr}</strong> ${a.name}</div>`;
        }).join("");
    }

    if (btnPlayMatch) {
        if (league.phase === "SEASON_END") {
            btnPlayMatch.textContent = "🏆 Sezon Tamamlandı";
            btnPlayMatch.disabled = true;
        } else {
            btnPlayMatch.disabled = false;
            btnPlayMatch.textContent = `⚽ ${league.week}. Hafta Maçını Canlı Oyna (2D)`;
            btnPlayMatch.onclick = () => this.launchLive2DMatch(league, myClubId);
        }
    }
};

UI.launchLive2DMatch = function(league, myClubId) {
    const weekMatches = league.fixture[league.week] || [];
    const myMatch = weekMatches.find(m => m.homeId === myClubId || m.awayId === myClubId);

    if (!myMatch) {
        GameEngine.completeWeekAndAdvance(null);
        return;
    }

    const modal = document.getElementById("match-modal");
    const logBox = document.getElementById("match-live-log");
    const scoreBoard = document.getElementById("match-scoreboard");
    if (modal) modal.classList.remove("hidden");
    if (logBox) logBox.innerHTML = "";

    const homeClub = league.clubs[myMatch.homeId];
    const awayClub = league.clubs[myMatch.awayId];

    this.matchEngine.initMatch(homeClub, awayClub, async (result) => {
        if (logBox) {
            logBox.innerHTML += `<div class="match-end-msg">🏁 MAÇ SONA ERDİ: ${homeClub.name} ${result.homeScore} - ${result.awayScore} ${awayClub.name}</div>`;
        }
        setTimeout(async () => {
            if (modal) modal.classList.add("hidden");
            await GameEngine.completeWeekAndAdvance(result);
        }, 1800);
    });

    this.matchEngine.startLoop(120, (min, hScore, aScore, ev) => {
        if (scoreBoard) {
            scoreBoard.textContent = `${homeClub.short} ${hScore} - ${aScore} ${awayClub.short} (${min}')`;
        }
        if (ev && logBox) {
            logBox.innerHTML = `<div>${ev.text}</div>` + logBox.innerHTML;
        }
    });
};

UI.renderFinanceAndNewsTab = function(club, league) {
    const finBox = document.getElementById("finance-summary");
    if (finBox) {
        const weeklyWages = club.squad.reduce((s, p) => s + p.wage, 0) + (club.coach ? club.coach.wage : 0);
        finBox.innerHTML = `
            <p><strong>Mevcut Kasa:</strong> ${club.budget.toLocaleString()} €</p>
            <p><strong>Kulüp Borcu:</strong> ${club.debt.toLocaleString()} €</p>
            <p><strong>Haftalık Maaş Gideri:</strong> ${weeklyWages.toLocaleString()} €</p>
            <p><strong>Stadyum Kapasitesi:</strong> ${club.stadiumCap.toLocaleString()} Kişi</p>
        `;
    }

    const newsFeed = document.getElementById("news-feed-list");
    if (newsFeed) {
        newsFeed.innerHTML = (league.news || []).map(n =>
            `<div class="news-item"><strong>[Hafta ${n.week}]</strong> ${n.text}</div>`
        ).join("");
    }
};

window.addEventListener("DOMContentLoaded", () => UI.init());
