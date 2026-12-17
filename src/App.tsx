import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Heart,
  Mic,
  X,
} from 'lucide-react';
import { ALL_WORDS } from './data/vocabulary';
import { useOratorProgress } from './hooks/useOratorProgress';
import { useNaturalSpeech } from './hooks/useNaturalSpeech';
import { WordCard } from './components/WordCard';
import { SpeechPractice } from './components/SpeechPractice';
import { DictionaryView } from './components/DictionaryView';
import { FavoritesView } from './components/FavoritesView';

type ScreenView = 'word' | 'training' | 'favorites' | 'dictionary';

export default function App() {
  const {
    currentIndex,
    viewedIds,
    favoriteIds,
    goToNextWord,
    goToPrevWord,
    jumpToWord,
    toggleFavorite,
  } = useOratorProgress();

  const {
    activeKey: activeAudioKey,
    status: audioStatus,
    error: audioError,
    voice,
    setVoice,
    speak,
    stop: stopAudio,
    clearError: clearAudioError,
  } = useNaturalSpeech();

  const [screen, setScreen] = useState<ScreenView>('word');

  const viewedSet = useMemo(() => new Set(viewedIds), [viewedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const viewedWords = useMemo(
    () => ALL_WORDS.filter((w) => viewedSet.has(w.id)),
    [viewedSet]
  );

  const currentWord = ALL_WORDS[currentIndex] ?? ALL_WORDS[0];

  const handleNextWord = () => {
    stopAudio();
    goToNextWord();
  };

  const handleBackAction = () => {
    stopAudio();
    if (screen !== 'word') {
      setScreen('word');
      return;
    }
    if (currentIndex > 0) {
      goToPrevWord();
    }
  };

  const handleJumpToWord = (index: number) => {
    stopAudio();
    jumpToWord(index);
    setScreen('word');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canGoBack = screen !== 'word' || currentIndex > 0;

  return (
    <div className="min-h-screen doodle-canvas text-[#1E2329] flex flex-col">
      {/* Emerald Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#008055] text-white shadow-sm">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBackAction}
              disabled={!canGoBack}
              aria-label={screen === 'word' ? 'Palavra anterior' : 'Voltar para palavra'}
              className="min-h-[44px] min-w-[44px] -ml-2 rounded-full hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate flex items-center gap-2">
              {screen === 'favorites' && (
                <Heart className="w-6 h-6 fill-[#FF5A5F] text-[#FF5A5F] shrink-0" />
              )}
              <span className="truncate">
                {screen === 'word' && 'Vocabulário do Orador'}
                {screen === 'training' && 'Treinamento'}
                {screen === 'favorites' && 'Favoritos'}
                {screen === 'dictionary' && 'Dicionário do Orador'}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setScreen((prev) => (prev === 'dictionary' ? 'word' : 'dictionary'));
              }}
              aria-label="Abrir Dicionário do Orador"
              title="Dicionário do Orador"
              className={`min-h-[44px] px-3 rounded-xl inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                screen === 'dictionary' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span className="hidden sm:inline">Dicionário</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 py-6 sm:py-8">
        {audioError && (
          <div
            role="alert"
            className="mb-4 bg-white border border-rose-200 text-rose-900 rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
              <span>{audioError}</span>
            </div>
            <button
              type="button"
              onClick={clearAudioError}
              aria-label="Fechar aviso de áudio"
              className="min-h-[32px] min-w-[32px] rounded-lg hover:bg-rose-50 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {screen === 'word' && currentWord && (
          <div className="space-y-5">
            <WordCard
              word={currentWord}
              totalWords={ALL_WORDS.length}
              isFavorite={favoriteSet.has(currentWord.id)}
              activeAudioKey={activeAudioKey}
              audioStatus={audioStatus}
              onSpeak={speak}
              onToggleFavorite={toggleFavorite}
            />

            {/* Primary Big Green CTA: Próximo > */}
            <button
              type="button"
              onClick={handleNextWord}
              className="w-full min-h-[60px] px-6 py-4 rounded-2xl bg-[#008055] hover:bg-[#006B47] active:scale-[0.99] text-white font-bold text-2xl shadow-sm transition-all flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008055]"
            >
              <span>Próximo</span>
              <ChevronRight className="w-7 h-7 stroke-[2.75]" />
            </button>

            {/* Secondary Side-by-Side Buttons: Treinamento & Favoritos */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setScreen('training');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[52px] px-4 py-3 rounded-xl bg-[#67B882] hover:bg-[#57AA73] active:scale-[0.99] text-white font-bold text-base sm:text-lg shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Mic className="w-5 h-5 shrink-0" />
                <span>Treinamento</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setScreen('favorites');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[52px] px-4 py-3 rounded-xl bg-[#67B882] hover:bg-[#57AA73] active:scale-[0.99] text-white font-bold text-base sm:text-lg shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Heart className="w-5 h-5 fill-white text-white shrink-0" />
                <span>Favoritos</span>
              </button>
            </div>

            {/* Subtle Voice Selector & Word Counter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 px-1 text-xs font-medium text-slate-600">
              <span className="tabular-nums">
                Palavra {currentWord.index + 1} de {ALL_WORDS.length}
              </span>
              <div className="inline-flex items-center gap-1.5">
                <span>Voz:</span>
                <button
                  type="button"
                  onClick={() => setVoice('female')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    voice === 'female'
                      ? 'bg-[#008055] text-white'
                      : 'bg-white/80 text-slate-700 hover:bg-white'
                  }`}
                >
                  Feminina
                </button>
                <button
                  type="button"
                  onClick={() => setVoice('male')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    voice === 'male'
                      ? 'bg-[#008055] text-white'
                      : 'bg-white/80 text-slate-700 hover:bg-white'
                  }`}
                >
                  Masculina
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === 'training' && (
          <SpeechPractice
            viewedWords={viewedWords}
            activeAudioKey={activeAudioKey}
            audioStatus={audioStatus}
            voice={voice}
            onChangeVoice={setVoice}
            onSpeak={speak}
          />
        )}

        {screen === 'favorites' && (
          <FavoritesView
            favoriteIds={favoriteIds}
            activeAudioKey={activeAudioKey}
            audioStatus={audioStatus}
            onSpeak={speak}
            onToggleFavorite={toggleFavorite}
            onBack={() => {
              stopAudio();
              setScreen('word');
            }}
            onJumpToWord={handleJumpToWord}
          />
        )}

        {screen === 'dictionary' && (
          <DictionaryView
            viewedIds={viewedIds}
            favoriteIds={favoriteIds}
            activeAudioKey={activeAudioKey}
            audioStatus={audioStatus}
            onSpeak={speak}
            onToggleFavorite={toggleFavorite}
            onJumpToWord={handleJumpToWord}
            onBack={() => {
              stopAudio();
              setScreen('word');
            }}
          />
        )}
      </main>
    </div>
  );
}
