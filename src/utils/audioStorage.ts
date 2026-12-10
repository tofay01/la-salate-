import { AudioSlot, StoredAudioMeta } from '../types';

const DB_NAME = 'islamic_prayer_screensaver_db';
const DB_VERSION = 1;
const STORE_NAME = 'adhan_audio_files';

interface StoredAudioRecord extends StoredAudioMeta {
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slot' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAdhanAudio(slot: AudioSlot, file: File): Promise<StoredAudioMeta> {
  const db = await openAudioDb();
  const record: StoredAudioRecord = {
    slot,
    name: file.name,
    type: file.type || 'audio/mpeg',
    size: file.size,
    updatedAt: Date.now(),
    blob: file,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () =>
      resolve({
        slot: record.slot,
        name: record.name,
        type: record.type,
        size: record.size,
        updatedAt: record.updatedAt,
      });
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function getAdhanAudioRecord(slot: AudioSlot): Promise<StoredAudioRecord | null> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(slot);
    req.onsuccess = () => resolve((req.result as StoredAudioRecord | undefined) ?? null);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function getAllAdhanAudioMeta(): Promise<Partial<Record<AudioSlot, StoredAudioMeta>>> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const result: Partial<Record<AudioSlot, StoredAudioMeta>> = {};
      const records = (req.result as StoredAudioRecord[]) || [];
      for (const rec of records) {
        result[rec.slot] = {
          slot: rec.slot,
          name: rec.name,
          type: rec.type,
          size: rec.size,
          updatedAt: rec.updatedAt,
        };
      }
      resolve(result);
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function deleteAdhanAudio(slot: AudioSlot): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(slot);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DEFAULT_FAJR_ADHAN_URL = '/assets/aistudio/036--_37c57ce9.mp3';
export const DEFAULT_REGULAR_ADHAN_URL = '/assets/aistudio/456572_f8073b83.mp3';
export const DEFAULT_ADHAN_DUA_URL = '/assets/aistudio/sharawy_doaa_24_45d64ce4.mp3';

export type AdhanAudioSource = 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime';

/**
 * Built-in Adhan player & gentle melodic chime fallback using Web Audio API
 */
export class AdhanAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private audioCtx: AudioContext | null = null;
  private chimeTimer: number | null = null;

  async play(slot: AudioSlot, volume: number, onEnded?: () => void): Promise<AdhanAudioSource> {
    this.stop();

    const safeVolume = Math.max(0, Math.min(1, volume));

    // 1. User-uploaded custom file for this specific slot (regular or fajr override)
    try {
      const customSlotRecord = await getAdhanAudioRecord(slot);
      if (customSlotRecord && customSlotRecord.blob) {
        this.objectUrl = URL.createObjectURL(customSlotRecord.blob);
        this.audioEl = new Audio(this.objectUrl);
        this.audioEl.volume = safeVolume;
        this.audioEl.onended = () => {
          this.cleanupObjectUrl();
          onEnded?.();
        };
        await this.audioEl.play();
        return 'custom';
      }
    } catch {
      this.cleanupAudioElement();
    }

    // 2. Built-in Fajr Adhan MP3 automatically for Fajr prayer
    if (slot === 'fajr') {
      try {
        const fajrAudio = new Audio(DEFAULT_FAJR_ADHAN_URL);
        fajrAudio.preload = 'auto';
        fajrAudio.volume = safeVolume;
        fajrAudio.onended = () => {
          this.audioEl = null;
          onEnded?.();
        };
        this.audioEl = fajrAudio;
        await fajrAudio.play();
        return 'builtin-fajr';
      } catch {
        this.cleanupAudioElement();
      }

      // Fallback to custom regular Adhan if Fajr built-in failed
      try {
        const regularRecord = await getAdhanAudioRecord('regular');
        if (regularRecord && regularRecord.blob) {
          this.objectUrl = URL.createObjectURL(regularRecord.blob);
          this.audioEl = new Audio(this.objectUrl);
          this.audioEl.volume = safeVolume;
          this.audioEl.onended = () => {
            this.cleanupObjectUrl();
            onEnded?.();
          };
          await this.audioEl.play();
          return 'custom';
        }
      } catch {
        this.cleanupAudioElement();
      }
    }

    // 3. Built-in Regular Adhan MP3 automatically for Dhuhr, Asr, Maghrib, Isha
    if (slot === 'regular') {
      try {
        const regularAudio = new Audio(DEFAULT_REGULAR_ADHAN_URL);
        regularAudio.preload = 'auto';
        regularAudio.volume = safeVolume;
        regularAudio.onended = () => {
          this.audioEl = null;
          onEnded?.();
        };
        this.audioEl = regularAudio;
        await regularAudio.play();
        return 'builtin-regular';
      } catch {
        this.cleanupAudioElement();
      }
    }

    this.playBuiltInChime(volume, onEnded);
    return 'chime';
  }

  playChime(volume: number, onEnded?: () => void): AdhanAudioSource {
    this.stop();
    this.playBuiltInChime(volume, onEnded);
    return 'chime';
  }

  private playBuiltInChime(volume: number, onEnded?: () => void) {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtx();
      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      // Hijaz-inspired serene bell intervals (D4, Eb4, F#4, G4, A4, G4, F#4, D4)
      const notes = [
        { freq: 293.66, start: 0.0, dur: 1.4 },
        { freq: 311.13, start: 0.9, dur: 1.4 },
        { freq: 369.99, start: 1.8, dur: 1.5 },
        { freq: 392.0, start: 2.8, dur: 1.8 },
        { freq: 440.0, start: 4.1, dur: 1.6 },
        { freq: 392.0, start: 5.2, dur: 1.4 },
        { freq: 369.99, start: 6.2, dur: 1.6 },
        { freq: 293.66, start: 7.4, dur: 2.6 },
      ];

      const masterGain = ctx.createGain();
      masterGain.gain.value = Math.max(0.05, Math.min(1, volume)) * 0.45;
      masterGain.connect(ctx.destination);

      for (const note of notes) {
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(note.freq * 2, now + note.start);

        const harmonicGain = ctx.createGain();
        harmonicGain.gain.value = 0.14;

        noteGain.gain.setValueAtTime(0.001, now + note.start);
        noteGain.gain.exponentialRampToValueAtTime(0.75, now + note.start + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);

        osc.connect(noteGain);
        harmonic.connect(harmonicGain);
        harmonicGain.connect(noteGain);
        noteGain.connect(masterGain);

        osc.start(now + note.start);
        harmonic.start(now + note.start);
        osc.stop(now + note.start + note.dur + 0.05);
        harmonic.stop(now + note.start + note.dur + 0.05);
      }

      this.chimeTimer = window.setTimeout(() => {
        onEnded?.();
      }, 10200);
    } catch {
      onEnded?.();
    }
  }

  setVolume(volume: number) {
    if (this.audioEl) {
      this.audioEl.volume = Math.max(0, Math.min(1, volume));
    }
  }

  private cleanupObjectUrl() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private cleanupAudioElement() {
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    this.cleanupObjectUrl();
  }

  stop() {
    this.cleanupAudioElement();
    if (this.chimeTimer !== null) {
      clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}

let activeDuaTimer: number | null = null;
let activeDuaAudio: HTMLAudioElement | null = null;

export function setAdhanDuaVolume(volume: number): void {
  if (activeDuaAudio) {
    activeDuaAudio.volume = Math.max(0, Math.min(1, volume));
  }
}

export function stopAdhanDua(): void {
  if (activeDuaTimer !== null) {
    clearTimeout(activeDuaTimer);
    activeDuaTimer = null;
  }
  if (activeDuaAudio) {
    activeDuaAudio.onended = null;
    activeDuaAudio.onerror = null;
    activeDuaAudio.pause();
    activeDuaAudio.currentTime = 0;
    activeDuaAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel failures on TV browsers
    }
  }
}

export function playAdhanDuaAudio(volume: number, onDone?: () => void, fallbackText?: string): void {
  stopAdhanDua();
  if (typeof window === 'undefined') {
    onDone?.();
    return;
  }

  const safeVolume = Math.max(0, Math.min(1, volume));
  let settled = false;

  const finishOnce = () => {
    if (settled) return;
    settled = true;
    if (activeDuaTimer !== null) {
      clearTimeout(activeDuaTimer);
      activeDuaTimer = null;
    }
    if (activeDuaAudio) {
      activeDuaAudio.onended = null;
      activeDuaAudio.onerror = null;
      activeDuaAudio = null;
    }
    onDone?.();
  };

  const handleFallback = () => {
    if (settled) return;
    settled = true;
    if (activeDuaTimer !== null) {
      clearTimeout(activeDuaTimer);
      activeDuaTimer = null;
    }
    if (activeDuaAudio) {
      activeDuaAudio.onended = null;
      activeDuaAudio.onerror = null;
      activeDuaAudio.pause();
      activeDuaAudio = null;
    }
    if (fallbackText) {
      speakAdhanDua(fallbackText, safeVolume, onDone);
    } else {
      onDone?.();
    }
  };

  try {
    const duaAudio = new Audio(DEFAULT_ADHAN_DUA_URL);
    duaAudio.preload = 'auto';
    duaAudio.volume = safeVolume;
    duaAudio.onended = finishOnce;
    duaAudio.onerror = handleFallback;
    activeDuaAudio = duaAudio;

    // Safety timer in case a TV WebView fails to emit onended after playback
    activeDuaTimer = window.setTimeout(finishOnce, 60000);

    duaAudio.play().catch(handleFallback);
  } catch {
    handleFallback();
  }
}

export function speakAdhanDua(text: string, volume: number, onDone?: () => void): void {
  stopAdhanDua();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone?.();
    return;
  }

  try {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.86;
    utterance.pitch = 1.0;
    utterance.volume = Math.max(0.1, Math.min(1, volume));

    const voices = synth.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (activeDuaTimer !== null) {
        clearTimeout(activeDuaTimer);
        activeDuaTimer = null;
      }
      onDone?.();
    };

    utterance.onend = finishOnce;
    utterance.onerror = finishOnce;

    // Fallback safety timer in case browser speech engine does not fire onend
    activeDuaTimer = window.setTimeout(finishOnce, 22000);

    synth.speak(utterance);
  } catch {
    onDone?.();
  }
}
