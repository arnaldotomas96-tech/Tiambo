import { Heart, Loader2, Square, Volume2 } from 'lucide-react';
import { ALL_WORDS } from '../data/vocabulary';
import type { AudioPlaybackStatus } from '../hooks/useNaturalSpeech';
import { buildWordSpeechText, type SpeechMode } from '../utils/speech';

interface FavoritesViewProps {
  favoriteIds: string[];
  activeAudioKey: string | null;
  audioStatus: AudioPlaybackStatus;
  onSpeak: (text: string, mode: SpeechMode, key: string) => void;
  onToggleFavorite: (wordId: string) => void;
  onBack: () => void;
  onJumpToWord: (index: number) => void;
}

export function FavoritesView({
  favoriteIds,
  activeAudioKey,
  audioStatus,
  onSpeak,
  onToggleFavorite,
  onBack,
  onJumpToWord,
}: FavoritesViewProps) {
  const favoriteSet = new Set(favoriteIds);
  const favorites = ALL_WORDS.filter((w) => favoriteSet.has(w.id));

  return (
    <div className="space-y-4">
      <p className="text-center text-sm sm:text-base font-medium text-slate-600">
        {favorites.length === 0
          ? 'Nenhuma palavra guardada ainda'
          : `${favorites.length} ${favorites.length === 1 ? 'palavra guardada' : 'palavras guardadas'}`}
      </p>

      {favorites.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-[#E53935] flex items-center justify-center mx-auto mb-3">
            <Heart className="w-6 h-6 fill-[#E53935]" />
          </div>
          <h2 className="text-xl font-bold text-[#1E2329] mb-1">
            Ainda sem favoritas
          </h2>
          <p className="text-slate-600 text-base">
            Toque no coração em qualquer palavra para guardá-la aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {favorites.map((item) => {
            const audioKey = `fav-full-${item.id}`;
            const isLoading = activeAudioKey === audioKey && audioStatus === 'loading';
            const isPlaying = activeAudioKey === audioKey && audioStatus === 'playing';

            return (
              <article
                key={item.id}
                className="bg-white rounded-3xl shadow-sm p-5 sm:p-6 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onJumpToWord(item.index)}
                    className="text-left group"
                  >
                    <h3 className="text-2xl font-bold text-[#1E2329] group-hover:text-[#008055] transition-colors">
                      {item.word}
                    </h3>
                  </button>
                  <p className="text-base text-slate-700 mt-1 leading-snug">
                    {item.meaning}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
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
                    className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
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
                      <Volume2 className="w-5 h-5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label={`Remover ${item.word} dos favoritos`}
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-rose-50 transition-colors"
                  >
                    <Heart className="w-7 h-7 fill-[#E53935] text-[#E53935]" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-[58px] px-6 py-3.5 rounded-2xl bg-[#008055] hover:bg-[#006B47] active:scale-[0.99] text-white font-bold text-xl shadow-sm transition-all flex items-center justify-center"
        >
          Voltar
        </button>
      </div>
    </div>
  );
}
