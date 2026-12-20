// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - MATCH2D.JS (PARÇA 1 / 2)
// ============================================================================

const PITCH_POS_COORDS = {
    "GK":  { x: 0.06, y: 0.50 },
    "DR":  { x: 0.22, y: 0.85 },
    "DL":  { x: 0.22, y: 0.15 },
    "DC":  { x: 0.20, y: 0.50 },
    "DMC": { x: 0.34, y: 0.50 },
    "MC":  { x: 0.45, y: 0.50 },
    "AMC": { x: 0.62, y: 0.50 },
    "AMR": { x: 0.66, y: 0.84 },
    "AML": { x: 0.66, y: 0.16 },
    "ST":  { x: 0.80, y: 0.50 }
};

class Match2DEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
        this.animId = null;
        this.isRunning = false;
        this.minute = 0;
        this.homeScore = 0;
        this.awayScore = 0;
        this.ball = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
        this.homePlayers = [];
        this.awayPlayers = [];
        this.events = [];
        this.onFinish = null;
    }

    initMatch(homeClub, awayClub, onFinishCallback) {
        this.onFinish = onFinishCallback;
        this.homeClub = homeClub;
        this.awayClub = awayClub;
        this.minute = 0;
        this.homeScore = 0;
        this.awayScore = 0;
        this.events = [];
        this.ball = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

        const homeLineup = getBestLineup(homeClub.squad, homeClub.formation).startingXI;
        const awayLineup = getBestLineup(awayClub.squad, awayClub.formation).startingXI;

        this.homePlayers = this.buildPitchPlayers(homeLineup, true);
        this.awayPlayers = this.buildPitchPlayers(awayLineup, false);
        this.preSimulateMatchEvents(homeClub, awayClub, homeLineup, awayLineup);
    }

    buildPitchPlayers(lineup, isHome) {
        const posCounts = {};
        return lineup.map((slot, idx) => {
            const p = slot.assignedPos;
            posCounts[p] = (posCounts[p] || 0) + 1;
            const base = PITCH_POS_COORDS[p] || { x: 0.5, y: 0.5 };

            // Aynı mevkideki oyuncuları dikey eksende dağıt (Örn: 2 stoper veya 2 orta saha)
            let yOffset = 0;
            if (p === "DC" || p === "MC" || p === "ST") {
                yOffset = (posCounts[p] % 2 === 1) ? -0.14 : 0.14;
            }

            const baseX = isHome ? base.x * 0.85 + 0.04 : 1 - (base.x * 0.85 + 0.04);
            const baseY = Math.min(0.92, Math.max(0.08, base.y + yOffset));

            return {
                name: slot.player.name.split(" ").pop(),
                num: idx + 1,
                baseX, baseY,
                x: baseX, y: baseY
            };
        });
    }

    drawPitch() {
        if (!this.ctx) return;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;

        // Çim şeritleri
        const stripes = 10;
        const stripeW = w / stripes;
        for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = i % 2 === 0 ? "#15803d" : "#166534";
            ctx.fillRect(i * stripeW, 0, stripeW, h);
        }

        // Saha dış ve orta çizgileri
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 2;
        ctx.strokeRect(12, 12, w - 24, h - 24);

        ctx.beginPath();
        ctx.moveTo(w / 2, 12);
        ctx.lineTo(w / 2, h - 12);
        ctx.stroke();

        // Orta yuvarlak
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, h * 0.16, 0, Math.PI * 2);
        ctx.stroke();

        // Ceza sahaları
        ctx.strokeRect(12, h * 0.24, w * 0.14, h * 0.52);
        ctx.strokeRect(w - 12 - w * 0.14, h * 0.24, w * 0.14, h * 0.52);
    }

    drawEntities() {
        if (!this.ctx) return;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;

        // Ev Sahibi Oyuncular
        this.homePlayers.forEach(p => {
            this.drawPlayerDot(ctx, p.x * w, p.y * h, this.homeClub.color1, this.homeClub.color2, p.num);
        });

        // Deplasman Oyuncular
        this.awayPlayers.forEach(p => {
            this.drawPlayerDot(ctx, p.x * w, p.y * h, this.awayClub.color1, this.awayClub.color2, p.num);
        });

        // Futbol Topu
        ctx.beginPath();
        ctx.arc(this.ball.x * w, this.ball.y * h, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    drawPlayerDot(ctx, px, py, fill, border, num) {
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(num, px, py);
    }
}

// ============================================================================
// KULÜP BAŞKANI 2D SİMÜLASYON - MATCH2D.JS (PARÇA 2 / 2)
// ============================================================================

Match2DEngine.prototype.preSimulateMatchEvents = function(homeClub, awayClub, homeXI, awayXI) {
    const homePower = homeClub.teamStrength + 3 + (homeClub.coach.rating - 75) * 0.15;
    const awayPower = awayClub.teamStrength + (awayClub.coach.rating - 75) * 0.15;
    const totalPower = homePower + awayPower;
    const homePossession = homePower / totalPower;

    for (let min = 1; min <= 90; min++) {
        // Gol pozisyonu ihtimali
        if (Math.random() < 0.032) {
            const isHomeAttack = Math.random() < homePossession;
            const attXI = isHomeAttack ? homeXI : awayXI;
            const scorerPool = attXI.filter(s => s.assignedPos !== "GK");
            const scorer = scorerPool[Math.floor(Math.random() * scorerPool.length)].player;
            const assister = scorerPool[Math.floor(Math.random() * scorerPool.length)].player;

            scorer.stats.goals += 1;
            if (assister.id !== scorer.id) assister.stats.assists += 1;

            this.events.push({
                minute: min,
                type: "GOAL",
                side: isHomeAttack ? "HOME" : "AWAY",
                scorer: scorer.name,
                text: `⚽ ${min}' GOL! ${scorer.name} (${isHomeAttack ? homeClub.short : awayClub.short}) ağları havalandırdı!`
            });
        }
        // Sarı / Kırmızı Kart İhtimali
        else if (Math.random() < 0.025) {
            const isHomeCard = Math.random() < 0.5;
            const targetXI = isHomeCard ? homeXI : awayXI;
            const player = targetXI[Math.floor(Math.random() * targetXI.length)].player;
            const isRed = Math.random() < 0.08;

            if (isRed) player.stats.redCards += 1;
            else player.stats.yellowCards += 1;

            this.events.push({
                minute: min,
                type: isRed ? "RED" : "YELLOW",
                side: isHomeCard ? "HOME" : "AWAY",
                text: `${isRed ? "🟥" : "🟨"} ${min}' ${player.name} (${isHomeCard ? homeClub.short : awayClub.short}) ${isRed ? "kırmızı kartla oyun dışı!" : "sarı kart gördü."}`
            });
        }
        // Maç İçi Sakatlık İhtimali
        else if (Math.random() < 0.008) {
            const isHomeInj = Math.random() < 0.5;
            const targetXI = isHomeInj ? homeXI : awayXI;
            const player = targetXI[Math.floor(Math.random() * targetXI.length)].player;

            if (player.injuryWeeks === 0) {
                const weeksOut = player.isChronic ? (2 + Math.floor(Math.random() * 4)) : (1 + Math.floor(Math.random() * 2));
                player.injuryWeeks = weeksOut;
                this.events.push({
                    minute: min,
                    type: "INJURY",
                    side: isHomeInj ? "HOME" : "AWAY",
                    text: `🚑 ${min}' ${player.name} sakatlanarak oyundan çıktı (${weeksOut} hafta yok).`
                });
            }
        }
    }

    // Maç sonu kondisyon ve maç sayısı güncellemesi
    [...homeXI, ...awayXI].forEach(slot => {
        slot.player.stats.apps += 1;
        slot.player.fitness = Math.max(40, slot.player.fitness - (10 + Math.floor(Math.random() * 8)));
    });
};

Match2DEngine.prototype.startLoop = function(speedMs = 140, onTickCallback) {
    if (this.animId) clearInterval(this.animId);
    this.isRunning = true;

    this.animId = setInterval(() => {
        if (!this.isRunning) return;

        this.minute += 1;

        // O dakikadaki olayları işle
        const currentEvents = this.events.filter(e => e.minute === this.minute);
        currentEvents.forEach(ev => {
            if (ev.type === "GOAL") {
                if (ev.side === "HOME") {
                    this.homeScore += 1;
                    this.ball.targetX = 0.96;
                    this.ball.targetY = 0.50;
                } else {
                    this.awayScore += 1;
                    this.ball.targetX = 0.04;
                    this.ball.targetY = 0.50;
                }
            }
            if (onTickCallback) onTickCallback(this.minute, this.homeScore, this.awayScore, ev);
        });

        if (currentEvents.length === 0) {
            this.ball.targetX = 0.15 + Math.random() * 0.70;
            this.ball.targetY = 0.15 + Math.random() * 0.70;
            if (onTickCallback) onTickCallback(this.minute, this.homeScore, this.awayScore, null);
        }

        // Top ve oyuncu pozisyonlarını yumuşakça kaydır
        this.ball.x += (this.ball.targetX - this.ball.x) * 0.45;
        this.ball.y += (this.ball.targetY - this.ball.y) * 0.45;

        const shiftX = (this.ball.x - 0.5) * 0.25;
        const shiftY = (this.ball.y - 0.5) * 0.15;

        this.homePlayers.forEach(p => {
            p.x = Math.min(0.95, Math.max(0.04, p.baseX + shiftX + (Math.random() - 0.5) * 0.03));
            p.y = Math.min(0.94, Math.max(0.06, p.baseY + shiftY + (Math.random() - 0.5) * 0.03));
        });

        this.awayPlayers.forEach(p => {
            p.x = Math.min(0.96, Math.max(0.05, p.baseX + shiftX + (Math.random() - 0.5) * 0.03));
            p.y = Math.min(0.94, Math.max(0.06, p.baseY + shiftY + (Math.random() - 0.5) * 0.03));
        });

        this.drawPitch();
        this.drawEntities();

        if (this.minute >= 90) {
            this.stopLoop();
            if (this.onFinish) {
                this.onFinish({
                    homeId: this.homeClub.id,
                    awayId: this.awayClub.id,
                    homeScore: this.homeScore,
                    awayScore: this.awayScore,
                    events: this.events
                });
            }
        }
    }, speedMs);
};

Match2DEngine.prototype.stopLoop = function() {
    this.isRunning = false;
    if (this.animId) {
        clearInterval(this.animId);
        this.animId = null;
    }
};

// Yapay Zeka Maçlarını Hızlı Simüle Etme (Canlı İzlenmeyen Maçlar İçin)
function simulateQuickAIMatch(homeClub, awayClub) {
    const engine = new Match2DEngine(null);
    const homeXI = getBestLineup(homeClub.squad, homeClub.formation).startingXI;
    const awayXI = getBestLineup(awayClub.squad, awayClub.formation).startingXI;
    engine.preSimulateMatchEvents(homeClub, awayClub, homeXI, awayXI);

    let homeScore = 0;
    let awayScore = 0;
    engine.events.forEach(ev => {
        if (ev.type === "GOAL") {
            if (ev.side === "HOME") homeScore++;
            else awayScore++;
        }
    });

    return {
        homeId: homeClub.id,
        awayId: awayClub.id,
        homeScore,
        awayScore,
        events: engine.events
    };
}
