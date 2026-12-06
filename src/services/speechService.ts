interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

let pendingSpeakTimer: number | null = null;

function clearPendingSpeakTimer(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopEnglishSpeech(): void {
  clearPendingSpeakTimer();
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakEnglish(text: string): void {
  clearPendingSpeakTimer();
  if (!isSpeechSynthesisSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.96;

  const voices = synth.getVoices();
  const enVoice =
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en-')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  if (enVoice) {
    utterance.voice = enVoice;
  }

  if (synth.speaking || synth.pending) {
    synth.cancel();
    pendingSpeakTimer = window.setTimeout(() => {
      pendingSpeakTimer = null;
      synth.speak(utterance);
    }, 40);
  } else {
    synth.speak(utterance);
  }
}

export function startEnglishDictation(callbacks: {
  onTranscript: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): () => void {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError('Голосовой ввод поддерживается в Chrome / Edge.');
    callbacks.onEnd();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript ?? '';
    if (transcript.trim()) {
      callbacks.onTranscript(transcript.trim());
    }
  };

  recognition.onerror = (event) => {
    const msg =
      event.error === 'not-allowed'
        ? 'Доступ к микрофону запрещён в браузере.'
        : `Ошибка диктовки: ${event.error}`;
    callbacks.onError(msg);
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch (err) {
    callbacks.onError(
      err instanceof Error ? `Не удалось запустить диктовку: ${err.message}` : 'Не удалось запустить диктовку.'
    );
    callbacks.onEnd();
    return () => {};
  }
  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore if already stopped
    }
  };
}
