export type SpeechMode = 'word' | 'word_full' | 'sentence' | 'speech';
export type VoiceChoice = 'female' | 'male';

export function buildWordSpeechText(word: string, meaning: string, example: string): string {
  return `${word}. Significado: ${meaning} Exemplo: ${example}`;
}

const VOICE_STORAGE_KEY = 'orador_voz_preferida_v1';
const MAX_CLIENT_AUDIO_CACHE = 100;

const clientAudioCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;
let currentAbortController: AbortController | null = null;

export function getSavedVoiceChoice(): VoiceChoice {
  try {
    const val = window.localStorage.getItem(VOICE_STORAGE_KEY);
    return val === 'male' ? 'male' : 'female';
  } catch {
    return 'female';
  }
}

export function saveVoiceChoice(voice: VoiceChoice): void {
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, voice);
  } catch {
    // Ignore storage errors
  }
}

export function stopNaturalSpeech(): void {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export async function fetchNaturalSpeechUrl(
  text: string,
  mode: SpeechMode,
  voice: VoiceChoice,
  signal: AbortSignal
): Promise<string> {
  const key = `${voice}:${mode}:${text}`;
  const cached = clientAudioCache.get(key);
  if (cached) {
    // Refresh LRU order
    clientAudioCache.delete(key);
    clientAudioCache.set(key, cached);
    return cached;
  }

  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode, voice }),
    signal,
  });

  if (!response.ok) {
    let message = 'Não foi possível gerar a voz agora. Tente novamente.';
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) message = payload.error;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  if (clientAudioCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestUrl = clientAudioCache.get(oldestKey);
      if (oldestUrl) URL.revokeObjectURL(oldestUrl);
      clientAudioCache.delete(oldestKey);
    }
  }
  clientAudioCache.set(key, objectUrl);
  return objectUrl;
}

export function playAudioElement(url: string, onEnded: () => void, onError: () => void): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  const audio = new Audio(url);
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
    onEnded();
  };
  audio.onerror = () => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
    onError();
  };
  audio.play().catch(() => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
    onError();
  });
}

export function createSpeechAbortController(): AbortController {
  if (currentAbortController) {
    currentAbortController.abort();
  }
  const controller = new AbortController();
  currentAbortController = controller;
  return controller;
}

export function highlightWordInText(
  text: string,
  word: string
): Array<{ text: string; highlighted: boolean }> {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: part.toLowerCase() === word.toLowerCase(),
    }));
}
