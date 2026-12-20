// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 1 / 4)
// ============================================================================

const UI = {
    currentNegotiation: null,
    matchEngine: null,
    matchSpeed: 1,

    init() {
        this.matchEngine = new Match2DEngine("pitchCanvas");
        this.bindEvents();
        GameEngine.init();
    },

    bindEvents() {
        const loginBtn = document.getElementById("loginBtn");
        if (loginBtn) {
            loginBtn.onclick = async () => {
                const rVal = document.getElementById("rIn").value;
                const uVal = document.getElementById("uIn").value;
                const pVal = document.getElementById("pIn").value;
                const errBox = document.getElementById("errBox");
                errBox.textContent = "Bağlanıyor...";
                loginBtn.disabled = true;

                try {
                    const data = await GameEngine.loginOrRegister(rVal, uVal, pVal);
                    errBox.textContent = "";
                    this.renderAll(data, GameEngine.playerUid, GameEngine.selectedClubId);
                } catch (e) {
                    errBox.textContent = e.message;
                } finally {
                    loginBtn.disabled = false;
                }
            };
        }

        document.querySelectorAll(".tab").forEach(tab => {
            tab.onclick = () => {
                const target = tab.getAttribute("data-t");
                document.querySelectorAll(".tab").forEach(t => t.classList.remove("act"));
                tab.classList.add("act");
                ["Home", "Office", "Squad", "Transfer", "League", "Cup"].forEach(name => {
                    const el = document.getElementById("t" + name);
                    if (el) el.classList.toggle("hid", name !== target);
                });
            };
        });
    },

    renderAll(league, myUid, myClubId) {
        document.getElementById("loginBox").classList.add("hid");

        if (!myClubId) {
            document.getElementById("pickBox").classList.remove("hid");
            document.getElementById("gameBox").classList.add("hid");
            document.getElementById("bTabs").classList.add("hid");
            this.renderMysteryBoxes(league);
            return;
        }

        document.getElementById("pickBox").classList.add("hid");
        document.getElementById("gameBox").classList.remove("hid");
        document.getElementById("bTabs").classList.remove("hid");

        const myClub = league.clubs[myClubId];
        this.renderHeaderAndHome(myClub, league);
        this.renderOfficeTab(myClub);
        this.renderSquadTab(myClub);
        this.renderTransferTab(myClub, league);
        this.renderLeagueTab(league, myClubId);
    }
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 2 / 4)
// ============================================================================

UI.renderMysteryBoxes = function(league) {
    const grid = document.getElementById("teamGrid");
    if (!grid) return;
    grid.innerHTML = "";

    Object.values(league.clubs).forEach((club, idx) => {
        const isTaken = Boolean(club.ownerUid);
        const div = document.createElement("div");
        div.className = `team-card ${isTaken ? "taken" : ""}`;
        div.innerHTML = `
            <div style="font-size:24px">${isTaken ? "🏟️" : "🎁"}</div>
            <div style="font-weight:800;margin-top:4px">${isTaken ? club.name : `Kapalı Kutu #${idx + 1}`}</div>
            <div style="font-size:11px;color:var(--mut);margin-top:2px">${isTaken ? `Başkan: ${club.ownerName}` : "Bütçe & Güç Gizli"}</div>
        `;
        if (!isTaken) {
            div.onclick = async () => {
                try { await GameEngine.claimMysteryClub(club.id); }
                catch (e) { alert(e.message); }
            };
        }
        grid.appendChild(div);
    });
};

UI.renderHeaderAndHome = function(club, league) {
    document.getElementById("dRoom").textContent = GameEngine.roomCode;
    document.getElementById("dWeek").textContent = `HAFTA ${league.week}/${GAME_CONFIG.totalWeeks}`;
    document.getElementById("dStars").textContent = "⭐".repeat(Math.max(1, 4 - club.tier));
    document.getElementById("dClub").textContent = club.name;
    document.getElementById("dPres").textContent = `Başkan: ${club.ownerName} • Hoca: ${club.coach.name}`;

    const wages = club.squad.reduce((s, p) => s + p.wage, 0) + club.coach.wage;
    const storeInc = ((club.facilities && club.facilities.store) || 1) * 180000;
    const netCash = storeInc - wages;
    const cashEl = document.getElementById("dCash");
    cashEl.textContent = `${netCash >= 0 ? "+" : ""}${(netCash / 1000000).toFixed(2)} M€`;
    cashEl.style.color = netCash >= 0 ? "var(--grn)" : "var(--red)";

    document.getElementById("sBud").textContent = `${(club.budget / 1000000).toFixed(1)}M€`;
    document.getElementById("sPow").textContent = club.teamStrength;
    document.getElementById("sMor").textContent = `%${club.fanHappiness}`;
    document.getElementById("sCong").textContent = `%${club.boardConfidence}`;

    const weekMatches = (league.fixture && league.fixture[league.week]) || [];
    const myMatch = weekMatches.find(m => m.homeId === club.id || m.awayId === club.id);
    const nextBox = document.getElementById("nextMatchBox");

    if (myMatch) {
        const oppId = myMatch.homeId === club.id ? myMatch.awayId : myMatch.homeId;
        const opp = league.clubs[oppId];
        const venue = myMatch.homeId === club.id ? "İç Saha 🏟️" : "Deplasman ✈️";
        nextBox.innerHTML = `
            <h3>⚽ ${league.week}. Hafta Maçı (${venue})</h3>
            <div style="font-size:15px;font-weight:800;margin:6px 0">${club.name} vs ${opp.name}</div>
            <div style="font-size:11.5px;color:var(--mut)">Rakip Gücü: <b>${opp.teamStrength}</b> • Dizilişin: <b>${club.formation}</b></div>
            <button class="btn" id="btnQuickPlay2D">🔴 Maça Çık (2D Canlı Yayın)</button>
        `;
        document.getElementById("btnQuickPlay2D").onclick = () => this.launchLive2DMatch(league, club.id);
    } else {
        nextBox.innerHTML = `<h3>🏆 Sezon Tamamlandı</h3><p style="font-size:12px;color:var(--mut)">Tüm 22 hafta oynandı.</p>`;
    }

    document.getElementById("homeSummaryBox").innerHTML = `
        <h3>📊 Kulüp Finans & Kadro Durumu</h3>
        <div class="row"><span>Borç Yükü</span><b>${(club.debt / 1000000).toFixed(2)} M€</b></div>
        <div class="row"><span>Kadro Sayısı</span><b>${club.squad.length} Oyuncu</b></div>
        <div class="row"><span>Stadyum Kapasitesi</span><b>${club.stadiumCap.toLocaleString()}</b></div>
    `;

    document.getElementById("pressBox").innerHTML = `
        <h3>📰 Son Gelişmeler</h3>
        ${(league.news || []).slice(0, 5).map(n => `<div class="log"><b>[H${n.week}]</b> ${n.text}</div>`).join("")}
    `;
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 3 / 4)
// ============================================================================

UI.renderOfficeTab = function(club) {
    document.getElementById("ffpBox").innerHTML = `
        <h3>⚖️ FFP & Mali Denetim</h3>
        <div class="row"><span>Kasa Bakiyesi</span><b style="color:var(--grn)">${club.budget.toLocaleString()} €</b></div>
        <div class="row"><span>Toplam Borç</span><b style="color:var(--red)">${club.debt.toLocaleString()} €</b></div>
    `;
    document.getElementById("stdNameTxt").textContent = `Kapasite: ${club.stadiumCap.toLocaleString()}`;
    document.getElementById("sStoreLv").textContent = `Sv.${(club.facilities && club.facilities.store) || 1}`;

    const btnSim = document.getElementById("bSim");
    const btnRdy = document.getElementById("bRdy");
    if (btnRdy) {
        btnRdy.onclick = () => {
            btnRdy.classList.add("hid");
            btnSim.classList.remove("hid");
        };
    }
    if (btnSim) {
        btnSim.onclick = () => this.launchLive2DMatch(GameEngine.leagueData, club.id);
    }
};

UI.renderSquadTab = function(club) {
    const pitchBox = document.getElementById("pitchBox");
    const lineup = getBestLineup(club.squad, club.formation);
    const startingIds = new Set(lineup.startingXI.map(s => s.player.id));

    if (pitchBox) {
        pitchBox.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <h3 style="margin:0">📋 Diziliş & İlk 11</h3>
                <select id="selForm" style="width:auto;margin:0;padding:6px;font-size:12px">
                    ${Object.keys(FORMATIONS).map(f => `<option value="${f}" ${f === club.formation ? "selected" : ""}>${f}</option>`).join("")}
                </select>
            </div>
            <div class="g2">${lineup.startingXI.map(s => `
                <div class="cbox" style="margin:0;padding:7px;font-size:11px">
                    <span class="bdg bg-b">${s.assignedPos}</span> <b>${s.player.name}</b> (${s.player.ovr})
                </div>`).join("")}
            </div>
        `;
        document.getElementById("selForm").onchange = (e) => GameEngine.changeFormation(e.target.value);
    }

    const listEl = document.getElementById("squadList");
    if (!listEl) return;
    const sorted = [...club.squad].sort((a, b) => b.ovr - a.ovr);

    listEl.innerHTML = sorted.map(p => {
        const isXI = startingIds.has(p.id);
        let tags = isXI ? `<span class="bdg bg-g">İLK 11</span> ` : "";
        if (p.isLegend) tags += `<span class="bdg bg-w">👑 EFSANE</span> `;
        if (p.isWonderkid) tags += `<span class="bdg bg-p">🌟 GENÇ</span> `;
        if (p.isChronic) tags += `<span class="bdg bg-r">⚠️ KRONİK</span> `;
        if (p.isBosmanEligible) tags += `<span class="bdg bg-w">📜 BOSMAN</span> `;
        if (p.injuryWeeks > 0) tags += `<span class="bdg bg-r">🏥 ${p.injuryWeeks}h</span> `;

        return `
            <div class="row">
                <div>
                    <span class="bdg">${p.pos}</span> <b>${p.name}</b> (${p.age}y) ${tags}
                    <div style="font-size:11px;color:var(--mut)">Güç: <b>${p.ovr}</b>/${p.pot} • Maaş: ${p.wage.toLocaleString()}€ (${p.contractWeeks} hf)</div>
                </div>
                <div style="display:flex;gap:4px">
                    <button class="btn r-btn b-blu" onclick="UI.openNego('${p.id}','RENEW')">Sözleşme</button>
                    <button class="btn r-btn b-red" onclick="UI.handleSell('${p.id}')">Sat</button>
                </div>
            </div>
        `;
    }).join("");
};
// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - UI.JS (PARÇA 4 / 4)
// ============================================================================

UI.renderTransferTab = function(club, league) {
    const wldBox = document.getElementById("trWldBox");
    if (wldBox) {
        const bosman = [];
        Object.values(league.clubs).forEach(c => {
            if (c.id !== club.id) (c.squad || []).forEach(p => {
                if (p.isBosmanEligible) bosman.push({ ...p, status: `Bosman (${c.short})` });
            });
        });
        const allMkt = [...bosman, ...(league.transferMarket || [])];
        wldBox.innerHTML = allMkt.map(p => {
            const fee = (p.status === "Serbest" || p.isBosmanEligible) ? "Bedelsiz" : `${(p.marketValue / 1000000).toFixed(2)}M€`;
            const mode = p.isBosmanEligible ? "BOSMAN" : "TRANSFER";
            return `
                <div class="row">
                    <div><span class="bdg">${p.pos}</span> <b>${p.name}</b> (${p.age}y) • <b>${p.ovr}</b>/${p.pot}
                    <div style="font-size:11px;color:var(--mut)">${fee} • ${p.status}</div></div>
                    <button class="btn r-btn" onclick="UI.openNego('${p.id}','${mode}')">Pazarlık</button>
                </div>`;
        }).join("");
    }

    const curC = document.getElementById("curC");
    if (curC && club.coach) {
        curC.innerHTML = `<div class="cbox"><b>${club.coach.name}</b> (${club.coach.rating} GEN) • ${club.coach.style} (${club.coach.formation})<div style="font-size:11px;color:var(--mut)">Maaş: ${club.coach.wage.toLocaleString()}€/hf • ${club.coach.trait}</div></div>`;
    }

    const cList = document.getElementById("cList");
    if (cList) {
        cList.innerHTML = (league.freeCoaches || []).map(c => `
            <div class="row"><div><b>${c.name}</b> (${c.rating}) • ${c.formation}<div style="font-size:11px;color:var(--mut)">${c.style} • ${c.wage.toLocaleString()}€/hf</div></div>
            <button class="btn r-btn b-wrn" onclick="UI.handleHireCoach('${c.id}')">Anlaş</button></div>`).join("");
    }
};

UI.renderLeagueTab = function(league, myClubId) {
    const stBody = document.getElementById("stBody");
    if (stBody) {
        const sorted = Object.values(league.clubs).sort((a, b) => (b.stats.points - a.stats.points) || ((b.stats.gf - b.stats.ga) - (a.stats.gf - a.stats.ga)));
        stBody.innerHTML = sorted.map((c, i) => `
            <tr style="${c.id === myClubId ? "background:rgba(16,185,129,.15)" : ""}">
                <td>${i + 1}</td><td><b>${c.short}</b> <small>(${c.ownerName})</small></td>
                <td>${c.stats.played}</td><td>${c.stats.won}</td><td>${c.stats.drawn}</td><td>${c.stats.lost}</td>
                <td>${c.stats.gf - c.stats.ga}</td><td><b>${c.stats.points}</b></td>
            </tr>`).join("");
    }

    const fixBox = document.getElementById("leagueFixBox");
    if (fixBox) {
        const wMatches = (league.fixture && league.fixture[league.week]) || [];
        fixBox.innerHTML = `<h4>${league.week}. Hafta Fikstürü</h4>` + wMatches.map(m =>
            `<div class="row"><span>${league.clubs[m.homeId].name}</span><b>${m.played ? `${m.homeScore}-${m.awayScore}` : "vs"}</b><span>${league.clubs[m.awayId].name}</span></div>`
        ).join("");
    }

    const nBox = document.getElementById("nBox");
    if (nBox) nBox.innerHTML = (league.news || []).slice(0, 15).map(n => `<div class="log"><b>[H${n.week}]</b> ${n.text}</div>`).join("");
};

UI.openNego = function(playerId, mode) {
    const league = GameEngine.leagueData;
    const club = league.clubs[GameEngine.selectedClubId];
    let player = club.squad.find(p => p.id === playerId) || (league.transferMarket || []).find(p => p.id === playerId);
    if (!player) Object.values(league.clubs).forEach(c => { const f = (c.squad || []).find(p => p.id === playerId); if (f) player = f; });
    if (!player) return;

    const neg = createNegotiationSession(player, club, mode);
    const modal = document.getElementById("negoModal");
    const box = document.getElementById("negoContent");
    modal.classList.remove("hid");

    box.innerHTML = `
        <h3>🤝 Menajer Pazarlık Masası</h3>
        <div class="cbox"><b>${player.name}</b> (${player.pos} • ${player.ovr} GEN)<div style="font-size:12px;color:var(--wrn)">Bonservis: ${neg.transferFee.toLocaleString()} €</div></div>
        <p id="negMsg" style="font-size:12px;color:var(--blu)">${neg.agentComment}</p>
        <label style="font-size:11px">Haftalık Maaş (€)</label><input id="inWage" type="number" value="${neg.demandedWage}">
        <label style="font-size:11px">İmza Parası (€)</label><input id="inBonus" type="number" value="${neg.demandedBonus}">
        <label style="font-size:11px">Sözleşme Süresi (Hafta)</label><input id="inWks" type="number" value="44">
        <button class="btn" id="btnSendOffer">Teklifi Sun</button>
        <button class="btn b-sec" onclick="document.getElementById('negoModal').classList.add('hid')">Masadan Kalk</button>
    `;

    document.getElementById("btnSendOffer").onclick = async () => {
        const w = parseInt(document.getElementById("inWage").value, 10) || 0;
        const b = parseInt(document.getElementById("inBonus").value, 10) || 0;
        const wks = parseInt(document.getElementById("inWks").value, 10) || 44;
        const res = evaluateAgentOffer(neg, w, b, wks, club);
        document.getElementById("negMsg").textContent = res.message;
        if (res.accepted) {
            finalizeNegotiationDeal(league, neg, w, wks, b);
            await GameEngine.saveRoom(league);
            UI.renderAll(league, GameEngine.playerUid, GameEngine.selectedClubId);
            setTimeout(() => modal.classList.add("hid"), 900);
        } else if (res.broken) setTimeout(() => modal.classList.add("hid"), 1200);
    };
};

UI.handleSell = async (id) => { if (confirm("Oyuncuyu satmak istiyor musunuz?")) try { const c = await GameEngine.sellPlayer(id); if (c) alert(`${c.title}\n${c.message}`); } catch (e) { alert(e.message); } };
UI.handleHireCoach = async (id) => { if (confirm("Mevcut hocaya tazminat ödenip yeni hoca alınacak. Onaylıyor musunuz?")) try { await GameEngine.hireNewCoach(id); } catch (e) { alert(e.message); } };

UI.launchLive2DMatch = function(league, myClubId) {
    const myMatch = ((league.fixture && league.fixture[league.week]) || []).find(m => m.homeId === myClubId || m.awayId === myClubId);
    if (!myMatch) return GameEngine.completeWeekAndAdvance(null);

    const modal = document.getElementById("matchModal");
    const logBox = document.getElementById("mEventsLog");
    const board = document.getElementById("mScoreBoard");
    const clock = document.getElementById("mClock");
    modal.classList.remove("hid");
    logBox.innerHTML = "";

    const hClub = league.clubs[myMatch.homeId];
    const aClub = league.clubs[myMatch.awayId];

    this.matchEngine.initMatch(hClub, aClub, async (res) => {
        logBox.innerHTML = `<div><b>🏁 MAÇ BİTTİ: ${hClub.name} ${res.homeScore} - ${res.awayScore} ${aClub.name}</b></div>` + logBox.innerHTML;
        setTimeout(async () => { modal.classList.add("hid"); await GameEngine.completeWeekAndAdvance(res); }, 1500);
    });

    this.matchEngine.startLoop(120, (min, hs, as, ev) => {
        clock.textContent = `${min}'`;
        board.textContent = `${hClub.short} ${hs} - ${as} ${aClub.short}`;
        if (ev) logBox.innerHTML = `<div class="log">${ev.text}</div>` + logBox.innerHTML;
    });
};

window.logout = () => GameEngine.logout();
window.setMatchSpeed = (s) => { if (UI.matchEngine && UI.matchEngine.isRunning) { UI.matchEngine.stopLoop(); UI.matchEngine.startLoop(s === 3 ? 40 : 120, (m, h, a, e) => { document.getElementById("mClock").textContent = `${m}'`; document.getElementById("mScoreBoard").textContent = `${UI.matchEngine.homeClub.short} ${h} - ${a} ${UI.matchEngine.awayClub.short}`; if (e) document.getElementById("mEventsLog").innerHTML = `<div class="log">${e.text}</div>` + document.getElementById("mEventsLog").innerHTML; }); } };
window.skipMatch2D = () => { if (UI.matchEngine && UI.matchEngine.isRunning) { UI.matchEngine.stopLoop(); UI.matchEngine.startLoop(5, (m, h, a) => { document.getElementById("mClock").textContent = `${m}'`; }); } };
window.setSubTab = (s) => ["A", "RES", "U19", "LOAN"].forEach(k => document.getElementById("sub" + k)?.classList.toggle("b-sec", k !== s));
window.setTrTab = (s) => { const m = { wld: "Wld", clb: "Clb", cch: "Cch", stf: "Stf" }; Object.keys(m).forEach(k => { document.getElementById("tr" + m[k])?.classList.toggle("b-sec", k !== s); document.getElementById("tr" + m[k] + "Box")?.classList.toggle("hid", k !== s); }); };
window.setLeagueTab = (s) => { const m = { tab: "Tab", fix: "Fix", stats: "Stats" }; Object.keys(m).forEach(k => { document.getElementById("lSub" + m[k])?.classList.toggle("b-sec", k !== s); document.getElementById("league" + m[k] + "Box")?.classList.toggle("hid", k !== s); }); };

window.addEventListener("DOMContentLoaded", () => UI.init());
