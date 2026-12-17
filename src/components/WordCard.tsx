import { Heart, Loader2, Square, Volume2 } from 'lucide-react';
import type { VocabWord } from '../data/vocabulary';
import type { AudioPlaybackStatus } from '../hooks/useNaturalSpeech';
import { buildWordSpeechText, type SpeechMode } from '../utils/speech';

interface WordCardProps {
  word: VocabWord;
  totalWords: number;
  isFavorite: boolean;
  activeAudioKey: string | null;
  audioStatus: AudioPlaybackStatus;
  onSpeak: (text: string, mode: SpeechMode, key: string) => void;
  onToggleFavorite: (wordId: string) => void;
}

export function WordCard({
  word,
  totalWords,
  isFavorite,
  activeAudioKey,
  audioStatus,
  onSpeak,
  onToggleFavorite,
}: WordCardProps) {
  const fullSpeechText = buildWordSpeechText(word.word, word.meaning, word.example);
  const fullAudioKey = `word-full-${word.id}`;
  const isLoading = activeAudioKey === fullAudioKey && audioStatus === 'loading';
  const isPlaying = activeAudioKey === fullAudioKey && audioStatus === 'playing';

  return (
    <section
      aria-label={`Palavra ${word.index + 1} de ${totalWords}: ${word.word}`}
      className="bg-white rounded-3xl shadow-sm p-6 sm:p-9"
    >
      {/* Top row: Word + Voice + Heart */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#1E2329] tracking-tight leading-tight">
          {word.word}
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSpeak(fullSpeechText, 'word_full', fullAudioKey)}
            aria-label={
              isPlaying
                ? `Parar leitura de ${word.word}`
                : `Ouvir ${word.word}, significado e exemplo`
            }
            title="Ouvir palavra, significado e exemplo"
            className={`min-h-[44px] px-3.5 rounded-xl transition-all active:scale-[0.97] inline-flex items-center justify-center gap-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008055] ${
              isPlaying || isLoading
                ? 'bg-[#008055] text-white'
                : 'bg-[#E8F5EC] text-[#007D4F] hover:bg-[#d7eedf]'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>{isLoading ? 'Gerando...' : isPlaying ? 'Parar' : 'Ouvir'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(word.id)}
            aria-label={
              isFavorite ? `Remover ${word.word} dos favoritos` : `Guardar ${word.word} nos favoritos`
            }
            aria-pressed={isFavorite}
            title={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-50 hover:bg-slate-100 transition-all active:scale-[0.97] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008055]"
          >
            <Heart
              className={`w-6 h-6 transition-colors ${
                isFavorite ? 'fill-[#E53935] text-[#E53935]' : 'text-slate-400'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Significado */}
      <div className="mb-5">
        <p className="text-sm sm:text-base text-slate-500 font-medium mb-1">
          Significado:
        </p>
        <p className="text-lg sm:text-xl text-[#1E2329] leading-relaxed">
          {word.meaning}
        </p>
      </div>

      {/* Exemplo */}
      <div>
        <p className="text-sm sm:text-base text-slate-500 font-medium mb-1">
          Exemplo:
        </p>
        <p className="text-lg sm:text-xl italic text-[#1E2329] leading-relaxed">
          {word.example}
        </p>
      </div>
    </section>
  );
}
