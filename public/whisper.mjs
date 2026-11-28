const rate = 16000;

export function canUseWhisper() {
  return Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.OfflineAudioContext && window.Worker && window.AudioContext);
}

export async function openMicrophone(onRecording, onComplete, onError) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: {
    channelCount: 1,
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  } });
  let recorder;
  let timeout;
  let recordingFailed = false;
  const chunks = [];
  const release = () => {
    clearTimeout(timeout);
    stream.getTracks().forEach(track => track.stop());
  };
  try {
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = () => {
      recordingFailed = true;
      release();
      onError();
    };
    recorder.onstop = () => {
      release();
      if (!recordingFailed) onComplete(new Blob(chunks, { type: recorder.mimeType }));
    };
    const stop = () => {
      if (recorder.state === 'recording') recorder.stop();
    };
    recorder.start();
    timeout = setTimeout(stop, 12000);
    onRecording(stop);
  } catch (error) {
    release();
    throw error;
  }
}

export async function decodeSpeech(recording) {
  if (!recording.size) return null;
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await recording.arrayBuffer());
    const length = Math.ceil(decoded.duration * rate);
    if (length < rate * 0.4) return null;
    const resampler = new OfflineAudioContext(1, length, rate);
    const source = resampler.createBufferSource();
    source.buffer = decoded;
    source.connect(resampler.destination);
    source.start();
    return prepareSpeech((await resampler.startRendering()).getChannelData(0));
  } finally {
    await context.close();
  }
}

export function prepareSpeech(samples) {
  const windowSize = rate / 50;
  let speechWindows = 0;
  let firstSpeech = samples.length;
  let lastSpeech = 0;
  let peak = 0;
  for (let start = 0; start + windowSize <= samples.length; start += windowSize) {
    let energy = 0;
    for (let index = start; index < start + windowSize; index++) {
      energy += samples[index] ** 2;
      peak = Math.max(peak, Math.abs(samples[index]));
    }
    if (Math.sqrt(energy / windowSize) >= 0.005) {
      speechWindows++;
      firstSpeech = Math.min(firstSpeech, start);
      lastSpeech = start + windowSize;
    }
  }
  if (speechWindows < 6) return null;
  const padding = rate / 4;
  const speech = samples.slice(Math.max(0, firstSpeech - padding), Math.min(samples.length, lastSpeech + padding));
  const gain = Math.max(1, Math.min(3, 0.35 / peak));
  return gain === 1 ? speech : speech.map(sample => sample * gain);
}
