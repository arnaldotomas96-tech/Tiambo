import { useCallback, useEffect, useState } from 'react';
import {
  createSpeechAbortController,
  fetchNaturalSpeechUrl,
  getSavedVoiceChoice,
  playAudioElement,
  saveVoiceChoice,
  stopNaturalSpeech,
  type SpeechMode,
  type VoiceChoice,
} from '../utils/speech';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing';

export function useNaturalSpeech() {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [status, setStatus] = useState<AudioPlaybackStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoiceState] = useState<VoiceChoice>(getSavedVoiceChoice);

  const setVoice = useCallback((nextVoice: VoiceChoice) => {
    stopNaturalSpeech();
    setActiveKey(null);
    setStatus('idle');
    setVoiceState(nextVoice);
    saveVoiceChoice(nextVoice);
  }, []);

  const stop = useCallback(() => {
    stopNaturalSpeech();
    setActiveKey(null);
    setStatus('idle');
  }, []);

  const speak = useCallback(
    async (text: string, mode: SpeechMode, key: string) => {
      if (activeKey === key && (status === 'loading' || status === 'playing')) {
        stop();
        return;
      }

      setError(null);
      setActiveKey(key);
      setStatus('loading');

      const controller = createSpeechAbortController();
      try {
        const audioUrl = await fetchNaturalSpeechUrl(text, mode, voice, controller.signal);
        if (controller.signal.aborted) return;

        setStatus('playing');
        playAudioElement(
          audioUrl,
          () => {
            setActiveKey((curr) => (curr === key ? null : curr));
            setStatus('idle');
          },
          () => {
            setActiveKey((curr) => (curr === key ? null : curr));
            setStatus('idle');
            setError('Erro ao reproduzir o áudio.');
          }
        );
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setActiveKey((curr) => (curr === key ? null : curr));
        setStatus('idle');
        setError(err instanceof Error ? err.message : 'Não foi possível gerar a voz.');
      }
    },
    [activeKey, status, stop, voice]
  );

  useEffect(() => {
    return () => {
      stopNaturalSpeech();
    };
  }, []);

  return {
    activeKey,
    status,
    error,
    voice,
    setVoice,
    speak,
    stop,
    clearError: () => setError(null),
  };
}
