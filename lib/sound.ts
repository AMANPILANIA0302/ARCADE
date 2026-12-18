import { SoundType } from "./types";

let audioCtx: AudioContext | null = null;
let musicInterval: ReturnType<typeof setInterval> | null = null;
let musicStep = 0;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainPeak = 0.08,
  slideTo?: number,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(type: SoundType, enabled = true) {
  if (!enabled) return;
  try {
    switch (type) {
      case "click":
        playTone(540, 0.055, "sine", 0.05, 680);
        break;
      case "pop":
        playTone(360, 0.08, "triangle", 0.07, 620);
        break;
      case "correct":
        playTone(523.25, 0.09, "triangle", 0.07);
        playTone(659.25, 0.12, "triangle", 0.07, undefined, 0.06);
        break;
      case "wrong":
        playTone(220, 0.14, "sawtooth", 0.05, 140);
        break;
      case "win":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          playTone(f, 0.18, "triangle", 0.075, undefined, i * 0.085)
        );
        break;
      case "lose":
        [392, 349.23, 293.66, 220].forEach((f, i) =>
          playTone(f, 0.18, "sawtooth", 0.05, f * 0.9, i * 0.1)
        );
        break;
      case "flip":
        playTone(420, 0.06, "sine", 0.05, 580);
        break;
      case "match":
        playTone(587.33, 0.09, "sine", 0.07);
        playTone(880, 0.14, "sine", 0.07, undefined, 0.07);
        break;
      case "shoot":
        playTone(820, 0.08, "square", 0.035, 220);
        break;
      case "explode":
        playTone(140, 0.22, "sawtooth", 0.07, 45);
        playTone(90, 0.25, "square", 0.04, 35, 0.03);
        break;
      case "eat":
        playTone(480, 0.065, "square", 0.04, 720);
        break;
      case "bounce":
        playTone(300, 0.055, "square", 0.04, 430);
        break;
      case "jump":
        playTone(280, 0.11, "triangle", 0.06, 560);
        break;
      case "coin":
        playTone(987.77, 0.07, "square", 0.04);
        playTone(1318.5, 0.15, "square", 0.04, undefined, 0.065);
        break;
      case "tone0":
        playTone(329.63, 0.26, "triangle", 0.09);
        break;
      case "tone1":
        playTone(440, 0.26, "triangle", 0.09);
        break;
      case "tone2":
        playTone(554.37, 0.26, "triangle", 0.09);
        break;
      case "tone3":
        playTone(659.25, 0.26, "triangle", 0.09);
        break;
    }
  } catch {
    // Ignore autoplay errors silently
  }
}

const MELODY = [
  523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 0,
  523.25, 0, 440, 523.25, 587.33, 0, 493.88, 0,
];
const BASS = [
  130.81, 130.81, 164.81, 164.81, 146.83, 146.83, 196.0, 196.0,
];

export function setBackgroundMusic(enabled: boolean) {
  if (typeof window === "undefined") return;
  if (!enabled) {
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
    return;
  }
  if (musicInterval) return;

  musicInterval = setInterval(() => {
    const ctx = audioCtx;
    if (!ctx || ctx.state !== "running") return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
    if (note > 0) {
      playTone(note, 0.14, "triangle", 0.018);
    }
    if (musicStep % 2 === 0) {
      playTone(bass, 0.18, "sine", 0.016);
    }
    musicStep++;
  }, 240);
}
