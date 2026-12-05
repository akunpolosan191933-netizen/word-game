import { CONFIG } from "./config.js";

export function drawTitle(ctx, canvas) {
    ctx.fillStyle = CONFIG.COLORS.CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = "bold 64px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("LETTER LOOP", canvas.width / 2, 200);

    ctx.font = "28px system-ui";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_BLUE;
    ctx.fillText("Chain words. Echo for double. Master the bonus letter.", canvas.width / 2, 260);

    ctx.font = "20px system-ui";
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.fillText("A shiritori word-chain game with a twist", canvas.width / 2, 310);
}

export function drawHowTo(ctx, canvas) {
    ctx.fillStyle = CONFIG.COLORS.CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = "bold 48px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("HOW TO PLAY", canvas.width / 2, 80);

    const rules = [
        { text: "Chain Rule: Type a word that starts with the LAST letter of the previous word.", bullet: "→", color: CONFIG.COLORS.ACCENT_BLUE },
        { text: "Echo Bonus: If your word starts AND ends with that letter (e.g. previous ends in E, you play \"e...e\"), score DOUBLES!", bullet: "✦", color: CONFIG.COLORS.ACCENT_GOLD },
        { text: "Bonus Letter: Every 3rd word in the chain must contain the bonus letter shown on screen.", bullet: "◆", color: CONFIG.COLORS.ACCENT_PINK },
        { text: "Scoring: Word length + chain bonus (+1 per word already in chain). Echo words score double.", bullet: "★", color: CONFIG.COLORS.ACCENT_GREEN },
        { text: "Timer: 90 seconds per round. Last 10 seconds tick audibly.", bullet: "⏱", color: CONFIG.COLORS.TEXT_MUTED },
        { text: "Lives: 3 lives. Invalid word (not in list, wrong start letter, missing bonus letter) costs a life.", bullet: "♡", color: CONFIG.COLORS.ACCENT_RED },
        { text: "Controls: Type your word, press Enter to submit. Click buttons with mouse.", bullet: "⌨", color: CONFIG.COLORS.TEXT_MUTED },
    ];

    let y = 140;
    rules.forEach(rule => {
        ctx.font = "bold 24px system-ui";
        ctx.fillStyle = rule.color;
        ctx.textAlign = "left";
        const startX = 180;
        ctx.fillText(rule.bullet, startX, y);

        ctx.font = "20px system-ui";
        ctx.fillStyle = CONFIG.COLORS.TEXT_SECONDARY;
        wrapText(ctx, rule.text, startX + 40, y, 900, 30);
        y += 70;
    });

    ctx.font = "18px system-ui";
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.textAlign = "center";
    ctx.fillText("Word list: 400+ common English words across Animals, Food, Space, Everyday themes", canvas.width / 2, canvas.height - 60);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
            ctx.fillText(line, x, y);
            line = words[n] + " ";
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, y);
}

export function drawPlay(ctx, canvas, game) {
    ctx.fillStyle = CONFIG.COLORS.CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawHUD(ctx, canvas, game);

    const playAreaY = 80;
    const playAreaHeight = canvas.height - playAreaY;

    drawCurrentWord(ctx, canvas, game, playAreaY);
    drawChain(ctx, canvas, game, playAreaY + 120);
    drawFeedback(ctx, canvas, game, playAreaY + playAreaHeight - 100);
    drawInputHint(ctx, canvas, playAreaY + playAreaHeight - 60);
}

function drawHUD(ctx, canvas, game) {
    const hudHeight = 68;
    ctx.fillStyle = "rgba(10, 10, 16, 0.95)";
    ctx.fillRect(0, 0, canvas.width, hudHeight);
    ctx.strokeStyle = CONFIG.COLORS.BORDER;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, hudHeight);
    ctx.lineTo(canvas.width, hudHeight);
    ctx.stroke();

    const items = [
        { label: "SCORE", value: game.score.toLocaleString(), color: CONFIG.COLORS.ACCENT_GOLD },
        { label: "LIVES", value: "♡".repeat(game.lives), color: CONFIG.COLORS.ACCENT_RED },
        { label: "BONUS", value: game.bonusLetter.toUpperCase(), color: CONFIG.COLORS.ACCENT_PINK },
        { label: "TIME", value: game.getTimeFormatted(), color: game.timeRemaining <= 10 ? CONFIG.COLORS.ACCENT_RED : CONFIG.COLORS.ACCENT_BLUE }
    ];

    const itemWidth = canvas.width / items.length;
    items.forEach((item, i) => {
        const x = i * itemWidth + itemWidth / 2;
        const y = hudHeight / 2;

        ctx.font = "bold 12px system-ui";
        ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
        ctx.textAlign = "center";
        ctx.fillText(item.label, x, y - 10);

        ctx.font = item.label === "BONUS" ? "bold 28px monospace" : "bold 24px system-ui";
        ctx.fillStyle = item.color;
        if (game.timeRemaining <= 10 && item.label === "TIME") {
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 200);
        }
        ctx.fillText(item.value, x, y + 14);
        ctx.globalAlpha = 1;
    });
}

function drawCurrentWord(ctx, canvas, game, y) {
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = "13px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("CURRENT WORD", canvas.width / 2, y);

    ctx.font = "bold 48px monospace";
    ctx.fillStyle = CONFIG.COLORS.ACCENT_BLUE;
    ctx.fillText(game.currentWord.toUpperCase(), canvas.width / 2, y + 50);

    ctx.font = "14px system-ui";
    ctx.fillStyle = CONFIG.COLORS.TEXT_SECONDARY;
    const lastLetter = game.getLastLetter().toUpperCase();
    ctx.fillText(`Next word must start with: ${lastLetter}`, canvas.width / 2, y + 90);

    if (game.isBonusLetterRequired()) {
        ctx.font = "bold 16px system-ui";
        ctx.fillStyle = CONFIG.COLORS.ACCENT_PINK;
        ctx.fillText(`⚠ This is word #${game.getChainPosition() + 1} — MUST contain bonus letter: ${game.bonusLetter.toUpperCase()}`, canvas.width / 2, y + 115);
    }
}

function drawChain(ctx, canvas, game, y) {
    ctx.font = "13px system-ui";
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.textAlign = "center";
    ctx.fillText("WORD CHAIN", canvas.width / 2, y);

    const chainY = y + 30;
    const maxWordsPerRow = 8;
    const wordHeight = 36;
    const wordGap = 10;
    const startX = 80;

    game.chain.forEach((entry, index) => {
        const row = Math.floor(index / maxWordsPerRow);
        const col = index % maxWordsPerRow;
        const x = startX + col * 150;
        const wordY = chainY + row * (wordHeight + wordGap);

        drawChainWord(ctx, entry.word, x, wordY, entry.isEcho, entry.isBonus, index === game.chain.length - 1);
    });
}

function drawChainWord(ctx, word, x, y, isEcho, isBonus, isNew) {
    const padding = 12;
    const fontSize = 15;
    ctx.font = `bold ${fontSize}px system-ui`;
    const metrics = ctx.measureText(word);
    const width = metrics.width + padding * 2;
    const height = fontSize + 8;

    ctx.save();
    if (isNew) {
        ctx.translate(x + width / 2, y + height / 2);
        ctx.scale(1, 1);
        ctx.translate(-x - width / 2, -y - height / 2);
    }

    if (isEcho) {
        ctx.fillStyle = "rgba(255, 215, 0, 0.2)";
        ctx.strokeStyle = CONFIG.COLORS.ACCENT_GOLD;
    } else if (isBonus) {
        ctx.fillStyle = "rgba(255, 107, 157, 0.2)";
        ctx.strokeStyle = CONFIG.COLORS.ACCENT_PINK;
    } else {
        ctx.fillStyle = "#2a2a3a";
        ctx.strokeStyle = CONFIG.COLORS.BORDER;
    }

    ctx.lineWidth = isEcho || isBonus ? 2 : 1;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isEcho ? CONFIG.COLORS.ACCENT_GOLD : isBonus ? CONFIG.COLORS.ACCENT_PINK : CONFIG.COLORS.TEXT_PRIMARY;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word, x + width / 2, y + height / 2);
    ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function drawFeedback(ctx, canvas, game, y) {
    if (!game.feedback) return;

    ctx.font = "bold 18px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = game.feedbackType === "success" ? CONFIG.COLORS.ACCENT_GREEN :
                    game.feedbackType === "error" ? CONFIG.COLORS.ACCENT_RED :
                    game.feedbackType === "echo" ? CONFIG.COLORS.ACCENT_GOLD :
                    CONFIG.COLORS.ACCENT_BLUE;
    ctx.fillText(game.feedback, canvas.width / 2, y);
}

function drawInputHint(ctx, canvas, y) {
    ctx.font = "13px system-ui";
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.textAlign = "center";
    ctx.fillText("Type your word and press Enter to submit", canvas.width / 2, y);
}

export function drawEnd(ctx, canvas, game) {
    // The DOM overlay (showEndScreen) carries the end screen: score, longest
    // chain, best word and the Play Again button. The canvas only paints the
    // background so no second copy of the stats shows through around it.
    ctx.fillStyle = CONFIG.COLORS.CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

export function clearCanvas(ctx, canvas) {
    ctx.fillStyle = CONFIG.COLORS.CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}
