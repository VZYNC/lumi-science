export const lines = {
  start: 'வணக்கம்! நான் லூமி. நிழலிலும் ஈரத் துணி காயுமா? ஏன் அப்படி நினைக்கிறாய்?',
  startSimple: 'வெயில் படாத இடத்தில் ஈரத் துணி காயுமா? ஏன்?',
  why: 'ஏன் அப்படி நினைக்கிறாய்? கொஞ்சம் விளக்க முடியுமா?',
  towel: 'வீட்டுக்குள்ளே ஃபேன் காற்றில் ஈரத் துணி காயுமே. அப்போ துணியிலிருந்த தண்ணீர் எங்கே போகுது?',
  air: 'துணியைச் சுற்றியிருக்கும் காற்றைப் பற்றி யோசிப்போம். துணியிலிருந்த தண்ணீர் எங்கே போயிருக்கும்?',
  retry: 'சரியா கேட்கல. இன்னொரு தடவை சொல்ல முடியுமா?',
  quieter: 'சரியா கேட்கல. கொஞ்சம் அமைதியான இடத்திலிருந்து மீண்டும் சொல்ல முடியுமா?',
  explain: 'துணியில் இருந்த தண்ணீர் நீராவியாகி காற்றில் கலக்குது. இதுதான் ஆவியாதல். இதுக்கு நேரடியான வெயில் தேவையில்லை.',
  check: 'வீட்டுக்குள்ளே ஈரமான தரை கொஞ்ச நேரத்துல காயுது. அந்தத் தண்ணீர் எங்கே போச்சு?',
  checkSimple: 'தரை காய்ந்ததும் அதிலிருந்த தண்ணீர் எங்கே போச்சு?',
  checkHint: 'காய்ந்த துணியை நினைச்சுப் பாரு. தரையிலிருந்த தண்ணீர் எதுவாக மாறி, எங்கே போயிருக்கும்?',
  finish: 'இன்னைக்கு ஆவியாதல் பற்றிப் பேசினோம். தண்ணீர் நீராவியாகி காற்றில் கலக்குது. என்னோட பேசியதற்கு நன்றி!',
  offTopic: 'இப்போ ஆவியாதல் பற்றிப் பேசலாம். ',
  correct: 'சரியா விளக்கினாய்! ',
};

export function audioName(text) {
  let hash = 2166136261;
  for (const character of text) hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  return `${(hash >>> 0).toString(16).padStart(8, '0')}.mp3`;
}

const repeat = /மறுபடி|மீண்டும் சொல்ல|repeat|say (it|that) again/i;
const simplify = /சுலபமா|எளிமையா|simpler|easier/i;
const hint = /குறிப்பு கொடு|குறிப்பு சொல்லு|\bhint\b/i;
const uncertainty = /தெரியல|தெரியாது|don.?t know|not sure/i;
const sunlight = /சூரிய|வெயில்|sunlight|\bsun\b/i;
const required = /வேணும்|வேண்டும்|தேவை|இல்லைனா|இல்லாம(?:ல்)?(?:\s+\S+){0,2}\s+காயாது|need|must|required|only|cannot|can't/i;
const optional = /தேவையில்ல|தேவை இல்லை|வேண்டாம்|இல்லாமலும்|வெயில்.*இல்லா.*காயும்|don.?t need|not needed|not required|without.*(?:sun|sunlight).*dry/i;
const vapour = /நீராவி|ஆவி|ஆவியாதல்|evapor|vapo[u]?r/i;
const air = /காற்று|காற்றி|காற்றோ|காத்து|காத்துல|\bair/i;
const water = /தண்ணி|தண்ணீ|நீர்|water/i;
const negatedEvaporation = /(?:doesn.?t|don.?t|can.?t|didn.?t|never|not)\s+(?:turn|go|mix|evaporat)|ஆகல|ஆகாது|கலக்காது|கலக்கல/i;
const answerContext = /துணி|காயு|தரை|நிழல்|மறைஞ்சு|காணாம|dry|cloth|floor|shade|disappear/i;
const yesNo = /^(ஆமா(?:ம்)?|இல்லை?|yes|no)[.!?\s]*$/i;

export function classify(text, topic = 'evaporation') {
  const answer = text.normalize('NFC').trim();
  if (!answer) return 'unclear';
  if (repeat.test(answer)) return 'repeat';
  if (simplify.test(answer)) return 'simplify';
  if (hint.test(answer)) return 'hint';
  if (uncertainty.test(answer)) return 'unsure';
  if (yesNo.test(answer)) return 'yes-no';
  if (topic !== 'evaporation') {
    const rules = topicRules[topic];
    if (rules.understood(answer)) return 'understood';
    return rules.related.test(answer) ? 'partial' : 'off-topic';
  }
  if (sunlight.test(answer) && required.test(answer) && !optional.test(answer)) return 'sunlight';
  if (vapour.test(answer) && air.test(answer) && !negatedEvaporation.test(answer)) return 'understood';
  if ([water, sunlight, vapour, air, answerContext].some(pattern => pattern.test(answer))) return 'partial';
  return 'off-topic';
}

const topicRules = {
  shadows: {
    related: /shadow|light|block|dark|நிழல்|வெளிச்சம்|ஒளி|மறைக்|தடுக்/i,
    understood: answer => /light|வெளிச்சம்|ஒளி/i.test(answer) && /block|stop|தடுக்|தடுக்க|மறைக்|மறைக்க|மறைச்ச/i.test(answer) && !/doesn.?t block|not block|தடுக்காது|மறைக்காது/i.test(answer),
  },
  sound: {
    related: /sound|vibrat|drum|string|move|shake|ஒலி|சத்தம்|அதிர்|அசை|கம்பி|மேளம்/i,
    understood: answer => /vibrat|shak|அதிர்|அசைந்த|அசைய|அசைவு/i.test(answer) && !/doesn.?t vibrate|not vibrat|அதிராது|அசையாது/i.test(answer),
  },
};

export function createLesson(linesForTopic = lines) {
  return { stage: 'predict', unclear: 0, outcome: null, question: linesForTopic.start };
}

export function advance(state, category, linesForTopic = lines) {
  const lines = linesForTopic;
  const respond = (speech, patch = {}) => ({ state: { ...state, ...patch }, speech });
  const ask = (question, patch = {}, introduction = '') => respond(introduction + question, { ...patch, question, unclear: 0 });
  if (category === 'repeat') return respond(state.question);
  if (category === 'hint') {
    if (state.stage === 'check') return ask(lines.checkHint, { hinted: true });
    return ask(lines.air, { stage: 'explore' });
  }
  if (category === 'simplify') {
    if (state.stage === 'check') return respond(state.hinted ? lines.checkHint : lines.checkSimple);
    return respond(state.stage === 'explore' ? lines.air : lines.startSimple);
  }
  if (category === 'unclear') {
    return respond(state.unclear ? lines.quieter : lines.retry, { unclear: state.unclear + 1 });
  }
  if (category === 'off-topic') return respond(lines.offTopic + state.question, { unclear: 0 });
  if (state.stage === 'predict' && category === 'yes-no' && state.question !== lines.why) return ask(lines.why);
  if (state.stage === 'predict' && category !== 'understood') {
    return ask(category === 'sunlight' ? lines.towel : lines.air, { stage: 'explore' });
  }
  if (state.stage === 'predict' || state.stage === 'explore') {
    const acknowledgment = category === 'understood' ? lines.correct : '';
    return ask(lines.check, { stage: 'check' }, acknowledgment + lines.explain + ' ');
  }
  if (state.stage === 'check') {
    if (category === 'understood') {
      return ask(lines.finish, { stage: 'done', outcome: state.hinted ? 'with-hint' : 'independent' });
    }
    if (!state.hinted) return ask(lines.checkHint, { hinted: true });
    return ask(lines.finish, { stage: 'done', outcome: 'keep-practising' });
  }
  return respond(state.question);
}
