export const CONFIG = {
    ROUND_TIME: 90,
    LIVES: 3,
    MIN_WORD_LENGTH: 3,
    MAX_WORD_LENGTH: 10,
    CHAIN_BONUS_PER_WORD: 1,
    ECHO_MULTIPLIER: 2,
    BONUS_LETTER_INTERVAL: 3,
    THEMES: ["animals", "food", "space", "everyday"],
    COLORS: {
        BACKGROUND: "#0d0d12",
        CANVAS_BG: "#14141c",
        BORDER: "#2a2a3a",
        TEXT_PRIMARY: "#e8e8ec",
        TEXT_SECONDARY: "#b8b8c8",
        TEXT_MUTED: "#888898",
        ACCENT_BLUE: "#6a9aff",
        ACCENT_GREEN: "#4ade80",
        ACCENT_RED: "#f87171",
        ACCENT_GOLD: "#ffd700",
        ACCENT_PINK: "#ff6b9d",
        SUCCESS: "#4ade80",
        ERROR: "#f87171",
        ECHO: "#ffd700",
        INFO: "#6a9aff"
    }
};

export const STARTING_WORDS = [
    "apple", "bread", "cloud", "dream", "eagle", "forest", "garden", "house",
    "island", "jungle", "kitchen", "laptop", "mountain", "notebook", "ocean",
    "pencil", "quiet", "river", "sunset", "table", "umbrella", "valley", "window",
    "xylophone", "yellow", "zebra"
];

export function pickBonusLetter() {
    const letters = "abcdefghijklmnopqrstuvwxyz".split("");
    return letters[Math.floor(Math.random() * letters.length)];
}

export function calculateScore(word, chainLength, isEcho) {
    let points = word.length + chainLength * CONFIG.CHAIN_BONUS_PER_WORD;
    if (isEcho) {
        points *= CONFIG.ECHO_MULTIPLIER;
    }
    return points;
}
