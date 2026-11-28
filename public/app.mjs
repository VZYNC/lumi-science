import { advance, audioName, classify, createLesson } from './lesson.mjs';
import { topics } from './library.mjs';
import { interfaceText } from './interface.mjs';
import { canUseWhisper, decodeSpeech, openMicrophone } from './whisper.mjs';

const $ = id => document.getElementById(id);
const mic = $('mic');
const replay = $('replay');
const hint = $('hint');
const restart = $('restart');
const status = $('status');
const prompt = $('prompt');
const typing = $('typing');
const input = $('answer');
const reviewForm = $('transcript-review');
const reviewText = $('review-text');
const reviewAudio = $('review-audio');
const engineStatus = $('engine-status');
const steps = document.querySelectorAll('.steps li');
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const player = new Audio();
let language = 'ta';
let topic = 'evaporation';
let ui = interfaceText[language];
let content = topics[topic][language];
let lesson = createLesson(content.voice);
let mode = 'ready';
let activeRecognition;
let stopRecording;
const supportsWhisper = canUseWhisper();
let engine = supportsWhisper ? 'available' : 'unsupported';
let worker;
let loadTimeout;
let transcriptionTimeout;
let pendingRecording;
let recordingUrl;
let lastReply = content.voice.start;
const completed = new Set();
const languageButtons = [...document.querySelectorAll('[data-lang]')];
const topicButtons = Object.keys(topics).map(id => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'topic';
  button.dataset.topic = id;
  const image = document.createElement('span');
  image.className = 'topic-image';
  image.setAttribute('aria-hidden', 'true');
  const body = document.createElement('span');
  body.className = 'topic-body';
  const title = document.createElement('strong');
  const description = document.createElement('span');
  description.className = 'topic-description';
  const action = document.createElement('span');
  action.className = 'topic-action';
  body.append(title, description, action);
  button.append(image, body);
  button.addEventListener('click', () => {
    if (topic !== id) {
      topic = id;
      reset();
    }
    $('studio').scrollIntoView();
    $('title').focus({ preventScroll: true });
  });
  $('topics').append(button);
  return { id, button, title, description, action };
});

function render() {
  const done = lesson.stage === 'done';
  $('lesson-panel').dataset.mode = mode;
  const busy = !['ready', 'idle'].includes(mode);
  const engineState = engine === 'ready' && transcriptionTimeout ? 'transcribing' : engine;
  const unavailable = ['failed', 'unsupported'].includes(engine);
  const voiceAvailable = !unavailable;
  engineStatus.dataset.state = engineState;
  engineStatus.textContent = ui.engine[engineState];
  $('engine-note').textContent = { failed: ui.failureNote, unsupported: ui.unsupportedNote, browser: ui.fallbackNote }[engine] || ui.localNote;
  $('engine-actions').hidden = (!unavailable && !(engine === 'browser' && supportsWhisper)) || busy || done;
  $('retry-whisper').hidden = !supportsWhisper;
  $('enable-browser').hidden = !Recognition || engine === 'browser';
  reviewForm.hidden = mode !== 'review';
  mic.disabled = busy && mode !== 'listening';
  mic.hidden = done || mode === 'review' || (!voiceAvailable && !['ready', 'listening'].includes(mode));
  mic.textContent = ui[mode];
  replay.hidden = mode === 'ready';
  replay.disabled = busy;
  hint.hidden = done || mode === 'ready';
  hint.disabled = busy;
  restart.hidden = mode === 'ready';
  restart.disabled = busy;
  input.disabled = busy;
  typing.querySelector('button').disabled = busy;
  if (done) typing.hidden = true;
  $('result').hidden = !done;
  $('result').textContent = ui.outcomes[lesson.outcome] || '';
  $('takeaway').hidden = !done;
  $('takeaway').textContent = content.takeaway;
  $('progress').textContent = ui.progress(completed.size);
  languageButtons.forEach(button => {
    button.disabled = busy;
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  });
  for (const item of topicButtons) {
    item.button.disabled = busy;
    item.button.setAttribute('aria-pressed', String(item.id === topic));
    item.title.textContent = topics[item.id][language].title;
    item.description.textContent = topics[item.id][language].subtitle;
    item.action.textContent = completed.has(item.id) ? ui.site.finishedTopic : ui.site.selectTopic;
    item.button.classList.toggle('complete', completed.has(item.id));
  }
  const current = { predict: 0, explore: 1, check: 2 }[lesson.stage];
  steps.forEach((step, index) => {
    if (index === current) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}

function setMode(next, message = '') {
  mode = next;
  status.textContent = message;
  render();
}

function speak(text) {
  lastReply = text;
  prompt.textContent = text;
  setMode('speaking', ui.speaking);
  const playbackError = ui.playbackError;
  let finished = false;
  function finish(message) {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    player.onended = null;
    player.onerror = null;
    setMode('idle', message);
  }
  const timeout = setTimeout(() => {
    player.pause();
    finish(playbackError);
  }, 25000);
  player.onended = () => finish('');
  player.onerror = () => finish(playbackError);
  player.src = `/audio/${audioName(text)}`;
  player.play().catch(() => finish(playbackError));
}

function submit(category, transcript = '') {
  clearRecording();
  $('transcript').textContent = transcript;
  $('heard').hidden = !transcript;
  const turn = advance(lesson, category, content.voice);
  lesson = turn.state;
  if (lesson.stage === 'done') completed.add(topic);
  speak(turn.speech);
}

function clearRecording() {
  pendingRecording = undefined;
  if (!recordingUrl) return;
  reviewAudio.pause();
  reviewAudio.removeAttribute('src');
  reviewAudio.load();
  reviewAudio.hidden = true;
  URL.revokeObjectURL(recordingUrl);
  recordingUrl = undefined;
}

function reviewTranscript(text, source) {
  const answer = text.trim();
  const category = classify(answer, topic);
  if (['repeat', 'simplify', 'hint', 'unclear'].includes(category)) {
    submit(category, answer);
    return;
  }
  $('review-label').textContent = source === 'whisper' ? ui.reviewWhisper : ui.reviewBrowser;
  reviewText.value = answer;
  if (source === 'whisper' && pendingRecording) {
    recordingUrl = URL.createObjectURL(pendingRecording);
    reviewAudio.src = recordingUrl;
    reviewAudio.hidden = false;
    pendingRecording = undefined;
  }
  $('heard').hidden = true;
  setMode('review');
  $('confirm-transcript').focus({ preventScroll: true });
}

function whisperFailed() {
  clearRecording();
  clearTimeout(loadTimeout);
  clearTimeout(transcriptionTimeout);
  transcriptionTimeout = undefined;
  worker?.terminate();
  worker = undefined;
  engine = 'failed';
  if (mode === 'thinking') {
    typing.hidden = false;
    setMode('idle');
  } else {
    render();
  }
}

function loadWhisper() {
  if (!supportsWhisper || worker || engine === 'browser') return;
  engine = 'loading';
  render();
  try {
    worker = new Worker(new URL('./whisper-worker.mjs', import.meta.url), { type: 'module' });
    worker.onerror = whisperFailed;
    worker.onmessage = ({ data }) => {
      if (data.type === 'ready') {
        clearTimeout(loadTimeout);
        engine = 'ready';
        if (transcriptionTimeout) status.textContent = ui.understand;
        render();
      } else if (data.type === 'error') {
        whisperFailed();
      } else if (data.type === 'transcript') {
        clearTimeout(transcriptionTimeout);
        transcriptionTimeout = undefined;
        reviewTranscript(data.text, 'whisper');
      }
    };
    loadTimeout = setTimeout(whisperFailed, 120000);
    worker.postMessage({ type: 'load' });
  } catch {
    whisperFailed();
  }
}

async function transcribeRecording(recording) {
  setMode('thinking', engine === 'ready' ? ui.understand : ui.loading);
  stopRecording = undefined;
  try {
    const samples = await decodeSpeech(recording);
    if (!samples) {
      submit('unclear');
      return;
    }
    if (!worker) {
      whisperFailed();
      return;
    }
    pendingRecording = recording;
    transcriptionTimeout = setTimeout(whisperFailed, 90000);
    worker.postMessage({ type: 'transcribe', samples, language }, [samples.buffer]);
    render();
  } catch {
    submit('unclear');
  }
}

async function startWhisperListening() {
  setMode('thinking', ui.openMic);
  try {
    await openMicrophone(stop => {
      stopRecording = stop;
      setMode('listening', ui.listen);
    }, transcribeRecording, () => {
      stopRecording = undefined;
      typing.hidden = false;
      setMode('idle', ui.recordError);
    });
  } catch (error) {
    typing.hidden = false;
    setMode('idle', ui.errors[error.name === 'NotAllowedError' ? 'not-allowed' : 'audio-capture']);
  }
}

function startListening() {
  const recognition = new Recognition();
  activeRecognition = recognition;
  recognition.lang = language === 'en' ? 'en-IN' : 'ta-IN';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;
  let result;
  let error;
  const timer = setTimeout(() => {
    error = 'no-speech';
    recognition.abort();
  }, 18000);
  recognition.onstart = () => setMode('listening', ui.listen);
  recognition.onresult = event => { result = Array.from(event.results[event.resultIndex]); };
  recognition.onerror = event => { error ||= event.error; };
  recognition.onend = () => {
    clearTimeout(timer);
    activeRecognition = undefined;
    if (error && error !== 'no-speech') {
      typing.hidden = false;
      setMode('idle', ui.errors[error] || ui.recordError);
      return;
    }
    if (!result?.length) {
      submit('unclear');
      return;
    }
    reviewTranscript(result[0].transcript, 'browser');
  };
  setMode('thinking', ui.openMic);
  try {
    recognition.start();
  } catch {
    clearTimeout(timer);
    activeRecognition = undefined;
    typing.hidden = false;
    setMode('idle', ui.errors['audio-capture']);
  }
}

function startVoiceInput() {
  if (engine === 'browser' && Recognition) startListening();
  else if (engine === 'loading' || engine === 'ready') startWhisperListening();
}

mic.addEventListener('click', () => {
  if (mode === 'ready') {
    typing.hidden = false;
    speak(content.voice.start);
    if (engine === 'available') loadWhisper();
  } else if (mode === 'listening') {
    setMode('thinking', ui.thinking);
    if (stopRecording) stopRecording();
    else activeRecognition?.stop();
  } else if (mode === 'idle') {
    startVoiceInput();
  }
});

$('retry-whisper').addEventListener('click', () => {
  engine = 'available';
  loadWhisper();
});
$('enable-browser').addEventListener('click', () => {
  if (!Recognition) return;
  engine = 'browser';
  setMode(mode);
  mic.focus();
});

reviewForm.addEventListener('submit', event => {
  event.preventDefault();
  if (mode !== 'review') return;
  const answer = reviewText.value.trim();
  if (!answer) return;
  reviewText.value = '';
  submit(classify(answer, topic), answer);
});

$('redo-transcript').addEventListener('click', () => {
  reviewText.value = '';
  clearRecording();
  setMode('idle');
  startVoiceInput();
});

replay.addEventListener('click', () => speak(lastReply));
hint.addEventListener('click', () => submit('hint'));
restart.addEventListener('click', () => {
  reset();
  mic.focus();
});

function reset() {
  clearRecording();
  ui = interfaceText[language];
  content = topics[topic][language];
  lesson = createLesson(content.voice);
  lastReply = content.voice.start;
  document.documentElement.lang = language;
  document.title = `Lumi · ${content.title}`;
  $('title').textContent = content.title;
  $('subtitle').textContent = content.subtitle;
  for (const element of document.querySelectorAll('[data-copy]')) {
    element.textContent = ui.site[element.dataset.copy];
  }
  $('heard-label').textContent = ui.heard;
  $('type-label').textContent = ui.type;
  $('send').textContent = ui.send;
  $('retry-whisper').textContent = ui.retryWhisper;
  $('enable-browser').textContent = ui.browserVoice;
  $('review-note').textContent = ui.reviewNote;
  $('confirm-transcript').textContent = ui.confirm;
  $('redo-transcript').textContent = ui.recordAgain;
  reviewAudio.setAttribute('aria-label', ui.recording);
  $('footnote').textContent = ui.footnote;
  replay.textContent = ui.replay;
  hint.textContent = ui.hint;
  restart.textContent = ui.restart;
  input.setAttribute('aria-label', ui.answer);
  document.querySelector('.steps').setAttribute('aria-label', ui.stepsLabel);
  steps.forEach((step, i) => { step.textContent = ui.steps[i]; });
  prompt.textContent = content.voice.start;
  $('heard').hidden = true;
  $('transcript').textContent = '';
  input.value = '';
  reviewText.value = '';
  typing.hidden = true;
  typing.open = false;
  setMode('ready');
}

for (const button of languageButtons) {
  button.addEventListener('click', () => {
    if (language === button.dataset.lang) return;
    language = button.dataset.lang;
    reset();
  });
}

$('answer-form').addEventListener('submit', event => {
  event.preventDefault();
  if (mode !== 'idle' || lesson.stage === 'done') return;
  const answer = input.value.trim();
  if (!answer) return;
  input.value = '';
  submit(classify(answer, topic), answer);
});

reset();
