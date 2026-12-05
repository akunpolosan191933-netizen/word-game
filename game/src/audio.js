let audioContext = null;
let masterGain = null;

function initAudio() {
    if (audioContext) return;
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioContext.destination);
}

function resumeAudio() {
    if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playTone(frequency, duration, type = "sine", volume = 0.2, delay = 0) {
    initAudio();
    resumeAudio();
    const now = audioContext.currentTime + delay;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration);
    return osc;
}

function playChord(frequencies, duration, type = "sine", volume = 0.15) {
    frequencies.forEach((freq, i) => {
        playTone(freq, duration, type, volume, i * 0.02);
    });
}

export function accept() {
    playTone(523.25, 0.15, "sine", 0.18);
    setTimeout(() => playTone(659.25, 0.15, "sine", 0.15), 50);
    setTimeout(() => playTone(783.99, 0.15, "sine", 0.12), 100);
}

export function reject() {
    playTone(200, 0.3, "sawtooth", 0.15);
    setTimeout(() => playTone(150, 0.2, "sawtooth", 0.12), 50);
}

export function echo() {
    playChord([523.25, 659.25, 783.99, 1046.5], 0.4, "sine", 0.15);
    setTimeout(() => playChord([659.25, 880, 1046.5, 1318.51], 0.3, "sine", 0.12), 100);
}

export function tick() {
    playTone(880, 0.08, "sine", 0.1);
}

export function win() {
    playChord([523.25, 659.25, 783.99, 1046.5], 0.5, "sine", 0.15);
    setTimeout(() => playChord([659.25, 880, 1046.5, 1318.51], 0.5, "sine", 0.12), 150);
    setTimeout(() => playChord([783.99, 1046.5, 1318.51, 1567.98], 0.6, "sine", 0.1), 300);
}

export function buttonClick() {
    playTone(440, 0.06, "sine", 0.1);
}

export function ensureAudioReady() {
    initAudio();
    resumeAudio();
}
