/** The three sounds of the site. The files are in public/sounds. */
const sounds = {
  /** The mouse moves over a button or link. People hear it often, so it is quiet. */
  hover: { file: '/sounds/hover.wav', volume: 0.5 },
  /** Every click on a button or link */
  click: { file: '/sounds/click.wav', volume: 0.6 },
  /** A message was really sent */
  send: { file: '/sounds/send.wav', volume: 0.75 },
};

export type SoundName = keyof typeof sounds;

const storageKey = 'sounds';
/** The audio rests after this time without a sound, to save battery */
const sleepAfter = 20000;

const listeners = new Set<() => void>();
const buffers = new Map<SoundName, AudioBuffer>();
let enabled: boolean | undefined;
let context: AudioContext | undefined;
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
  enabled = !areSoundsOn();

  try {
    localStorage.setItem(storageKey, enabled ? 'on' : 'off');
  } catch {
    // Private windows can block saving. It still changes for this visit.
  }

  if (enabled) {
    void loadSounds().then(() => playSound('click'));
  }
  listeners.forEach(onChange => onChange());
}

/** Gets the files ready, so the first click already has a sound */
export async function loadSounds() {
  if (!areSoundsOn()) return;

  await Promise.all(
    Object.entries(sounds).map(async ([name, { file }]) => {
      if (buffers.has(name as SoundName)) return;
      try {
        const response = await fetch(file);
        if (!response.ok) return;
        // This one only reads the file, so it works before the first click
        const reader = new OfflineAudioContext(1, 1, 44100);
        const buffer = await reader.decodeAudioData(await response.arrayBuffer());
        buffers.set(name as SoundName, buffer);
      } catch {
        // No sound on this device. Everything else works the same.
      }
    }),
  );
}

export function playSound(name: SoundName) {
  const buffer = buffers.get(name);
  if (!buffer || !areSoundsOn() || document.hidden) return;

  // Browsers only allow sound after the first click or key press
  const isHover = name === 'hover';
  if (isHover && !context && !navigator.userActivation?.hasBeenActive) return;

  try {
    context ??= new AudioContext({ latencyHint: 'interactive' });
    if (context.state !== 'running') {
      void context.resume().catch(() => {});
      // Without this, hover sounds would wait and then play all at once
      if (isHover) return;
    }

    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    volume.gain.value = sounds[name].volume;
    source.connect(volume).connect(context.destination);
    source.start();

    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => void context?.suspend().catch(() => {}), sleepAfter);
  } catch {
    // No sound on this device. Everything else works the same.
  }
}
