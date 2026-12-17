import { useCallback, useEffect, useState } from 'react';
import { ALL_WORDS } from '../data/vocabulary';

const STORAGE_KEY = 'vocabulario_orador_v2';

interface StoredState {
  currentIndex: number;
  viewedIds: string[];
  favoriteIds: string[];
}

const DEFAULT_STATE: StoredState = {
  currentIndex: 0,
  viewedIds: ALL_WORDS[0] ? [ALL_WORDS[0].id] : [],
  favoriteIds: [],
};

function loadState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const currentIndex =
      typeof parsed.currentIndex === 'number' &&
      parsed.currentIndex >= 0 &&
      parsed.currentIndex < ALL_WORDS.length
        ? parsed.currentIndex
        : 0;

    const currentWordId = ALL_WORDS[currentIndex]?.id;
    const viewedRaw = Array.isArray(parsed.viewedIds) ? parsed.viewedIds : [];
    const viewedSet = new Set(viewedRaw);
    if (currentWordId) viewedSet.add(currentWordId);

    return {
      currentIndex,
      viewedIds: Array.from(viewedSet),
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useOratorProgress() {
  const [state, setState] = useState<StoredState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const goToNextWord = useCallback(() => {
    setState((prev) => {
      const nextIndex = (prev.currentIndex + 1) % ALL_WORDS.length;
      const currentWord = ALL_WORDS[prev.currentIndex];
      const nextWord = ALL_WORDS[nextIndex];
      const nextViewed = [...prev.viewedIds];

      if (currentWord && !nextViewed.includes(currentWord.id)) {
        nextViewed.push(currentWord.id);
      }
      if (nextWord && !nextViewed.includes(nextWord.id)) {
        nextViewed.push(nextWord.id);
      }

      return {
        ...prev,
        currentIndex: nextIndex,
        viewedIds: nextViewed,
      };
    });
  }, []);

  const goToPrevWord = useCallback(() => {
    setState((prev) => {
      const prevIndex = prev.currentIndex > 0 ? prev.currentIndex - 1 : 0;
      return {
        ...prev,
        currentIndex: prevIndex,
      };
    });
  }, []);

  const jumpToWord = useCallback((index: number) => {
    const safeIndex = Math.max(0, Math.min(ALL_WORDS.length - 1, index));
    const targetWord = ALL_WORDS[safeIndex];
    setState((prev) => {
      const nextViewed =
        targetWord && !prev.viewedIds.includes(targetWord.id)
          ? [...prev.viewedIds, targetWord.id]
          : prev.viewedIds;
      return {
        ...prev,
        currentIndex: safeIndex,
        viewedIds: nextViewed,
      };
    });
  }, []);

  const toggleFavorite = useCallback((wordId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(wordId);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== wordId)
          : [...prev.favoriteIds, wordId],
      };
    });
  }, []);

  const resetViewedSession = useCallback(() => {
    setState((prev) => {
      const currentWord = ALL_WORDS[prev.currentIndex];
      return {
        ...prev,
        viewedIds: currentWord ? [currentWord.id] : [],
      };
    });
  }, []);

  return {
    currentIndex: state.currentIndex,
    viewedIds: state.viewedIds,
    favoriteIds: state.favoriteIds,
    goToNextWord,
    goToPrevWord,
    jumpToWord,
    toggleFavorite,
    resetViewedSession,
  };
}
