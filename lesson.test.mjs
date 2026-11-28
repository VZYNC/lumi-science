import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, classify, createLesson, lines } from './public/lesson.mjs';
import { topics } from './public/library.mjs';
import { prepareSpeech } from './public/whisper.mjs';

test('responds to the sunlight misconception before an independent check', () => {
  const first = advance(createLesson(), classify('வெயில் இல்லாமல் துணி காயாது'));
  assert.equal(first.speech, lines.towel);
  const next = advance(first.state, classify('தண்ணீர் நீராவியாகி காற்றுல கலந்துடுச்சு'));
  assert.equal(next.state.stage, 'check');
  const end = advance(next.state, classify('Water evaporate ஆகி air-ல கலந்துடுச்சு'));
  assert.equal(end.state.outcome, 'independent');
});

test('silence, replay and simplification preserve progress and do not use a hint', () => {
  const { state } = advance(createLesson(), 'understood');
  const retry = advance(state, 'unclear');
  assert.equal(retry.speech, lines.retry);
  assert.equal(advance(retry.state, 'unclear').speech, lines.quieter);
  assert.deepEqual(advance(retry.state, classify('மறுபடியும் சொல்லு')).state, retry.state);
  assert.equal(advance(retry.state, 'repeat').speech, lines.check);
  assert.deepEqual(advance(retry.state, classify('இன்னும் சுலபமா சொல்லு')).state, retry.state);
});

test('a hint changes the outcome, and a negated explanation does not pass', () => {
  const { state } = advance(createLesson(), 'understood');
  const hint = advance(state, classify('Water does not evaporate into the air'));
  assert.equal(hint.speech, lines.checkHint);
  assert.equal(advance(hint.state, 'understood').state.outcome, 'with-hint');
  assert.equal(advance(hint.state, 'partial').state.outcome, 'keep-practising');
});

test('both languages reach the independent result in each sample lesson', () => {
  const examples = [
    ['evaporation', 'ta', 'தண்ணீர் நீராவியாகி காற்றுல கலந்துடுச்சு'],
    ['evaporation', 'en', 'The water turns into vapour and mixes with the air'],
    ['shadows', 'ta', 'மரம் ஒளியை மறைக்கிறது'],
    ['shadows', 'en', 'The tree blocks light'],
    ['sound', 'ta', 'மேளத்தின் மேற்பரப்பு அதிர்கிறது'],
    ['sound', 'en', 'The drum surface vibrates'],
  ];
  for (const [topic, language, answer] of examples) {
    const { voice } = topics[topic][language];
    const first = advance(createLesson(voice), 'partial', voice);
    const check = advance(first.state, 'partial', voice);
    assert.match(check.speech, new RegExp(voice.check.replace(/[?]/g, '\\?')));
    const outcome = advance(check.state, classify(answer, topic), voice);
    assert.equal(outcome.state.outcome, 'independent', `${topic}/${language}`);
    const hinted = advance(check.state, classify('Give me a hint', topic), voice);
    assert.equal(advance(hinted.state, classify(answer, topic), voice).state.outcome, 'with-hint');
  }
});

test('quiet microphone input is amplified and isolated noise does not pass the recording gate', () => {
  const samples = new Float32Array(32000);
  samples.fill(0.008, 14000, 18000);
  const speech = prepareSpeech(samples);
  assert.ok(speech.length < samples.length);
  assert.ok(speech.some(value => value > 0.02));
  const click = new Float32Array(32000);
  click[14000] = 1;
  assert.equal(prepareSpeech(click), null);
});
