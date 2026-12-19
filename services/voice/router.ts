import {Router, type Request, type Response} from 'express';
import {getRuntimeConfig} from '../../server/configStore.ts';
import {recordUsage} from '../../server/usageLogger.ts';

export const voiceRouter = Router();

function sanitizeText(value: unknown, maxLen = 1500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

voiceRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    service: 'voice-service',
    status: 'ok',
    sttModel: getRuntimeConfig().voice.sttModel,
    ttsModel: getRuntimeConfig().voice.ttsModel,
    timestamp: new Date().toISOString(),
  });
});

// Speech-to-Text (Telegram TinyASR OpenAI-compatible gateway + browser fallback)
voiceRouter.post('/api/voice/stt', async (req: Request, res: Response) => {
  const startedAt = Date.now();
  const cfg = getRuntimeConfig();
  const sttBase = (process.env.STT_BASE_URL || '').trim().replace(/\/+$/, '');
  const sttKey = (process.env.STT_API_KEY || process.env.LLM_API_KEY || '').trim();
  const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
  const mimeType = sanitizeText(req.body?.mimeType, 60) || 'audio/webm';
  const language = sanitizeText(req.body?.language, 12) || cfg.voice.sttLanguage || 'fa';
  const durationSec = Number(req.body?.durationSec) || 0;

  if (!cfg.voice.sttEnabled || !sttBase || !sttKey || sttKey.startsWith('YOUR_')) {
    res.json({
      configured: false,
      fallback: 'browser-speech',
      recommendedModel: 'TelegramMessenger/TinyASR',
    });
    return;
  }

  if (!audioBase64 || audioBase64.length > 6_000_000) {
    res.status(400).json({error: 'فایل صوتی نامعتبر یا خیلی حجیم است.'});
    return;
  }

  try {
    const buffer = Buffer.from(audioBase64, 'base64');
    const ext = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'm4a' : 'webm';
    const formData = new FormData();
    formData.append('file', new Blob([buffer], {type: mimeType}), `voice.${ext}`);
    formData.append('model', cfg.voice.sttModel || 'TelegramMessenger/TinyASR');
    formData.append('language', language);

    const upstream = await fetch(`${sttBase}/audio/transcriptions`, {
      method: 'POST',
      headers: {Authorization: `Bearer ${sttKey}`},
      body: formData,
    });

    if (!upstream.ok) {
      recordUsage({
        threadId: 'voice-stt',
        endpoint: 'stt',
        agent: 'voice_stt',
        skillsUsed: ['tinyasr_stt'],
        provider: 'stt-gateway',
        model: cfg.voice.sttModel,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        audioUnits: durationSec,
        estimated: false,
        latencyMs: Date.now() - startedAt,
        estimatedCostUsd: 0,
        status: 'error',
        errorCode: `HTTP_${upstream.status}`,
      });
      res.status(502).json({
        error: 'در تبدیل صوت به متن خطا رخ داد. تنظیمات STT_BASE_URL را بررسی کنید.',
        fallback: 'browser-speech',
      });
      return;
    }

    const data = (await upstream.json()) as {text?: string};
    const text = (data.text || '').trim();
    recordUsage({
      threadId: 'voice-stt',
      endpoint: 'stt',
      agent: 'voice_stt',
      skillsUsed: ['tinyasr_stt'],
      provider: 'stt-gateway',
      model: cfg.voice.sttModel,
      promptTokens: 0,
      completionTokens: Math.ceil(text.length / 3),
      totalTokens: Math.ceil(text.length / 3),
      audioUnits: durationSec,
      estimated: true,
      latencyMs: Date.now() - startedAt,
      estimatedCostUsd: 0,
      status: 'ok',
    });
    res.json({configured: true, text, model: cfg.voice.sttModel});
  } catch (err) {
    console.error('STT microservice error:', err);
    res.status(502).json({error: 'اتصال به سرور STT برقرار نشد.', fallback: 'browser-speech'});
  }
});

// Text-to-Speech (Lightweight OpenAI-compatible /audio/speech + browser fallback)
voiceRouter.post('/api/voice/tts', async (req: Request, res: Response) => {
  const startedAt = Date.now();
  const cfg = getRuntimeConfig();
  const text = sanitizeText(req.body?.text, 1500);
  const ttsBase = (process.env.TTS_BASE_URL || '').trim().replace(/\/+$/, '');
  const ttsKey = (process.env.TTS_API_KEY || process.env.LLM_API_KEY || '').trim();

  if (!text) {
    res.status(400).json({error: 'متنی برای تبدیل به صوت ارسال نشده است.'});
    return;
  }

  if (!cfg.voice.ttsEnabled || !ttsBase || !ttsKey || ttsKey.startsWith('YOUR_')) {
    res.json({
      configured: false,
      fallback: 'browser-tts',
      recommendedModel: cfg.voice.ttsModel || 'kokoro-82m',
    });
    return;
  }

  try {
    const upstream = await fetch(`${ttsBase}/audio/speech`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${ttsKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: cfg.voice.ttsModel || 'kokoro-82m',
        input: text,
        voice: sanitizeText(req.body?.voice, 60) || cfg.voice.ttsVoice || 'alloy',
        speed: cfg.voice.ttsSpeed || 0.95,
        response_format: 'mp3',
      }),
    });

    if (!upstream.ok) {
      recordUsage({
        threadId: 'voice-tts',
        endpoint: 'tts',
        agent: 'voice_tts',
        skillsUsed: ['light_tts'],
        provider: 'tts-gateway',
        model: cfg.voice.ttsModel,
        promptTokens: Math.ceil(text.length / 3),
        completionTokens: 0,
        totalTokens: Math.ceil(text.length / 3),
        audioUnits: text.length,
        estimated: true,
        latencyMs: Date.now() - startedAt,
        estimatedCostUsd: 0,
        status: 'error',
        errorCode: `HTTP_${upstream.status}`,
      });
      res.status(502).json({
        error: 'در تولید صوت خطا رخ داد. تنظیمات TTS_BASE_URL را بررسی کنید.',
        fallback: 'browser-tts',
      });
      return;
    }

    const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
    const audioBuf = Buffer.from(await upstream.arrayBuffer());

    recordUsage({
      threadId: 'voice-tts',
      endpoint: 'tts',
      agent: 'voice_tts',
      skillsUsed: ['light_tts'],
      provider: 'tts-gateway',
      model: cfg.voice.ttsModel,
      promptTokens: Math.ceil(text.length / 3),
      completionTokens: 0,
      totalTokens: Math.ceil(text.length / 3),
      audioUnits: text.length,
      estimated: true,
      latencyMs: Date.now() - startedAt,
      estimatedCostUsd: 0,
      status: 'ok',
    });

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.send(audioBuf);
  } catch (err) {
    console.error('TTS microservice error:', err);
    res.status(502).json({error: 'اتصال به سرور TTS برقرار نشد.', fallback: 'browser-tts'});
  }
});
