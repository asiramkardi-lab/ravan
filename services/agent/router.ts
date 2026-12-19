import {Router, type Request, type Response} from 'express';
import {runCompanionGraph, runStructuredAgentTask} from '../../server/agent/graph.ts';
import {containsCrisisSignal} from '../../server/agent/skills.ts';
import {resolveLlmCredentials} from '../../server/configStore.ts';
import {recordUsage} from '../../server/usageLogger.ts';

export const agentRouter = Router();

function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateThreadId(raw: unknown): string {
  if (typeof raw !== 'string') return 'default-thread';
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || 'default-thread';
}

function mapLlmError(err: unknown): {status: number; message: string; code: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('LLM_API_KEY_MISSING')) {
    return {
      status: 503,
      code: 'LLM_API_KEY_MISSING',
      message:
        'کلید LLM_API_KEY در فایل .env تنظیم نشده است. لطفاً LLM_BASE_URL، LLM_API_KEY و LLM_MODEL را در تنظیمات سرور تعریف کنید.',
    };
  }
  if (raw.includes('401') || raw.includes('403') || raw.toLowerCase().includes('api key')) {
    return {
      status: 502,
      code: 'AUTH_FAILED',
      message: 'کلید API ارائه‌دهنده OpenAI-Compatible معتبر نیست یا دسترسی ندارد.',
    };
  }
  if (raw.includes('429') || raw.toLowerCase().includes('rate limit')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'محدودیت نرخ ارائه‌دهنده پر شده است. چند لحظه بعد دوباره تلاش کنید.',
    };
  }
  if (raw.includes('404') || raw.toLowerCase().includes('model')) {
    return {
      status: 502,
      code: 'MODEL_NOT_FOUND',
      message: 'نام مدل تنظیم‌شده در پنل مدیریت با ارائه‌دهنده مطابقت ندارد.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'ارتباط با سرویس OpenAI-Compatible برقرار نشد.',
  };
}

agentRouter.get('/health', (_req: Request, res: Response) => {
  const creds = resolveLlmCredentials();
  res.json({
    service: 'agent-service',
    status: 'ok',
    engine: 'langchain-langgraph',
    llmConfigured: creds.configured,
    model: creds.model,
    timestamp: new Date().toISOString(),
  });
});

agentRouter.post('/api/companion', async (req: Request, res: Response) => {
  const message = sanitizeText(req.body?.message, 1800);
  const persona = sanitizeText(req.body?.persona, 40) || 'kind-friend';
  const mode = sanitizeText(req.body?.mode, 40) || 'default';
  const memorySummary = sanitizeText(req.body?.memorySummary, 1200);
  const threadId = validateThreadId(req.body?.threadId);
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

  if (!message) {
    res.status(400).json({error: 'پیام نمی‌تواند خالی باشد.'});
    return;
  }

  const history = rawHistory
    .map((item: unknown) => {
      const turn = item as {role?: string; text?: string};
      const role: 'user' | 'assistant' = turn.role === 'assistant' ? 'assistant' : 'user';
      const text = sanitizeText(turn.text, 600);
      return text ? {role, text} : null;
    })
    .filter(Boolean) as Array<{role: 'user' | 'assistant'; text: string}>;

  try {
    const output = await runCompanionGraph({
      threadId,
      message,
      mode,
      persona,
      moodMemory: memorySummary,
      history,
    });
    res.json(output);
  } catch (err) {
    console.error('LangGraph companion error:', err);
    const mapped = mapLlmError(err);
    const creds = resolveLlmCredentials();
    recordUsage({
      threadId,
      endpoint: 'companion',
      agent: 'companion',
      skillsUsed: [],
      provider: creds.providerName,
      model: creds.model,
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimated: false,
      latencyMs: 0,
      estimatedCostUsd: 0,
      status: 'error',
      errorCode: mapped.code,
    });
    res.status(mapped.status).json({error: mapped.message, code: mapped.code});
  }
});

agentRouter.post('/api/taarof', async (req: Request, res: Response) => {
  const scenario = sanitizeText(req.body?.scenario, 1500);
  const relation = sanitizeText(req.body?.relation, 80) || 'خانواده یا آشنا';
  const threadId = validateThreadId(req.body?.threadId || 'taarof');

  if (!scenario) {
    res.status(400).json({error: 'لطفاً موقعیت یا جمله مورد نظرت را بنویس.'});
    return;
  }

  if (containsCrisisSignal(scenario)) {
    res.json({
      safetyAlert: true,
      error: 'اگر در فشار شدیدی هستی، همین حالا با صدای مشاور بهزیستی (۱۴۸۰) تماس بگیر.',
    });
    return;
  }

  try {
    const {data, model, tokens, latencyMs} = await runStructuredAgentTask<{
      verdict: string;
      analysis: string;
      softReply: string;
      balancedReply: string;
      firmReply: string;
      microStep: string;
    }>({
      endpoint: 'taarof',
      agentId: 'taarof_coach',
      skillId: 'taarof_script_builder',
      threadId,
      systemInstruction: `مکالمه زیر در ارتباط با «${relation}» است. کلیدهای دقیق JSON زیر را پر کن:
{
  "verdict": "تعارف محتمل | درخواست واقعی | مرز مبهم",
  "analysis": "تحلیل کوتاه ۲ تا ۳ جمله‌ای",
  "softReply": "پاسخ نرم و صمیمی با حفظ ادب ایرانی",
  "balancedReply": "پاسخ متعادل، شفاف و محترمانه",
  "firmReply": "پاسخ محترمانه و قاطع با مرز روشن",
  "microStep": "یک قدم کوچک عملی"
}`,
      userPrompt: scenario,
    });
    res.json({result: data, safetyAlert: false, meta: {model, tokens, latencyMs}});
  } catch (err) {
    console.error('Taarof LangChain error:', err);
    const mapped = mapLlmError(err);
    res.status(mapped.status).json({error: mapped.message, code: mapped.code});
  }
});

agentRouter.post('/api/hafez-reflect', async (req: Request, res: Response) => {
  const couplet = sanitizeText(req.body?.couplet, 500);
  const intention = sanitizeText(req.body?.intention, 500);
  const threadId = validateThreadId(req.body?.threadId || 'hafez');

  if (!couplet) {
    res.status(400).json({error: 'بیت حافظ انتخاب نشده است.'});
    return;
  }

  try {
    const {data, model, tokens, latencyMs} = await runStructuredAgentTask<{
      reflection: string;
      question: string;
      microAction: string;
    }>({
      endpoint: 'hafez',
      agentId: 'hafez_guide',
      skillId: 'hafez_psych_reflection',
      threadId,
      systemInstruction: `این تفسیر روان‌شناختی و خودشناسی است، نه پیش‌گویی. کلیدهای دقیق JSON زیر را برگردان:
{
  "reflection": "تفسیر روان‌شناختی ۲ تا ۳ جمله‌ای",
  "question": "یک سؤال تأمل‌برانگیز کوتاه",
  "microAction": "یک اقدام کوچک برای امروز"
}`,
      userPrompt: intention ? `بیت: ${couplet}\nنیت/حال کاربر: ${intention}` : `بیت: ${couplet}`,
    });
    res.json({result: data, meta: {model, tokens, latencyMs}});
  } catch (err) {
    console.error('Hafez LangChain error:', err);
    const mapped = mapLlmError(err);
    res.status(mapped.status).json({error: mapped.message, code: mapped.code});
  }
});

agentRouter.post('/api/cbt-reframe', async (req: Request, res: Response) => {
  const thought = sanitizeText(req.body?.thought, 1200);
  const context = sanitizeText(req.body?.context, 120) || 'اضطراب روزمره';
  const threadId = validateThreadId(req.body?.threadId || 'cbt');

  if (!thought) {
    res.status(400).json({error: 'فکر مزاحم را بنویس تا با هم بازنگری‌اش کنیم.'});
    return;
  }

  if (containsCrisisSignal(thought)) {
    res.json({
      safetyAlert: true,
      error: 'فشار خیلی سنگینی حس می‌شود. لطفاً با صدای مشاور بهزیستی (۱۴۸۰) یا اورژانس اجتماعی (۱۲۳) تماس بگیر.',
    });
    return;
  }

  try {
    const {data, model, tokens, latencyMs} = await runStructuredAgentTask<{
      pattern: string;
      evidenceCheck: string;
      balancedThought: string;
      controlStep: string;
    }>({
      endpoint: 'cbt',
      agentId: 'cbt_coach',
      skillId: 'cbt_distortion_tagger',
      threadId,
      systemInstruction: `کلیدهای دقیق JSON زیر را برای بازنگری افکار CBT به فارسی روان برگردان:
{
  "pattern": "نام خطای شناختی احتمالی",
  "evidenceCheck": "یک جمله بررسی شواهد واقعی",
  "balancedThought": "یک فکر جایگزین متعادل‌تر",
  "controlStep": "یک قدم کوچک در کنترل کاربر"
}`,
      userPrompt: `موضوع: ${context}\nفکر: ${thought}`,
    });
    res.json({result: data, safetyAlert: false, meta: {model, tokens, latencyMs}});
  } catch (err) {
    console.error('CBT LangChain error:', err);
    const mapped = mapLlmError(err);
    res.status(mapped.status).json({error: mapped.message, code: mapped.code});
  }
});

// Quick Guidance: «به من بگو»
agentRouter.post('/api/tell-me', async (req: Request, res: Response) => {
  const question = sanitizeText(req.body?.question, 1000);
  const moodContext = sanitizeText(req.body?.moodContext, 500);
  if (!question) {
    res.status(400).json({error: 'لطفاً سؤالت را بنویس.'});
    return;
  }
  if (containsCrisisSignal(question)) {
    res.json({
      safetyAlert: true,
      result: {
        shortAnswer: 'در این لحظه یک همراه انسانی کنارت امن‌تر است. همین حالا با ۱۴۸۰ یا ۱۲۳ تماس بگیر.',
        threeSteps: ['تنفس آرام و نشستن در جایی امن', 'تماس با یک دوست یا عضو خانواده امن', 'تماس رایگان با ۱۴۸۰ یا ۱۲۳'],
        reassurance: 'تو تنها نیستی و این فشار سنگین می‌تواند با کمک متخصص سبک‌تر شود.',
      },
    });
    return;
  }
  try {
    const {data, model, tokens, latencyMs} = await runStructuredAgentTask<{
      shortAnswer: string;
      threeSteps: string[];
      reassurance: string;
    }>({
      endpoint: 'companion',
      agentId: 'companion',
      skillId: 'mood_memory_recall',
      threadId: 'tell-me',
      systemInstruction: `کاربر از بخش «به من بگو» یک پاسخ سریع، روشن، همدلانه و کاربردی می‌خواهد. فقط JSON دقیق زیر را برگردان:
{
  "shortAnswer": "پاسخ مستقیم و آرام در ۲ جمله",
  "threeSteps": ["قدم کوچک ۱", "قدم کوچک ۲", "قدم کوچک ۳"],
  "reassurance": "یک جمله دلگرمی واقعی و غیرکلیشه‌ای"
}`,
      userPrompt: moodContext ? `حال اخیر: ${moodContext}\nسؤال: ${question}` : question,
    });
    res.json({result: data, safetyAlert: false, meta: {model, tokens, latencyMs}});
  } catch (err) {
    console.error('Tell-me LangChain error:', err);
    const mapped = mapLlmError(err);
    res.status(mapped.status).json({error: mapped.message, code: mapped.code});
  }
});
