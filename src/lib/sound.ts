/** Short cues made with Web Audio. There are no audio files, and it's silent until switched on. */

const CUES = {
  /** A choice changed: one quick rising chirp */
  select: [{ wave: "square", from: 720, to: 1080, at: 0, long: 0.05, loud: 0.5 }],
  /** Something finished: two steps up */
  confirm: [
    { wave: "sawtooth", from: 330, to: 330, at: 0, long: 0.08, loud: 0.6 },
    { wave: "sawtooth", from: 495, to: 495, at: 0.08, long: 0.14, loud: 0.6 },
  ],
  /** An alarm: two low saws, slightly out of tune */
  alert: [
    { wave: "sawtooth", from: 98, to: 92, at: 0, long: 0.4, loud: 1 },
    { wave: "sawtooth", from: 99.5, to: 93, at: 0, long: 0.4, loud: 1 },
  ],
  /** A program falls apart */
  derez: [
    { wave: "square", from: 900, to: 55, at: 0, long: 0.28, loud: 0.6 },
    { wave: "square", from: 611, to: 40, at: 0.03, long: 0.3, loud: 0.4 },
  ],
} as const satisfies Record<string, readonly { wave: OscillatorType; from: number; to: number; at: number; long: number; loud: number }[]>;

export type Cue = keyof typeof CUES;
export const CUE_NAMES = Object.keys(CUES) as Cue[];

let on = false;
let audio: AudioContext | null = null;

export const isSoundOn = (): boolean => on;

/** Switches the cues on or off. Call it from a click, or the browser keeps the audio paused. */
export function setSound(next: boolean): void {
  on = next;
  if (on && typeof AudioContext !== "undefined") {
    audio ??= new AudioContext();
    void audio.resume();
  }
}

/** Plays a cue, if sound is on. */
export function playCue(cue: Cue): void {
  if (!on || !audio) return;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2400;
  filter.connect(audio.destination);
  for (const note of CUES[cue]) {
    const start = audio.currentTime + note.at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = note.wave;
    osc.frequency.setValueAtTime(note.from, start);
    osc.frequency.exponentialRampToValueAtTime(note.to, start + note.long);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.05 * note.loud, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + note.long);
    osc.connect(gain).connect(filter);
    osc.start(start);
    osc.stop(start + note.long + 0.02);
  }
}
