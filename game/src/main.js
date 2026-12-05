import { Game, GameState } from "./game.js";
import { drawTitle, drawHowTo, drawPlay, drawEnd, clearCanvas } from "./render.js";
import { accept, reject, echo, tick, win, buttonClick, ensureAudioReady } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const overlayContent = document.getElementById("overlay-content");

const game = new Game();
let lastTime = 0;
let inputElement = null;
let lastTickSecond = -1;

function render() {
    clearCanvas(ctx, canvas);
    switch (game.state) {
        case GameState.TITLE:
            drawTitle(ctx, canvas);
            break;
        case GameState.HOW_TO:
            drawHowTo(ctx, canvas);
            break;
        case GameState.PLAY:
            drawPlay(ctx, canvas, game);
            break;
        case GameState.END:
            drawEnd(ctx, canvas, game);
            break;
    }
}

function showOverlay(html, className = "") {
    overlayContent.innerHTML = html;
    overlayContent.className = `overlay-content ${className}`;
    overlay.classList.remove("hidden");
}

function hideOverlay() {
    overlay.classList.add("hidden");
    overlayContent.innerHTML = "";
    overlayContent.className = "overlay-content";
    // NOTE: the word input is owned by updateInputVisibility() — do not
    // detach or null it here, or a second #word-input would be created
    // on every round start.
}

function showTitleScreen() {
    showOverlay(`
        <h1>Letter Loop</h1>
        <p class="tagline">Chain words. Echo for double. Master the bonus letter.</p>
        <div class="button-group">
            <button id="start-btn" class="primary">Start Game</button>
            <button id="howto-btn" class="secondary">How to Play</button>
        </div>
    `, "title-screen");

    document.getElementById("start-btn").addEventListener("click", () => {
        buttonClick();
        hideOverlay();
        game.startRound();
        ensureAudioReady();
        focusInput();
    });

    document.getElementById("howto-btn").addEventListener("click", () => {
        buttonClick();
        game.showHowTo();
        showHowToScreen();
    });
}

function showHowToScreen() {
    showOverlay(`
        <h2>How to Play</h2>
        <div class="howto-grid">
            <div class="howto-column">
                <div class="howto-section-compact">
                    <h3>Chain Rule →</h3>
                    <div class="rule-item">
                        <span class="rule-bullet">→</span>
                        <span class="rule-text">Type a word that starts with the <strong>last letter</strong> of the previous word.</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text">Example: <strong>APPLE</strong> ends in <strong>E</strong> → next word must start with <strong>E</strong> (e.g. <strong>EAGLE</strong>)</span>
                    </div>
                </div>
                <div class="howto-section-compact">
                    <h3>Echo Bonus ✦</h3>
                    <div class="rule-item">
                        <span class="rule-bullet echo">✦</span>
                        <span class="rule-text">If your word starts <strong>AND ends</strong> with the required letter, score <strong>DOUBLES</strong>!</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text">Example: Previous ends in <strong>E</strong> → play <strong>E...E</strong> like <strong>EAGLE</strong> or <strong>ELITE</strong></span>
                    </div>
                </div>
                <div class="howto-section-compact">
                    <h3>Bonus Letter ◆</h3>
                    <div class="rule-item">
                        <span class="rule-bullet bonus">◆</span>
                        <span class="rule-text">Every <strong>3rd word</strong> in the chain (words 3, 6, 9...) must contain the bonus letter shown on screen.</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text">Missing the bonus letter costs a life!</span>
                    </div>
                </div>
            </div>
            <div class="howto-column">
                <div class="howto-section-compact">
                    <h3>Scoring ★</h3>
                    <div class="rule-item">
                        <span class="rule-bullet">★</span>
                        <span class="rule-text"><strong>Base points</strong> = word length</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text"><strong>Chain bonus</strong> = +1 per word already in chain</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text"><strong>Echo Bonus</strong> = double total (base + chain)</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text">Example: 5-letter word at position 4 = 5+4=9 pts. Echo = 18!</span>
                    </div>
                </div>
                <div class="howto-section-compact">
                    <h3>Timer & Lives ⏱ ♡</h3>
                    <div class="rule-item">
                        <span class="rule-text"><strong>90 seconds</strong> per round. Last 10 seconds tick audibly.</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text"><strong>3 lives</strong>. Invalid word loses a life: not in list, wrong start letter, or missing bonus letter.</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text">Round ends when timer runs out or lives run out.</span>
                    </div>
                </div>
                <div class="howto-section-compact">
                    <h3>Controls ⌨</h3>
                    <div class="rule-item">
                        <span class="rule-text"><strong>Keyboard:</strong> Type your word, press <strong>Enter</strong> to submit.</span>
                    </div>
                    <div class="rule-item">
                        <span class="rule-text"><strong>Mouse:</strong> Click buttons (Start, How to Play, Play Again).</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="button-group" style="margin-top: 16px;">
            <button id="back-btn" class="secondary">Back to Title</button>
        </div>
    `, "howto-screen");

    document.getElementById("back-btn").addEventListener("click", () => {
        buttonClick();
        game.hideHowTo();
        showTitleScreen();
    });
}

function showPlayScreen() {
    hideOverlay();
    focusInput();
}

function focusInput() {
    if (inputElement) {
        inputElement.focus();
    }
}

function handleInputKeydown(e) {
    if (e.key === "Enter") {
        e.preventDefault();
        const word = inputElement.value.trim();
        if (word) {
            submitWord(word);
        }
    }
}

function submitWord(word) {
    const result = game.submitWord(word);

    if (result.ok) {
        if (result.echo) {
            echo();
            inputElement.classList.add("echo");
            setTimeout(() => inputElement.classList.remove("echo"), 500);
        } else {
            accept();
            inputElement.classList.add("pop");
            setTimeout(() => inputElement.classList.remove("pop"), 300);
        }
        inputElement.value = "";
    } else {
        reject();
        game.loseLife(result.reason);
        inputElement.classList.add("shake");
        setTimeout(() => inputElement.classList.remove("shake"), 400);
    }

    render();
    focusInput();
}

function showEndScreen() {
    win();
    showOverlay(`
        <h2>Round Complete</h2>
        <div class="end-stats">
            <div class="stat-card">
                <div class="stat-label">Final Score</div>
                <div class="stat-value gold">${game.score.toLocaleString()}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Longest Chain</div>
                <div class="stat-value">${game.longestChain}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Best Word</div>
                <div class="stat-value">${game.bestWord.toUpperCase() || "—"}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Best Word Score</div>
                <div class="stat-value gold">${game.bestWordScore}</div>
            </div>
        </div>
        <div class="button-group">
            <button id="playagain-btn" class="primary">Play Again</button>
        </div>
    `, "end-screen");

    document.getElementById("playagain-btn").addEventListener("click", () => {
        buttonClick();
        hideOverlay();
        game.startRound();
        ensureAudioReady();
        focusInput();
    });
}

function gameLoop(timestamp) {
    if (game.state === GameState.PLAY) {
        if (game.timeRemaining <= 10 && game.timeRemaining > 0) {
            const currentSecond = Math.floor(game.timeRemaining);
            if (currentSecond !== lastTickSecond && currentSecond <= 10) {
                tick();
                lastTickSecond = currentSecond;
            }
        }
        render();
    }
    requestAnimationFrame(gameLoop);
}

function init() {
    showTitleScreen();
    updateInputVisibility();

    document.addEventListener("click", ensureAudioReady, { once: true });
    document.addEventListener("keydown", ensureAudioReady, { once: true });

    requestAnimationFrame(gameLoop);
}

function createInputElement() {
    if (inputElement) return inputElement;

    inputElement = document.createElement("input");
    inputElement.type = "text";
    inputElement.id = "word-input";
    inputElement.autocomplete = "off";
    inputElement.spellcheck = false;
    inputElement.placeholder = "Type a word...";
    inputElement.addEventListener("keydown", handleInputKeydown);

    const inputContainer = document.createElement("div");
    inputContainer.style.cssText = "position: fixed; bottom: 120px; left: 50%; transform: translateX(-50%); z-index: 20; pointer-events: none;";
    inputContainer.appendChild(inputElement);
    inputContainer.style.pointerEvents = "auto";
    document.body.appendChild(inputContainer);

    return inputElement;
}

function updateInputVisibility() {
    if (game.state === GameState.PLAY) {
        if (!inputElement) {
            createInputElement();
        }
        inputElement.style.display = "block";
        focusInput();
    } else {
        if (inputElement) {
            inputElement.style.display = "none";
        }
    }
}

const originalStartRound = game.startRound.bind(game);
game.startRound = function() {
    originalStartRound();
    updateInputVisibility();
    lastTickSecond = -1;
};

const originalEndRound = game.endRound.bind(game);
game.endRound = function() {
    originalEndRound();
    updateInputVisibility();
    showEndScreen();
};

const originalGoToTitle = game.goToTitle.bind(game);
game.goToTitle = function() {
    originalGoToTitle();
    updateInputVisibility();
    showTitleScreen();
};

createInputElement();
init();
