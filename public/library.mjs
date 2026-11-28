import { lines } from './lesson.mjs';

const voice = (language, content) => ({
  ...content,
  offTopic: language === 'ta' ? 'இந்தக் கேள்வியை முயற்சி செய்வோம். ' : 'Let’s try this question. ',
  why: language === 'ta' ? lines.why : 'What makes you think that?',
  correct: language === 'ta' ? lines.correct : 'Good explanation! ',
  retry: language === 'ta' ? lines.retry : 'I didn’t catch that. Could you say it again?',
  quieter: language === 'ta' ? lines.quieter : 'Could you try again somewhere a little quieter?',
});

export const topics = {
  evaporation: {
    icon: '◌',
    ta: { title: 'ஆவியாதல்', subtitle: 'தண்ணீர் எங்கே போகுது?', takeaway: 'தண்ணீர் நீராவியாகி காற்றில் கலக்கிறது.', voice: lines },
    en: { title: 'Evaporation', subtitle: 'Where does the water go?', takeaway: 'Liquid water can turn into vapour and enter the air without direct sunlight.', voice: voice('en', {
      start: 'Hi, I’m Lumi. Can wet clothes dry in the shade? What makes you think so?',
      startSimple: 'Can a wet shirt dry without sunlight? Why?',
      towel: 'Think of a wet towel drying indoors under a fan. Where does the water go?',
      air: 'Think about the air around the cloth. Where might the water go?',
      explain: 'Liquid water turns into vapour and mixes with the air. That’s evaporation. It can happen without direct sunlight.',
      check: 'Now think of a wet floor that dries indoors. Where did the water go?',
      checkSimple: 'The floor dried. Where did the water go?',
      checkHint: 'Think back to the wet towel. What did the water turn into, and where did it go?',
      finish: 'We explored evaporation. Liquid water can become vapour and mix with the air. Thanks for exploring with me!',
    }) },
  },
  shadows: {
    icon: '◐',
    ta: { title: 'நிழல்கள்', subtitle: 'நிழல் எப்படி உருவாகிறது?', takeaway: 'ஒரு பொருள் ஒளியை மறைக்கும்போது நிழல் உருவாகிறது.', voice: voice('ta', {
      start: 'வணக்கம்! நான் லூமி. விளக்குக்கு முன்னால் கையை வைத்தால் சுவரில் நிழல் ஏன் தெரிகிறது?',
      startSimple: 'விளக்குக்கு முன்னால் உன் கையை வைத்தால் ஏன் நிழல் வருகிறது?',
      air: 'உன் கை இருக்கும் இடத்தில் விளக்கிலிருந்து வரும் ஒளிக்கு என்ன ஆகும்?',
      explain: 'உன் கை ஒளியை மறைக்கிறது. ஒளி படாத இடம் இருட்டாகத் தெரிகிறது. அதுதான் நிழல்.',
      check: 'வெயிலில் ஒரு மரத்தின் கீழே ஏன் நிழல் இருக்கிறது?',
      checkSimple: 'மரத்துக்குக் கீழே ஏன் நிழல் வருகிறது?',
      checkHint: 'சூரியனிலிருந்து வரும் ஒளிக்கு மரம் என்ன செய்கிறது?',
      finish: 'ஒரு பொருள் ஒளியை மறைக்கும்போது நிழல் உருவாகிறது. என்னோடு பேசியதற்கு நன்றி!',
    }) },
    en: { title: 'Shadows', subtitle: 'How does a shadow form?', takeaway: 'A shadow forms when an object blocks light.', voice: voice('en', {
      start: 'Hi, I’m Lumi. Why does your hand make a shadow on a wall when you hold it in front of a lamp?',
      startSimple: 'Why does your hand make a shadow near a lamp?',
      air: 'Think about the light from the lamp. What happens when it reaches your hand?',
      explain: 'Your hand blocks the light. The area the light cannot reach looks darker. That’s the shadow.',
      check: 'On a sunny day, why is there a shadow under a tree?',
      checkSimple: 'Why is it darker under the tree?',
      checkHint: 'What does the tree do to the light coming from the sun?',
      finish: 'A shadow forms when something blocks light. Thanks for exploring with me!',
    }) },
  },
  sound: {
    icon: '≈',
    ta: { title: 'ஒலி', subtitle: 'ஒலி எப்படி உருவாகிறது?', takeaway: 'ஒரு பொருள் அதிரும்போது ஒலி உருவாகலாம்.', voice: voice('ta', {
      start: 'வணக்கம்! நான் லூமி. ரப்பர் பேண்டை இழுத்து விட்டால் சத்தம் ஏன் கேட்கிறது?',
      startSimple: 'ரப்பர் பேண்டை இழுத்து விட்டால் ஏன் சத்தம் வருகிறது?',
      air: 'இழுத்து விட்டதும் ரப்பர் பேண்டை உற்றுப் பார்த்தால் என்ன அசைவு தெரியும்?',
      explain: 'ரப்பர் பேண்ட் வேகமாக முன்னும் பின்னும் அசைகிறது. இதை அதிர்வு என்போம். அந்த அதிர்வுதான் ஒலியை உருவாக்குகிறது.',
      check: 'ஒரு மேளத்தைத் தட்டும்போது அதிலிருந்து ஏன் சத்தம் வருகிறது?',
      checkSimple: 'மேளத்தைத் தட்டினால் ஏன் சத்தம் கேட்கிறது?',
      checkHint: 'மேளத்தின் மேற்பரப்பு தட்டியதும் எப்படி அசைகிறது என்று யோசித்துப் பார்.',
      finish: 'ஒரு பொருள் அதிரும்போது ஒலி உருவாகலாம். என்னோடு பேசியதற்கு நன்றி!',
    }) },
    en: { title: 'Sound', subtitle: 'How is sound made?', takeaway: 'A vibrating object can make sound.', voice: voice('en', {
      start: 'Hi, I’m Lumi. Why does a stretched rubber band make a sound when you pluck it?',
      startSimple: 'What makes a rubber band sound when you pluck it?',
      air: 'Look closely at the rubber band just after you pluck it. How does it move?',
      explain: 'The rubber band moves back and forth quickly. We call that a vibration. The vibration makes the sound.',
      check: 'Why does a drum make a sound when you tap it?',
      checkSimple: 'What makes the sound when you tap a drum?',
      checkHint: 'Think about how the top of the drum moves just after you tap it.',
      finish: 'A vibrating object can make sound. Thanks for exploring with me!',
    }) },
  },
};
