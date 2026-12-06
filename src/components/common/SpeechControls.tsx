import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakEnglish,
  startEnglishDictation,
  stopEnglishSpeech,
} from '../../services/speechService';

export function TTSButton({ text, label = 'Озвучить' }: { text: string; label?: string }) {
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
    };
  }, []);

  if (!isSpeechSynthesisSupported() || !text.trim()) return null;
  return (
    <button
      type="button"
      onClick={() => speakEnglish(text)}
      title="Прослушать произношение (TTS)"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:text-white"
    >
      <Volume2 className="h-3.5 w-3.5 text-indigo-400" />
      <span>{label}</span>
    </button>
  );
}

export function MicButton({
  onTranscript,
  onStatusMessage,
}: {
  onTranscript: (text: string) => void;
  onStatusMessage?: (msg: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, []);

  const handleToggle = () => {
    if (!supported) {
      onStatusMessage?.('Голосовой ввод работает в Chrome / Edge (Web Speech API).');
      return;
    }

    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }

    setListening(true);
    onStatusMessage?.('');
    stopRef.current = startEnglishDictation({
      onTranscript: (text) => onTranscript(text),
      onError: (msg) => onStatusMessage?.(msg),
      onEnd: () => setListening(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={supported ? 'Надиктовать ответ голосом (en-US)' : 'Голосовой ввод доступен в Chrome / Edge'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
        listening
          ? 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-300 animate-pulse'
          : supported
            ? 'border-slate-300 bg-white text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            : 'border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500'
      }`}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      <span>{listening ? 'Стоп...' : 'Голос'}</span>
    </button>
  );
}
