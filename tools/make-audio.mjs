import { mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createEspeak, encodeWav } from '../.lumi-audio-build/node_modules/@spelling-creator/spellophone/dist/node.js';
import { advance, audioName, createLesson } from '../public/lesson.mjs';
import { topics } from '../public/library.mjs';

const categories = ['repeat', 'simplify', 'hint', 'unclear', 'off-topic', 'yes-no', 'partial', 'unsure', 'understood'];
const replies = new Map();
for (const [topic, localized] of Object.entries(topics)) {
  for (const language of ['ta', 'en']) {
    const { voice } = localized[language];
    const seen = new Set();
    const pending = [createLesson(voice)];
    const inputs = voice.towel ? [...categories, 'sunlight'] : categories;
    replies.set(voice.start, language);
    while (pending.length) {
      const state = pending.pop();
      const key = JSON.stringify({ ...state, unclear: Math.min(state.unclear, 1) });
      if (seen.has(key)) continue;
      seen.add(key);
      for (const category of inputs) {
        const turn = advance(state, category, voice);
        if (!turn.speech) throw new Error(`Missing reply for ${topic}/${language}/${category}`);
        replies.set(turn.speech, language);
        if (turn.state.stage !== 'done') pending.push(turn.state);
      }
    }
  }
}

const directory = new URL('../public/audio/', import.meta.url);
await mkdir(directory, { recursive: true });
const engine = await createEspeak({ languages: ['ta', 'en'] });
for (const [text, language] of replies) {
  const { samples, sampleRate } = engine.synthesize(text, { voice: language });
  if (!samples.length) throw new Error(`No audio for ${text}`);
  const wav = encodeWav(samples, sampleRate);
  const output = fileURLToPath(new URL(audioName(text), directory));
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'wav', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '48k', output], { input: wav });
}
console.log(`Generated ${replies.size} Tamil and English replies.`);
