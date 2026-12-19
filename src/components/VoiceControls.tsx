import {useEffect, useRef, useState} from 'react';
import {Mic, MicOff, Square, Volume2} from 'lucide-react';
import {
  createBrowserSpeechRecognition,
  speakPersian,
  stopSpeaking,
  transcribeBlobViaServer,
  type SpeechRecognitionLike,
} from '../lib/voiceService';

interface VoiceDictateButtonProps {
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  label?: string;
  compact?: boolean;
  className?: string;
  preferLocal?: boolean;
}

/**
 * Reusable Persian Speech-to-Text control.
 * Uses server STT (Telegram TinyASR OpenAI-compatible gateway) when configured in .env,
 * otherwise cleanly uses native browser SpeechRecognition (fa-IR).
 */
export function VoiceDictateButton({
  onTranscript,
  onError,
  label = 'تبدیل صدا به متن',
  compact = true,
  className = '',
  preferLocal = false,
}: VoiceDictateButtonProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'processing'>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startBrowserRecognition = () => {
    const rec = createBrowserSpeechRecognition();
    if (!rec) {
      onError?.('مرورگر فعلی از تبدیل گفتار به متن پشتیبانی نمی‌کند.');
      setStatus('idle');
      return;
    }
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript || '';
      if (t) onTranscript(t);
    };
    rec.onerror = () => {
      onError?.('صدایی دریافت نشد یا دسترسی میکروفون رد شده است.');
      setStatus('idle');
    };
    rec.onend = () => setStatus('idle');
    recognitionRef.current = rec;
    setStatus('recording');
    rec.start();
  };

  const handleToggle = async () => {
    if (status === 'recording') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
        setStatus('idle');
        return;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }
    if (status === 'processing') return;

    if (preferLocal) {
      startBrowserRecognition();
      return;
    }

    // Try server-side TinyASR / OpenAI-compatible STT when available;
    // detect gracefully via MediaRecorder if supported, else native SpeechRecognition.
    if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({audio: true});
        const mr = new MediaRecorder(stream);
        chunksRef.current = [];
        startedAtRef.current = Date.now();
        mr.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
          const blob = new Blob(chunksRef.current, {type: 'audio/webm'});
          setStatus('processing');
          const result = await transcribeBlobViaServer(blob, durationSec);
          setStatus('idle');
          if (result.ok && result.text) {
            onTranscript(result.text);
          } else if (result.fallbackToBrowser) {
            onError?.('تبدیل صدای روی سرور آماده نیست؛ گفتار با ابزار داخلی مرورگر دریافت می‌شود.');
            startBrowserRecognition();
          } else {
            onError?.(result.error || 'تبدیل صدا به متن ناموفق بود.');
          }
        };
        mediaRecorderRef.current = mr;
        mr.start();
        setStatus('recording');
        return;
      } catch {
        // Fallback to browser recognition if MediaRecorder denied/fails
      }
    }

    startBrowserRecognition();
  };

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      disabled={status === 'processing'}
      title={label}
      aria-label={status === 'recording' ? 'توقف ضبط صدا' : label}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
        compact ? 'min-h-[42px] min-w-[42px]' : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium'
      } ${
        status === 'recording'
          ? 'bg-[#8C4A3E] text-white'
          : 'border border-[#CBD7CF] dark:border-[#263834] text-[#4B5E5A] dark:text-[#A9BCB7] hover:bg-[#EDF2EE] dark:hover:bg-[#1D2C29]'
      } ${className}`}
    >
      {status === 'recording' ? (
        <MicOff className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
      {!compact && (
        <span>
          {status === 'recording'
            ? 'توقف و تبدیل...'
            : status === 'processing'
              ? 'در حال پردازش صدا...'
              : label}
        </span>
      )}
    </button>
  );
}

interface SpeakButtonProps {
  text: string;
  label?: string;
  className?: string;
}

/**
 * Reusable Persian Text-to-Speech control.
 * Calls /api/voice/tts (lightweight Kokoro-82M / Piper OpenAI-compatible gateway)
 * and falls back cleanly to browser Persian SpeechSynthesis.
 */
export function SpeakButton({text, label = 'خواندن با صدا', className = ''}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  const handleClick = async () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    await speakPersian(text, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#526460] dark:text-[#98ACA7] hover:text-[#1E564F] dark:hover:text-[#78B8A8] hover:bg-[#EDF2EE] dark:hover:bg-[#1D2C29] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
      aria-label={speaking ? 'توقف پخش' : label}
      title={label}
    >
      {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{speaking ? 'توقف' : label}</span>
    </button>
  );
}
