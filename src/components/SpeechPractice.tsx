import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Lightbulb,
  Loader2,
  Mic,
  Pause,
  RefreshCw,
  Square,
  Volume2,
} from 'lucide-react';
import type { VocabWord } from '../data/vocabulary';
import type { AudioPlaybackStatus } from '../hooks/useNaturalSpeech';
import { buildWordSpeechText, type SpeechMode, type VoiceChoice } from '../utils/speech';
import { buildOneMinuteSpeech } from '../utils/speechBuilder';

interface SpeechPracticeProps {
  viewedWords: VocabWord[];
  activeAudioKey: string | null;
  audioStatus: AudioPlaybackStatus;
  voice: VoiceChoice;
  onChangeVoice: (voice: VoiceChoice) => void;
  onSpeak: (text: string, mode: SpeechMode, key: string) => void;
}

export function SpeechPractice({
  viewedWords,
  activeAudioKey,
  audioStatus,
  voice,
  onChangeVoice,
  onSpeak,
}: SpeechPracticeProps) {
  const [variation, setVariation] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);

  const generated = useMemo(
    () => buildOneMinuteSpeech(viewedWords, variation),
    [viewedWords, variation]
  );

  // Display the words shown in the training list (up to the last 6 viewed words used in the speech)
  const practiceWords = useMemo(() => viewedWords.slice(-6), [viewedWords]);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`;
  const isFinished = secondsLeft === 0;
  const fullSpeechText = generated.paragraphs.join(' ');
  const speechAudioKey = `speech-var-${variation}-${generated.featuredWords.join('-')}`;
  const isSpeechLoading = activeAudioKey === speechAudioKey && audioStatus === 'loading';
  const isSpeechPlaying = activeAudioKey === speechAudioKey && audioStatus === 'playing';

  const handleTogglePracticeTimer = () => {
    if (isFinished) {
      setSecondsLeft(60);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  return (
    <div className="space-y-4">
      {/* Top White Card: Viewed Words List */}
      <section
        aria-label="Palavras vistas para treinamento"
        className="bg-white rounded-3xl shadow-sm p-6 sm:p-7"
      >
        <h2 className="text-2xl sm:text-3xl font-bold text-[#1E2329] leading-tight">
          Treinar com as palavras que viste
        </h2>
        <p className="text-base text-slate-500 mt-1 mb-5 tabular-nums">
          Viste {viewedWords.length} {viewedWords.length === 1 ? 'palavra' : 'palavras'}
        </p>

        <ul className="space-y-3">
          {practiceWords.map((item) => {
            const audioKey = `train-word-${item.id}`;
            const isLoading = activeAudioKey === audioKey && audioStatus === 'loading';
            const isPlaying = activeAudioKey === audioKey && audioStatus === 'playing';

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-[#1E2329] truncate">
                    {item.word}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSpeak(
                      buildWordSpeechText(item.word, item.meaning, item.example),
                      'word_full',
                      audioKey
                    )
                  }
                  aria-label={
                    isPlaying
                      ? `Parar áudio de ${item.word}`
                      : `Ouvir ${item.word}, significado e exemplo`
                  }
                  className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors ${
                    isPlaying || isLoading
                      ? 'bg-[#008055] text-white'
                      : 'text-slate-400 hover:text-[#008055] hover:bg-[#E8F5EC]'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isPlaying ? (
                    <Square className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bottom Soft Mint Card: Discurso de 1 minuto */}
      <section
        aria-label="Discurso de 1 minuto"
        className="bg-[#D8F0D2] rounded-3xl shadow-sm p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-6 h-6 text-[#005C3B] shrink-0" />
            <h3 className="text-xl font-bold text-[#005C3B]">
              Discurso de 1 minuto
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSpeak(fullSpeechText, 'speech', speechAudioKey)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                isSpeechPlaying || isSpeechLoading
                  ? 'bg-[#007D4F] text-white'
                  : 'bg-white/80 hover:bg-white text-[#005C3B]'
              }`}
            >
              {isSpeechLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isSpeechPlaying ? (
                <Square className="w-3 h-3 fill-current" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>
                {isSpeechLoading ? 'Gerando...' : isSpeechPlaying ? 'Parar' : 'Ouvir'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVariation((v) => v + 1)}
              aria-label="Gerar outro discurso"
              title="Outro discurso"
              className="min-h-[38px] min-w-[38px] rounded-xl bg-white/80 hover:bg-white text-[#005C3B] flex items-center justify-center transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 text-base sm:text-lg text-[#1E2329] leading-relaxed mb-6">
          {generated.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <button
          type="button"
          onClick={handleTogglePracticeTimer}
          className="w-full min-h-[56px] px-5 py-3.5 rounded-2xl bg-[#007D4F] hover:bg-[#006841] active:scale-[0.99] text-white font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2.5"
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          <span className="tabular-nums">
            {isRunning
              ? `Treinando (${formattedTime}) · Pausar`
              : isFinished
                ? 'Concluído! Treinar Novamente'
                : secondsLeft < 60
                  ? `Continuar Treino (${formattedTime})`
                  : 'Treinar em Voz Alta'}
          </span>
        </button>

        {/* Compact voice selector */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => onChangeVoice('female')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              voice === 'female'
                ? 'bg-[#007D4F] text-white'
                : 'bg-white/70 text-[#005C3B] hover:bg-white'
            }`}
          >
            Voz Feminina
          </button>
          <button
            type="button"
            onClick={() => onChangeVoice('male')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              voice === 'male'
                ? 'bg-[#007D4F] text-white'
                : 'bg-white/70 text-[#005C3B] hover:bg-white'
            }`}
          >
            Voz Masculina
          </button>
        </div>
      </section>
    </div>
  );
}
