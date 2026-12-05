import { CONFIG, STARTING_WORDS, pickBonusLetter, calculateScore } from "./config.js";
import { isValidWord, getRandomWord } from "./words.js";

export const GameState = {
    TITLE: "title",
    HOW_TO: "howTo",
    PLAY: "play",
    END: "end"
};

export class Game {
    constructor() {
        this.state = GameState.TITLE;
        this.chain = [];
        this.score = 0;
        this.lives = CONFIG.LIVES;
        this.timeRemaining = CONFIG.ROUND_TIME;
        this.bonusLetter = "";
        this.currentWord = "";
        this.feedback = "";
        this.feedbackType = "info";
        this.lastSubmitTime = 0;
        this.longestChain = 0;
        this.bestWord = "";
        this.bestWordScore = 0;
        this.timerInterval = null;
        this.roundStartTime = 0;
    }

    startRound() {
        this.chain = [];
        this.score = 0;
        this.lives = CONFIG.LIVES;
        this.timeRemaining = CONFIG.ROUND_TIME;
        this.bonusLetter = pickBonusLetter();
        this.currentWord = STARTING_WORDS[Math.floor(Math.random() * STARTING_WORDS.length)];
        this.chain.push({ word: this.currentWord, isEcho: false, isBonus: false, points: 0 });
        this.feedback = `Round started! Type a word starting with "${this.currentWord.slice(-1).toUpperCase()}"`;
        this.feedbackType = "info";
        this.longestChain = 1;
        this.bestWord = "";
        this.bestWordScore = 0;
        this.roundStartTime = Date.now();
        this.state = GameState.PLAY;
        this.startTimer();
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            if (this.timeRemaining <= 0) {
                this.endRound();
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    submitWord(inputWord) {
        const word = inputWord.toLowerCase().trim();
        const lastLetter = this.currentWord.slice(-1).toLowerCase();
        const chainPosition = this.chain.length + 1;
        const mustContainBonus = chainPosition % CONFIG.BONUS_LETTER_INTERVAL === 0;

        if (!word) {
            return { ok: false, reason: "Type a word first", points: 0, echo: false };
        }

        if (word.length < CONFIG.MIN_WORD_LENGTH || word.length > CONFIG.MAX_WORD_LENGTH) {
            return { ok: false, reason: `Word must be ${CONFIG.MIN_WORD_LENGTH}–${CONFIG.MAX_WORD_LENGTH} letters`, points: 0, echo: false };
        }

        if (word[0] !== lastLetter) {
            return { ok: false, reason: `Must start with ${lastLetter.toUpperCase()}`, points: 0, echo: false };
        }

        if (!isValidWord(word)) {
            return { ok: false, reason: "Not in the word list", points: 0, echo: false };
        }

        if (mustContainBonus && !word.includes(this.bonusLetter)) {
            return { ok: false, reason: `Must contain the bonus letter "${this.bonusLetter.toUpperCase()}"`, points: 0, echo: false };
        }

        const isEcho = word[0] === lastLetter && word.slice(-1) === lastLetter;
        const points = calculateScore(word, this.chain.length, isEcho);

        this.chain.push({ word, isEcho, isBonus: mustContainBonus, points });
        this.score += points;
        this.currentWord = word;

        if (this.chain.length > this.longestChain) {
            this.longestChain = this.chain.length;
        }

        if (points > this.bestWordScore) {
            this.bestWordScore = points;
            this.bestWord = word;
        }

        if (isEcho) {
            this.feedback = `Echo Bonus! "${word}" scores ${points} points!`;
            this.feedbackType = "echo";
        } else if (mustContainBonus) {
            this.feedback = `Bonus letter! "${word}" scores ${points} points!`;
            this.feedbackType = "success";
        } else {
            this.feedback = `Accepted! "${word}" scores ${points} points.`;
            this.feedbackType = "success";
        }

        return { ok: true, reason: this.feedback, points, echo: isEcho };
    }

    loseLife(reason) {
        this.lives--;
        this.feedback = reason;
        this.feedbackType = "error";
        if (this.lives <= 0) {
            this.endRound();
        }
    }

    endRound() {
        this.stopTimer();
        this.state = GameState.END;
    }

    goToTitle() {
        this.stopTimer();
        this.state = GameState.TITLE;
        this.feedback = "";
        this.feedbackType = "info";
    }

    showHowTo() {
        this.state = GameState.HOW_TO;
    }

    hideHowTo() {
        if (this.state === GameState.HOW_TO) {
            this.state = GameState.TITLE;
        }
    }

    getLastLetter() {
        return this.currentWord.slice(-1).toLowerCase();
    }

    getChainPosition() {
        return this.chain.length;
    }

    isBonusLetterRequired() {
        const nextPosition = this.chain.length + 1;
        return nextPosition % CONFIG.BONUS_LETTER_INTERVAL === 0;
    }

    getTimeFormatted() {
        const mins = Math.floor(this.timeRemaining / 60);
        const secs = this.timeRemaining % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    }
}
