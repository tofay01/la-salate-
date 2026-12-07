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

/**
 * Built-in gentle melodic Islamic chime using Web Audio API
 * Used as fallback when user has not uploaded a custom Adhan audio file yet.
 */
export class AdhanAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private audioCtx: AudioContext | null = null;
  private chimeTimer: number | null = null;

  async play(slot: AudioSlot, volume: number, onEnded?: () => void): Promise<'custom' | 'chime'> {
    this.stop();

    try {
      let record = await getAdhanAudioRecord(slot);
      if (!record && slot === 'fajr') {
        record = await getAdhanAudioRecord('regular');
      }

      if (record && record.blob) {
        this.objectUrl = URL.createObjectURL(record.blob);
        this.audioEl = new Audio(this.objectUrl);
        this.audioEl.volume = Math.max(0, Math.min(1, volume));
        this.audioEl.onended = () => {
          this.cleanupObjectUrl();
          onEnded?.();
        };
        await this.audioEl.play();
        return 'custom';
      }
    } catch {
      // Fallback gracefully to built-in melodic chime
    }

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

  stop() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    this.cleanupObjectUrl();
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

export function stopAdhanDua(): void {
  if (activeDuaTimer !== null) {
    clearTimeout(activeDuaTimer);
    activeDuaTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel failures on TV browsers
    }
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
