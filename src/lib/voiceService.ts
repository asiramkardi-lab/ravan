/**
 * Unified Speech-to-Text (STT) & Text-to-Speech (TTS) client service.
 * 1) Tries server OpenAI-compatible STT gateway (Telegram TinyASR / Whisper)
 *    and TTS gateway (Kokoro-82M / Piper / OpenAI TTS).
 * 2) Falls back seamlessly to native browser Web Speech API (fa-IR) when
 *    server STT_BASE_URL / TTS_BASE_URL is not configured in .env.
 */

let currentAudioEl: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl.src = '';
    currentAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakPersian(
  text: string,
  options?: {onStart?: () => void; onEnd?: () => void; speed?: number}
): Promise<'server-tts' | 'browser-tts' | 'unavailable'> {
  const clean = text.trim();
  if (!clean) return 'unavailable';
  stopSpeaking();
  options?.onStart?.();

  try {
    const res = await fetch('/api/voice/tts', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text: clean}),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.startsWith('audio/')) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentAudioEl = audio;
      audio.onended = () => {
        URL.revokeObjectURL(url);
        currentAudioEl = null;
        options?.onEnd?.();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        currentAudioEl = null;
        options?.onEnd?.();
      };
      await audio.play();
      return 'server-tts';
    }
  } catch {
    // Fall through gracefully to browser TTS
  }

  // Native Browser Persian SpeechSynthesis fallback
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'fa-IR';
    utterance.rate = options?.speed ?? 0.95;
    const voices = window.speechSynthesis.getVoices();
    const faVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fa'));
    if (faVoice) utterance.voice = faVoice;
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();
    window.speechSynthesis.speak(utterance);
    return 'browser-tts';
  }

  options?.onEnd?.();
  return 'unavailable';
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: {results: ArrayLike<ArrayLike<{transcript: string}>>}) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export async function transcribeBlobViaServer(
  blob: Blob,
  durationSec = 0
): Promise<{ok: boolean; text?: string; fallbackToBrowser?: boolean; error?: string}> {
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const str = String(reader.result || '');
        const idx = str.indexOf(',');
        resolve(idx >= 0 ? str.slice(idx + 1) : str);
      };
      reader.onerror = () => reject(new Error('read_failed'));
      reader.readAsDataURL(blob);
    });

    const res = await fetch('/api/voice/stt', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        audioBase64: base64,
        mimeType: blob.type || 'audio/webm',
        language: 'fa',
        durationSec,
      }),
    });
    const data = (await res.json()) as {
      configured?: boolean;
      text?: string;
      fallback?: string;
      error?: string;
    };

    if (data.configured === false || data.fallback === 'browser-speech') {
      return {ok: false, fallbackToBrowser: true, error: data.error};
    }
    if (!res.ok) {
      return {ok: false, error: data.error || 'خطا در تبدیل صوت به متن'};
    }
    return {ok: true, text: data.text || ''};
  } catch {
    return {ok: false, fallbackToBrowser: true};
  }
}

export function createBrowserSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'fa-IR';
  rec.interimResults = false;
  rec.continuous = false;
  return rec;
}
