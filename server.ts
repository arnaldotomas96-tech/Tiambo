import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Gemini TTS requires v1beta on @google/genai >= 3.0.0
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type SpeechMode = 'word' | 'word_full' | 'sentence' | 'speech';
type VoiceChoice = 'female' | 'male';

const VOICE_MAP: Record<VoiceChoice, string> = {
  female: 'Kore',
  male: 'Charon',
};

const STYLE_MAP: Record<SpeechMode, string> = {
  word: 'Em português do Brasil natural, pronuncie a palavra com clareza, entonação firme e pausada de orador.',
  word_full:
    'Em português do Brasil natural, claro e pausado de orador, leia a palavra, depois diga o significado e o exemplo com pausas naturais entre cada parte.',
  sentence:
    'Em português do Brasil natural e expressivo de orador, leia a frase com boa dicção, ritmo agradável e pausa natural.',
  speech:
    'Em português do Brasil natural, envolvente e pausado de orador em palco, leia o discurso com entonação segura e pausas claras.',
};

const MAX_CACHE_ENTRIES = 250;
const audioCache = new Map<string, Buffer>();

function pcm16ToWavBuffer(pcmBuffer: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function getCachedAudio(key: string): Buffer | undefined {
  const hit = audioCache.get(key);
  if (!hit) return undefined;
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit;
}

function setCachedAudio(key: string, value: Buffer): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, value);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const rawMode = req.body?.mode;
    const rawVoice = req.body?.voice;

    if (!rawText) {
      res.status(400).json({ error: 'Texto para leitura é obrigatório.' });
      return;
    }

    if (rawText.length > 2500) {
      res.status(400).json({ error: 'Texto muito longo para leitura.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Chave da API Gemini não configurada. Verifique Settings > Secrets.',
      });
      return;
    }

    const mode: SpeechMode =
      rawMode === 'word' || rawMode === 'word_full' || rawMode === 'sentence' || rawMode === 'speech'
        ? rawMode
        : 'sentence';

    const voice: VoiceChoice = rawVoice === 'male' ? 'male' : 'female';
    const voiceName = VOICE_MAP[voice];
    const cacheKey = `${voice}:${mode}:${rawText}`;

    const cached = getCachedAudio(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
      return;
    }

    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: rawText,
                speechMetadata: { style: STYLE_MAP[mode] },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      });

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = inlineData?.data;

      if (!base64Audio) {
        res.status(500).json({ error: 'Não foi possível gerar o áudio agora.' });
        return;
      }

      const rawBytes = Buffer.from(base64Audio, 'base64');
      const mimeType = inlineData?.mimeType || '';
      const wavBuffer = mimeType.toLowerCase().includes('wav')
        ? rawBytes
        : pcm16ToWavBuffer(rawBytes, 24000, 1);

      setCachedAudio(cacheKey, wavBuffer);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (error: unknown) {
      const err = error as { status?: number; statusCode?: number; cause?: { statusCode?: number } };
      const status = err?.status || err?.statusCode || err?.cause?.statusCode || 500;

      if (status === 401 || status === 403 || status === 400) {
        res.status(status).json({
          error: 'Verifique a chave da API Gemini em Settings > Secrets.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          error: 'Muitas solicitações de áudio seguidas. Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Não foi possível gerar a voz humana agora. Tente novamente.',
      });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
