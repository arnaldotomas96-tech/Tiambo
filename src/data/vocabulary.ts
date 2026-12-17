import { BATCH_01, type RawWordEntry } from './chunks/batch01';
import { BATCH_02 } from './chunks/batch02';
import { BATCH_03 } from './chunks/batch03';
import { BATCH_04 } from './chunks/batch04';
import { BATCH_05 } from './chunks/batch05';
import { BATCH_06 } from './chunks/batch06';
import { BATCH_07 } from './chunks/batch07';
import { BATCH_08 } from './chunks/batch08';
import { BATCH_09 } from './chunks/batch09';
import { BATCH_10 } from './chunks/batch10';

export interface VocabWord {
  id: string;
  index: number;
  word: string;
  meaning: string;
  example: string;
}

const RAW_BATCHES: RawWordEntry[] = [
  ...BATCH_01,
  ...BATCH_02,
  ...BATCH_03,
  ...BATCH_04,
  ...BATCH_05,
  ...BATCH_06,
  ...BATCH_07,
  ...BATCH_08,
  ...BATCH_09,
  ...BATCH_10,
];

function buildUniqueVocabulary(): VocabWord[] {
  const seen = new Set<string>();
  const list: VocabWord[] = [];

  for (const [rawWord, rawMeaning, rawExample] of RAW_BATCHES) {
    const cleanWord = rawWord.trim();
    const key = cleanWord.toLowerCase();
    if (!cleanWord || seen.has(key)) continue;
    seen.add(key);
    list.push({
      id: `w-${list.length + 1}`,
      index: list.length,
      word: cleanWord,
      meaning: rawMeaning.trim(),
      example: rawExample.trim(),
    });
  }

  return list;
}

export const ALL_WORDS: VocabWord[] = buildUniqueVocabulary();
