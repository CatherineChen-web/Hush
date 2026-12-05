let audioCtx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
  if (muted) stopSpeaking();
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playKalimbaNote(freq: number, delaySec: number, durationSec = 0.22, vol = 0.18) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delaySec;

  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);

  // Tiny soft octave shimmer for a warm toy-kalimba / music-box timbre
  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(freq * 2, start);

  const hGain = ctx.createGain();
  hGain.gain.setValueAtTime(vol * 0.22, start);
  hGain.gain.exponentialRampToValueAtTime(0.001, start + durationSec * 0.6);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

  osc.connect(gain);
  harmonic.connect(hGain);
  hGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  harmonic.start(start);
  osc.stop(start + durationSec + 0.02);
  harmonic.stop(start + durationSec + 0.02);
}

/** Cute squishy bubble "bloop!" on every button tap */
export function playBubbleTap() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.065);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

/** Cute camera "pop-click!" shutter sound */
export function playShutterSound() {
  playBubbleTap();
  playKalimbaNote(880, 0.05, 0.14, 0.15);
}

/** Sparkling music-box melody when discovering or saving a flower */
export function playDiscoveryChime() {
  const notes = [587.33, 739.99, 880, 1174.66]; // D5 F#5 A5 D6 sunny chord!
  notes.forEach((f, i) => playKalimbaNote(f, i * 0.07, 0.28, 0.18));
}

/** Musical counting note (rises up the scale 1 -> 2 -> 3 -> 4 -> 5!) */
export function playCountNote(stepIndex: number) {
  const scale = [523.25, 587.33, 659.25, 783.99, 1046.5]; // Pentatonic C D E G C6
  const freq = scale[stepIndex % scale.length];
  playKalimbaNote(freq, 0, 0.26, 0.22);
}

/** Adorable Animal-Crossing / Tamagotchi style happy buddy chirp before speaking */
export function playCuteBuddyChirp() {
  playKalimbaNote(659.25, 0, 0.11, 0.13);
  playKalimbaNote(880, 0.065, 0.14, 0.15);
  playKalimbaNote(987.77, 0.13, 0.16, 0.13);
}

/** Calm, gentle wooden-marimba "uh-oh" chime when blocking an unsafe sight */
export function playProtectiveAlarm() {
  playKalimbaNote(440, 0, 0.18, 0.2);
  playKalimbaNote(349.23, 0.19, 0.24, 0.2);
  playKalimbaNote(440, 0.42, 0.18, 0.18);
  playKalimbaNote(349.23, 0.61, 0.26, 0.18);
}

/** Picks the cutest, warmest child/friendly female voice available in the browser */
function pickCuteVoice(): { voice: SpeechSynthesisVoice | null; isChildVoice: boolean } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, isChildVoice: false };
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return { voice: null, isChildVoice: false };

  // 1. Microsoft Ana Online (Natural) is a real, super-cute child voice built into Windows Edge!
  const anaChild = voices.find((v) => /ana\b/i.test(v.name) && v.lang.startsWith('en'));
  if (anaChild) return { voice: anaChild, isChildVoice: true };

  // 2. Warm, upbeat natural female storytelling voices
  const preferredPatterns = [
    /aria.*natural/i,
    /jenny.*natural/i,
    /sonia.*natural/i,
    /libby.*natural/i,
    /maisie.*natural/i, // Maisie is also a British child voice on Edge!
    /google uk english female/i,
    /google us english/i,
    /samantha/i,
    /karen/i,
    /zira/i,
    /female/i,
  ];

  for (const pat of preferredPatterns) {
    const found = voices.find((v) => pat.test(v.name) && v.lang.toLowerCase().startsWith('en'));
    if (found) {
      const isKid = /maisie/i.test(found.name);
      return { voice: found, isChildVoice: isKid };
    }
  }

  const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en')) || voices[0];
  return { voice: anyEn, isChildVoice: false };
}

// Pre-warm voices list in Chrome/Edge
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

/** Speaks with cute musical buddy chirp + cheerful, warm preschool prosody */
export function speakCute(text: string, onStateChange?: (speaking: boolean) => void) {
  playCuteBuddyChirp();

  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStateChange?.(false);
    return;
  }

  window.speechSynthesis.cancel();

  setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    const { voice, isChildVoice } = pickCuteVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    // Higher, bouncier pitch for standard voices; natural pitch if already a child voice like Ana/Maisie
    utterance.pitch = isChildVoice ? 1.08 : 1.32;
    utterance.rate = 0.96;

    onStateChange?.(true);
    utterance.onend = () => onStateChange?.(false);
    utterance.onerror = () => onStateChange?.(false);
    window.speechSynthesis.speak(utterance);
  }, 150);
}

export function stopSpeaking() {
  speechToken++;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpokenLine {
  text: string;
  /** BCP-47 language, e.g. en, ms, zh */
  lang: 'en' | 'ms' | 'zh';
}

function voiceFor(lang: SpokenLine['lang']): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (lang === 'en') return pickCuteVoice().voice;
  const prefixes = lang === 'ms' ? ['ms', 'id'] : ['zh-cn', 'zh'];
  for (const p of prefixes) {
    const v = voices.find((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith(p));
    if (v) return v;
  }
  return null;
}

let speechToken = 0;

/**
 * Speaks lines one after another, each in its own language. A line whose
 * language has no installed voice is skipped rather than mispronounced.
 */
export function speakLines(lines: SpokenLine[], onDone?: () => void) {
  const token = ++speechToken;
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone?.();
    return;
  }
  window.speechSynthesis.cancel();
  const playable = lines
    .map((line) => ({ line, voice: voiceFor(line.lang) }))
    .filter((x) => x.line.lang === 'en' || x.voice);
  let i = 0;
  const next = () => {
    if (token !== speechToken) return;
    if (i >= playable.length) {
      onDone?.();
      return;
    }
    const { line, voice } = playable[i++];
    const u = new SpeechSynthesisUtterance(line.text);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = 'en-US';
    }
    const kid = voice ? /ana\b|maisie/i.test(voice.name) : false;
    u.pitch = line.lang === 'en' ? (kid ? 1.08 : 1.3) : 1.15;
    u.rate = line.lang === 'en' ? 0.98 : 0.85;
    u.onend = next;
    u.onerror = next;
    window.speechSynthesis.speak(u);
  };
  setTimeout(next, 120);
}
