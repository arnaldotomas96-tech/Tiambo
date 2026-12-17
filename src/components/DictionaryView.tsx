import { useMemo, useState } from 'react';
import { BookOpen, Heart, Loader2, Search, Square, Volume2, X } from 'lucide-react';
import { ALL_WORDS, type VocabWord } from '../data/vocabulary';
import type { AudioPlaybackStatus } from '../hooks/useNaturalSpeech';
import { buildWordSpeechText, type SpeechMode } from '../utils/speech';

interface DictionaryViewProps {
  viewedIds: string[];
  favoriteIds: string[];
  activeAudioKey: string | null;
  audioStatus: AudioPlaybackStatus;
  onSpeak: (text: string, mode: SpeechMode, key: string) => void;
  onToggleFavorite: (wordId: string) => void;
  onJumpToWord: (index: number) => void;
  onBack: () => void;
}

type DictionaryScope = 'viewed' | 'all';

const PAGE_SIZE = 60;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function DictionaryView({
  viewedIds,
  favoriteIds,
  activeAudioKey,
  audioStatus,
  onSpeak,
  onToggleFavorite,
  onJumpToWord,
  onBack,
}: DictionaryViewProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<DictionaryScope>('viewed');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const viewedSet = useMemo(() => new Set(viewedIds), [viewedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const filteredWords = useMemo(() => {
    const baseList: VocabWord[] =
      scope === 'viewed' ? ALL_WORDS.filter((w) => viewedSet.has(w.id)) : ALL_WORDS;

    const cleanQuery = normalizeText(query.trim());
    if (!cleanQuery) return baseList;

    return baseList.filter(
      (item) =>
        normalizeText(item.word).includes(cleanQuery) ||
        normalizeText(item.meaning).includes(cleanQuery) ||
        normalizeText(item.example).includes(cleanQuery)
    );
  }, [scope, viewedSet, query]);

  const allMatchesCount = useMemo(() => {
    const cleanQuery = normalizeText(query.trim());
    if (!cleanQuery) return ALL_WORDS.length;
    return ALL_WORDS.filter(
      (item) =>
        normalizeText(item.word).includes(cleanQuery) ||
        normalizeText(item.meaning).includes(cleanQuery) ||
        normalizeText(item.example).includes(cleanQuery)
    ).length;
  }, [query]);

  const visibleWords = useMemo(
    () => filteredWords.slice(0, visibleCount),
    [filteredWords, visibleCount]
  );

  const handleScopeChange = (next: DictionaryScope) => {
    setScope(next);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="space-y-4">
      {/* Scope Segmented Switch */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-white/80 rounded-2xl shadow-sm">
          <button
            type="button"
            onClick={() => handleScopeChange('viewed')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
              scope === 'viewed'
                ? 'bg-[#008055] text-white'
                : 'text-slate-700 hover:text-[#1E2329]'
            }`}
          >
            Aprendidas ({viewedIds.length})
          </button>
          <button
            type="button"
            onClick={() => handleScopeChange('all')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
              scope === 'all'
                ? 'bg-[#008055] text-white'
                : 'text-slate-700 hover:text-[#1E2329]'
            }`}
          >
            Todas ({ALL_WORDS.length})
          </button>
        </div>
      </div>

      {/* Top Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Pesquisar palavra (ex: imprescindível, persuasão)..."
          aria-label="Pesquisar no Dicionário do Orador"
          className="w-full min-h-[52px] pl-12 pr-12 py-3 bg-white rounded-2xl shadow-sm text-base text-[#1E2329] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#008055]/30 transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar pesquisa"
            className="min-h-[40px] min-w-[40px] absolute right-2 top-1/2 -translate-y-1/2 rounded-xl text-slate-400 hover:text-[#1E2329] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Empty States or List */}
      {filteredWords.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center">
          <BookOpen className="w-10 h-10 text-[#008055] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#1E2329] mb-1">
            Nenhuma palavra encontrada para “{query}”
          </h3>
          <p className="text-slate-600 text-base mb-4">
            {scope === 'viewed' && allMatchesCount > 0
              ? `Encontramos ${allMatchesCount} resultado(s) no acervo completo de ${ALL_WORDS.length} palavras.`
              : 'Tente buscar por outro termo ou limpe o campo de pesquisa.'}
          </p>
          {scope === 'viewed' && allMatchesCount > 0 && (
            <button
              type="button"
              onClick={() => handleScopeChange('all')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#008055] text-white font-bold text-sm hover:bg-[#006B47] transition-colors"
            >
              Mostrar em todas as palavras ({allMatchesCount})
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3.5">
            {visibleWords.map((item) => {
              const isFav = favoriteSet.has(item.id);
              const audioKey = `dict-full-${item.id}`;
              const isLoading = activeAudioKey === audioKey && audioStatus === 'loading';
              const isPlaying = activeAudioKey === audioKey && audioStatus === 'playing';

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-3xl shadow-sm p-5 sm:p-6 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onJumpToWord(item.index)}
                      className="text-left group"
                    >
                      <h3 className="text-2xl font-bold text-[#1E2329] group-hover:text-[#008055] transition-colors">
                        {item.word}
                      </h3>
                    </button>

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
                        aria-label={
                          isFav ? `Remover ${item.word} dos favoritos` : `Favoritar ${item.word}`
                        }
                        aria-pressed={isFav}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-rose-50 transition-colors"
                      >
                        <Heart
                          className={`w-6 h-6 ${
                            isFav ? 'fill-[#E53935] text-[#E53935]' : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <p className="text-base text-slate-700 leading-snug">{item.meaning}</p>
                  <p className="text-sm sm:text-base italic text-slate-600 leading-snug">
                    {item.example}
                  </p>
                </article>
              );
            })}
          </div>

          {filteredWords.length > visibleCount && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-white hover:bg-slate-50 text-[#1E2329] font-semibold text-sm shadow-sm transition-colors"
              >
                Carregar mais palavras ({filteredWords.length - visibleCount} restantes)
              </button>
            </div>
          )}
        </>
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
