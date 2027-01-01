/**
 * The sounds of the site. The browser makes them itself from soft tones, so
 * there are no audio files to load. Change a sound in `sounds` below.
 */

type Tone = {
  /** The pitch. With `to`, it glides from one pitch to the other */
  from: number;
  to?: number;
  /** When it starts, in seconds */
  at?: number;
  /** How long it takes to fade out, in seconds */
  length: number;
  volume: number;
  /** How fast it starts. A higher number is softer */
  attack?: number;
};

type Output = { context: BaseAudioContext; target: AudioNode; start: number };

/** One soft note, like a small bell */
function tone(
  { context, target, start }: Output,
  { from, to = from, at = 0, length, volume, attack = 0.006 }: Tone,
) {
  const begin = start + at;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, begin);
  gain.gain.exponentialRampToValueAtTime(volume, begin + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, begin + attack + length);
  gain.connect(target);

  // A quiet higher note on top makes it sound clear and not like a beep
  for (const [ratio, level] of [
    [1, 1],
    [2, 0.12],
  ]) {
    const oscillator = context.createOscillator();
    const part = context.createGain();
    oscillator.frequency.setValueAtTime(from * ratio, begin);
    oscillator.frequency.exponentialRampToValueAtTime(to * ratio, begin + length * 0.7);
    part.gain.value = level;
    oscillator.connect(part).connect(gain);
    oscillator.start(begin);
    oscillator.stop(begin + attack + length + 0.05);
  }
}

/** Moving air, for things that fly or slide */
function air(
  { context, target, start }: Output,
  { from, to = from, at = 0, length, volume, attack = length * 0.4 }: Tone,
) {
  const begin = start + at;
  const size = Math.ceil(context.sampleRate * (length + 0.05));
  const buffer = context.createBuffer(1, size, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < size; index++) samples[index] = Math.random() * 2 - 1;

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(from, begin);
  filter.frequency.exponentialRampToValueAtTime(to, begin + length);
  gain.gain.setValueAtTime(0.0001, begin);
  gain.gain.exponentialRampToValueAtTime(volume, begin + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, begin + length);
  source.connect(filter).connect(gain).connect(target);
  source.start(begin);
  source.stop(begin + length + 0.05);
}

/** The four menu items get four notes that go together */
const menuNotes = [523.25, 587.33, 698.46, 783.99];
const menuNote = (index: number) => menuNotes[index % menuNotes.length];

const sounds = {
  /** The mouse is over a button or link */
  hover: output => {
    tone(output, { from: 1050, to: 900, length: 0.05, volume: 0.022 });
  },
  /** The mouse is over a menu item */
  menuHover: (output, index) => {
    tone(output, { from: menuNote(index), length: 0.14, volume: 0.028, attack: 0.012 });
  },
  /** A normal button */
  tap: output => {
    tone(output, { from: 430, to: 250, length: 0.08, volume: 0.13, attack: 0.003 });
    air(output, { from: 2600, length: 0.03, volume: 0.03, attack: 0.003 });
  },
  /** A menu item: its own note, and the page slides */
  menu: (output, index) => {
    tone(output, { from: menuNote(index), length: 0.45, volume: 0.085 });
    tone(output, { from: menuNote(index) * 1.5, at: 0.08, length: 0.5, volume: 0.045 });
    air(output, { from: 500, to: 1400, length: 0.5, volume: 0.03 });
  },
  /** Another page of this site */
  page: output => {
    tone(output, { from: 440, length: 0.2, volume: 0.085 });
    tone(output, { from: 659.25, at: 0.07, length: 0.4, volume: 0.07 });
  },
  /** Another website in a new tab */
  open: output => {
    tone(output, { from: 620, to: 930, length: 0.13, volume: 0.09 });
    tone(output, { from: 1244.5, at: 0.09, length: 0.28, volume: 0.035 });
  },
  /** A file comes down, and lands */
  download: output => {
    tone(output, { from: 880, length: 0.14, volume: 0.07 });
    tone(output, { from: 659.25, at: 0.08, length: 0.14, volume: 0.075 });
    tone(output, { from: 440, at: 0.16, length: 0.35, volume: 0.09 });
    tone(output, { from: 150, to: 90, at: 0.17, length: 0.16, volume: 0.08 });
  },
  /** The light goes on */
  light: output => {
    tone(output, { from: 587.33, length: 0.3, volume: 0.06 });
    tone(output, { from: 880, at: 0.09, length: 0.55, volume: 0.07 });
  },
  /** The light goes off */
  dark: output => {
    tone(output, { from: 440, length: 0.3, volume: 0.075 });
    tone(output, { from: 293.66, at: 0.09, length: 0.6, volume: 0.09 });
  },
  /** The phone menu */
  menuOpen: output => {
    air(output, { from: 450, to: 1900, length: 0.28, volume: 0.055 });
    tone(output, { from: 392, to: 523.25, length: 0.2, volume: 0.06 });
  },
  menuClose: output => {
    air(output, { from: 1900, to: 450, length: 0.24, volume: 0.05 });
    tone(output, { from: 523.25, to: 392, length: 0.2, volume: 0.06 });
  },
  /** Your message flies away */
  send: output => {
    air(output, { from: 350, to: 3800, length: 0.65, volume: 0.26 });
    tone(output, { from: 370, to: 1100, length: 0.45, volume: 0.07, attack: 0.08 });
  },
  /** The message arrived */
  sent: output => {
    [523.25, 659.25, 783.99, 1046.5].forEach((from, index) =>
      tone(output, { from, at: index * 0.085, length: 0.85, volume: 0.07 }),
    );
  },
  /** Something is missing or went wrong */
  error: output => {
    tone(output, { from: 246.94, length: 0.18, volume: 0.1, attack: 0.012 });
    tone(output, { from: 207.65, at: 0.15, length: 0.34, volume: 0.1, attack: 0.012 });
  },
  /** The sound button */
  soundOn: output => {
    tone(output, { from: 659.25, length: 0.2, volume: 0.07 });
    tone(output, { from: 987.77, at: 0.1, length: 0.45, volume: 0.06 });
  },
  soundOff: output => {
    tone(output, { from: 659.25, length: 0.14, volume: 0.06 });
    tone(output, { from: 440, at: 0.09, length: 0.2, volume: 0.06 });
  },
} satisfies Record<string, (output: Output, index: number) => void>;

export type SoundName = keyof typeof sounds;

/** Adds a little room, so the sounds are soft and not dry. Returns where to play. */
function createRoom(context: BaseAudioContext) {
  const input = context.createGain();
  const room = context.createConvolver();
  const roomLevel = context.createGain();
  const size = Math.ceil(context.sampleRate * 0.7);
  const echo = context.createBuffer(2, size, context.sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const samples = echo.getChannelData(channel);
    for (let index = 0; index < size; index++) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / size) ** 4;
    }
  }

  room.buffer = echo;
  roomLevel.gain.value = 0.22;
  input.connect(context.destination);
  input.connect(room).connect(roomLevel).connect(context.destination);
  return input;
}

const storageKey = 'sounds';
const sleepAfter = 20000;
const listeners = new Set<() => void>();
let enabled: boolean | undefined;
let context: AudioContext | undefined;
let room: AudioNode | undefined;
let sleepTimer: ReturnType<typeof setTimeout>;

export function areSoundsOn() {
  if (enabled === undefined) {
    try {
      enabled = localStorage.getItem(storageKey) !== 'off';
    } catch {
      enabled = true;
    }
  }
  return enabled;
}

export function subscribeToSounds(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function toggleSounds() {
  const next = !areSoundsOn();
  if (!next) playSound('soundOff');
  enabled = next;
  if (next) playSound('soundOn');

  try {
    localStorage.setItem(storageKey, next ? 'on' : 'off');
  } catch {
    // Private windows can block saving. It still changes for this visit.
  }
  listeners.forEach(onChange => onChange());
}

/** `index` picks the note of a menu item */
export function playSound(name: SoundName, index = 0) {
  if (!areSoundsOn() || document.hidden) return;

  // Browsers only allow sound after the first click or key press
  const isHover = name === 'hover' || name === 'menuHover';
  if (isHover && !context && !navigator.userActivation?.hasBeenActive) return;

  try {
    context ??= new AudioContext({ latencyHint: 'interactive' });
    room ??= createRoom(context);
    if (context.state !== 'running') {
      void context.resume().catch(() => {});
      // Without this, hover sounds would wait and then play all at once
      if (isHover) return;
    }
    sounds[name]({ context, target: room, start: context.currentTime + 0.005 }, index);

    // Rest when nobody needs it, to save battery
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => void context?.suspend().catch(() => {}), sleepAfter);
  } catch {
    // No sound on this device. Everything else works the same.
  }
}
