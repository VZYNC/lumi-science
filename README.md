# Lumi

Lumi is a Tamil-first science buddy for school students, especially first-generation learners. The web app offers three spoken lessons in Tamil and English: evaporation, shadows, and sound. Evaporation is the main Build for Bharat demo.

## Run locally

```sh
npm start
```

This requires Node.js (22 recommended). No package installation, account, API key, or `.env` file is required. Open `http://localhost:8080` in Chrome. To use Docker instead, run `docker compose up --build` from the directory containing `docker-compose.yml` and open the same URL. The Node server uses `PORT` only if you choose to set it in your shell. See `.env.example` for the default.

## Try the voice lesson

Use Chrome with a microphone and internet access. Open the app on localhost or HTTPS and allow microphone access. Switch between **தமிழ்** and **English** at the top. The selection changes the prompts, playback and recognition language. Switching languages or lessons starts a fresh lesson. Completed lessons are counted during the current visit. Tap **பேசலாம்** to start the default lesson and load the multilingual Whisper Tiny model. Tap **பதில் பேசு**, speak a short answer, and tap **பேசி முடித்தேன்**. The first model download is approximately 60 MB including the inference runtime. A typical path is:

1. Say **வெயில் இல்லாமல் துணி காயாது** to hear Lumi's indoor-towel hint.
2. Say **தண்ணீர் நீராவியாகி காற்றுல கலந்துடுச்சு**. Lumi explains evaporation and asks about an indoor wet floor.
3. Answer **Water evaporate ஆகி air-ல கலந்துடுச்சு** or use the Tamil sentence above. The result shows whether the child answered independently or after a hint.

Tap replay or say **மறுபடியும் சொல்லு** to hear the prompt again. Whisper runs in a browser worker. The initial model and runtime are fetched from Hugging Face and jsDelivr. The studio shows when Whisper is downloading, ready, or transcribing. For spoken answers, check or correct the transcript before submitting it. With Whisper, you can also replay your recording during that review. Microphone audio stays in the browser when Whisper is active. If Whisper cannot load, retry, type an answer, or explicitly choose browser speech where supported. Browser speech may process audio remotely. Lesson answers and progress stay in the active tab.

## Verify

```sh
npm test
```

The lesson uses local rules for common Tamil and Tamil–English phrases. These tests validate the lesson decisions given a transcript. Test speech recognition and playback on the device you will use for the demo.

## Deploy to Vercel

Import the repository from GitHub. The included `vercel.json` serves `public/` as a static website without a build, package installation, or environment variables. Open the HTTPS deployment in Chrome to test the microphone and Whisper download. The Docker setup remains available for local use.

The Tamil and English clips were generated with [eSpeak NG via Spellophone](https://spellophone.spellingcreator.org/guide/node). To regenerate them after editing lesson text, install `@spelling-creator/spellophone@0.2.1` with `npm install --prefix .lumi-audio-build --ignore-scripts @spelling-creator/spellophone@0.2.1`, make `ffmpeg` available, and run `node tools/make-audio.mjs` using Node.js 24 or newer. App startup uses the included clips and has no dependency on these tools.
