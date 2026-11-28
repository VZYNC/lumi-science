const runtime = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
let model;

function loadModel() {
  model ??= import(runtime).then(({ env, pipeline }) => {
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    return pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny', {
      device: 'wasm',
      dtype: 'q8',
    });
  }).then(transcribe => {
    self.postMessage({ type: 'ready' });
    return transcribe;
  });
  return model;
}

self.onmessage = async ({ data }) => {
  try {
    const transcribe = await loadModel();
    if (data.type === 'load') return;
    const result = await transcribe(data.samples, {
      language: data.language === 'en' ? 'english' : 'tamil',
      task: 'transcribe',
      return_timestamps: false,
      max_new_tokens: 96,
    });
    self.postMessage({ type: 'transcript', text: result.text.trim() });
  } catch (error) {
    self.postMessage({ type: 'error', detail: error.message });
  }
};
