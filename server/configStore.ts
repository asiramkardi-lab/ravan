import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const CONFIG_FILE = path.join(DATA_DIR, 'runtime-config.json');

export type AgentId = 'companion' | 'cbt_coach' | 'taarof_coach' | 'hafez_guide';

export type SkillId =
  | 'safety_crisis_guard'
  | 'mood_memory_recall'
  | 'breathing_suggester'
  | 'cbt_distortion_tagger'
  | 'taarof_script_builder'
  | 'hafez_psych_reflection';

export interface AgentProfileConfig {
  id: AgentId;
  name: string;
  role: string;
  enabled: boolean;
  temperature: number;
  systemPrompt: string;
}

export interface SkillConfig {
  id: SkillId;
  name: string;
  description: string;
  enabled: boolean;
}

export interface RuntimeConfig {
  llm: {
    providerName: string;
    baseURL: string;
    model: string;
    temperature: number;
    maxTokens: number;
    costPer1kInputUsd: number;
    costPer1kOutputUsd: number;
    useEnvBaseUrl: boolean; // When true, strictly uses process.env.LLM_BASE_URL (allows local hosts set by server owner)
  };
  voice: {
    sttEnabled: boolean;
    sttModel: string;
    sttEngineLabel: string;
    sttLanguage: string;
    ttsEnabled: boolean;
    ttsModel: string;
    ttsEngineLabel: string;
    ttsVoice: string;
    ttsSpeed: number;
    autoSpeakReplies: boolean;
  };
  agents: Record<AgentId, AgentProfileConfig>;
  skills: SkillConfig[];
  updatedAt: string;
}

export const DEFAULT_AGENTS: Record<AgentId, AgentProfileConfig> = {
  companion: {
    id: 'companion',
    name: 'همراه همدل',
    role: 'گفتگوی روزمره، حالت ساعت ۳ صبح، فقط گوش دادن و تخلیه خشم',
    enabled: true,
    temperature: 0.7,
    systemPrompt:
      'تو «همراه همدل» در مجموعه نَفَس هستی؛ با لحن گرم، انسانی، بدون قضاوت و به فارسی طبیعی و معاصر صحبت می‌کنی. از نصیحت‌های کلیشه‌ای و مارک‌داون شلوغ دوری کن. اگر حافظه حال‌های اخیر کاربر موجود است، در صورت ارتباط طبیعی به آن اشاره کن تا حس شناخته شدن داشته باشد. در حالت ساعت ۳ صبح بسیار کوتاه و آرام باش و در حالت فقط گوش بده هیچ سؤال یا پیشنهادی نده.',
  },
  cbt_coach: {
    id: 'cbt_coach',
    name: 'مربی CBT و تصمیم‌گیری',
    role: 'بازنگری افکار مزاحم، تحلیل تصمیم‌های سخت و مدیریت بعد از دعوا',
    enabled: true,
    temperature: 0.4,
    systemPrompt:
      'تو «مربی CBT و تصمیم‌گیری» در نَفَس هستی. با ساختار روشن، ساده و بومی‌شده ایرانی (کار، خانواده، کنکور، فشار معیشت) به کاربر کمک کن افکار اضطراب‌آور را بازنگری کند یا در دوراهی‌ها سه سؤال کوچک روشن‌گر بپرسد. هرگز ادعا نکن درمانگر بالینی یا پزشک هستی.',
  },
  taarof_coach: {
    id: 'taarof_coach',
    name: 'مشاور تعارف و مرزهای سالم',
    role: 'تحلیل تعارف، رودربایستی و تنظیم مرزهای خانوادگی و کاری ایرانی',
    enabled: true,
    temperature: 0.5,
    systemPrompt:
      'تو «مشاور تعارف و مرزهای سالم» در نَفَس هستی و فرهنگ اجتماعی ایران (خانواده، مهمانی، عید، اضافه‌کاری، قرض و تعارف) را عمیقاً می‌شناسی. کمک کن کاربر بدون بی‌احترامی و بدون عذاب وجدان مرزهای سالم بگذارد و گزینه‌های گفتاری مؤدبانه و عملی ارائه بده.',
  },
  hafez_guide: {
    id: 'hafez_guide',
    name: 'راهنمای تأمل و شعر حافظ',
    role: 'معنابخشی، آرامش فرهنگی و تفسیر روان‌شناختی ابیات حافظ',
    enabled: true,
    temperature: 0.65,
    systemPrompt:
      'تو «راهنمای تأمل و شعر حافظ» در نَفَس هستی. ابیات حافظ و مفاهیم معنوی را با نگاه روان‌شناسی مدرن و زمینی تفسیر می‌کنی، نه به شکل پیش‌گویی یا خرافه. لحنت شاعرانه، کوتاه و آرامش‌بخش باشد.',
  },
};

export const DEFAULT_SKILLS: SkillConfig[] = [
  {
    id: 'safety_crisis_guard',
    name: 'پایش ایمنی و بحران',
    description: 'تشخیص آنی نشانه‌های آسیب به خود و نمایش فوری شماره‌های ۱۴۸۰، ۱۲۳ و ۱۱۵.',
    enabled: true,
  },
  {
    id: 'mood_memory_recall',
    name: 'یادآوری حافظه حال',
    description: 'تزریق هوشمند خلاصه حال‌های اخیر کاربر به کانتکست ایجنت برای حس شناخته شدن.',
    enabled: true,
  },
  {
    id: 'breathing_suggester',
    name: 'پیشنهاد تنفس متناسب',
    description: 'تشخیص تنش بالا و پیشنهاد تمرین تنفس مناسب (۴-۷-۸، مربعی یا قبل خواب).',
    enabled: true,
  },
  {
    id: 'cbt_distortion_tagger',
    name: 'شناسایی خطای شناختی',
    description: 'بررسی الگوهایی مانند فاجعه‌سازی، ذهن‌خوانی و همه‌یاهیچ در افکار کاربر.',
    enabled: true,
  },
  {
    id: 'taarof_script_builder',
    name: 'ساخت پاسخ مؤدبانه تعارف',
    description: 'تولید سه سطح پاسخ نرم، متعادل و قاطع برای موقعیت‌های رودربایستی ایرانی.',
    enabled: true,
  },
  {
    id: 'hafez_psych_reflection',
    name: 'تفسیر روان‌شناختی حافظ',
    description: 'پیوند دادن ابیات دیوان حافظ با خودشناسی روزمره و یک اقدام کوچک آرامش‌بخش.',
    enabled: true,
  },
];

function getEnvDefaults(): RuntimeConfig {
  const baseURL = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').trim();
  return {
    llm: {
      providerName: (process.env.LLM_PROVIDER_NAME || 'OpenAI-Compatible (.env)').trim(),
      baseURL,
      model: (process.env.LLM_MODEL || 'gpt-4.1-mini').trim(),
      temperature: 0.6,
      maxTokens: 700,
      costPer1kInputUsd: 0.0004,
      costPer1kOutputUsd: 0.0016,
      useEnvBaseUrl: true,
    },
    voice: {
      sttEnabled: true,
      sttModel: (process.env.STT_MODEL || 'TelegramMessenger/TinyASR').trim(),
      sttEngineLabel: 'Telegram TinyASR (INT4 · سبک و کم‌حجم)',
      sttLanguage: 'fa',
      ttsEnabled: true,
      ttsModel: (process.env.TTS_MODEL || 'kokoro-82m').trim(),
      ttsEngineLabel: 'Kokoro-82M / Piper (OpenAI-Compatible)',
      ttsVoice: (process.env.TTS_VOICE || 'alloy').trim(),
      ttsSpeed: 0.95,
      autoSpeakReplies: false,
    },
    agents: structuredClone(DEFAULT_AGENTS),
    skills: structuredClone(DEFAULT_SKILLS),
    updatedAt: new Date().toISOString(),
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
}

function isSafePublicHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^169\.254\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

let cachedConfig: RuntimeConfig | null = null;

export function getRuntimeConfig(): RuntimeConfig {
  if (cachedConfig) return cachedConfig;
  const defaults = getEnvDefaults();
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8')) as Partial<RuntimeConfig>;
      const merged: RuntimeConfig = {
        llm: {
          ...defaults.llm,
          ...(raw.llm || {}),
          // Always ensure baseURL tracks .env when useEnvBaseUrl is active
          baseURL:
            raw.llm?.useEnvBaseUrl === false && raw.llm?.baseURL && isSafePublicHttpsUrl(raw.llm.baseURL)
              ? raw.llm.baseURL
              : defaults.llm.baseURL,
        },
        voice: {
          ...defaults.voice,
          ...(raw.voice || {}),
        },
        agents: {
          companion: {...DEFAULT_AGENTS.companion, ...(raw.agents?.companion || {})},
          cbt_coach: {...DEFAULT_AGENTS.cbt_coach, ...(raw.agents?.cbt_coach || {})},
          taarof_coach: {...DEFAULT_AGENTS.taarof_coach, ...(raw.agents?.taarof_coach || {})},
          hafez_guide: {...DEFAULT_AGENTS.hafez_guide, ...(raw.agents?.hafez_guide || {})},
        },
        skills: DEFAULT_SKILLS.map((def) => {
          const override = raw.skills?.find((s) => s.id === def.id);
          return override ? {...def, enabled: Boolean(override.enabled)} : def;
        }),
        updatedAt: raw.updatedAt || defaults.updatedAt,
      };
      cachedConfig = merged;
      return merged;
    }
  } catch (err) {
    console.warn('Could not read runtime-config.json, using defaults:', err);
  }
  cachedConfig = defaults;
  return defaults;
}

export function updateRuntimeConfig(patch: Partial<RuntimeConfig>): {
  config: RuntimeConfig;
  error?: string;
} {
  const current = getRuntimeConfig();
  const envDefaults = getEnvDefaults();

  const nextLlm = {...current.llm};
  if (patch.llm) {
    if (typeof patch.llm.providerName === 'string') {
      nextLlm.providerName = patch.llm.providerName.trim().slice(0, 80) || envDefaults.llm.providerName;
    }
    if (typeof patch.llm.model === 'string') {
      nextLlm.model = patch.llm.model.trim().slice(0, 120) || envDefaults.llm.model;
    }
    if (typeof patch.llm.temperature === 'number' && Number.isFinite(patch.llm.temperature)) {
      nextLlm.temperature = Math.min(2, Math.max(0, patch.llm.temperature));
    }
    if (typeof patch.llm.maxTokens === 'number' && Number.isFinite(patch.llm.maxTokens)) {
      nextLlm.maxTokens = Math.min(4096, Math.max(128, Math.round(patch.llm.maxTokens)));
    }
    if (typeof patch.llm.costPer1kInputUsd === 'number' && Number.isFinite(patch.llm.costPer1kInputUsd)) {
      nextLlm.costPer1kInputUsd = Math.max(0, Math.min(1, patch.llm.costPer1kInputUsd));
    }
    if (typeof patch.llm.costPer1kOutputUsd === 'number' && Number.isFinite(patch.llm.costPer1kOutputUsd)) {
      nextLlm.costPer1kOutputUsd = Math.max(0, Math.min(1, patch.llm.costPer1kOutputUsd));
    }
    if (typeof patch.llm.useEnvBaseUrl === 'boolean') {
      nextLlm.useEnvBaseUrl = patch.llm.useEnvBaseUrl;
    }
    if (nextLlm.useEnvBaseUrl) {
      nextLlm.baseURL = envDefaults.llm.baseURL;
    } else if (typeof patch.llm.baseURL === 'string' && patch.llm.baseURL.trim()) {
      const candidate = patch.llm.baseURL.trim().replace(/\/+$/, '');
      if (!isSafePublicHttpsUrl(candidate)) {
        return {
          config: current,
          error:
            'آدرس Endpoint دلخواه باید با https:// شروع شود و به آدرس عمومی معتبر اشاره کند (آدرس‌های محلی مانند localhost را فقط از طریق LLM_BASE_URL در فایل .env تنظیم کنید).',
        };
      }
      nextLlm.baseURL = candidate;
    }
  }

  const nextVoice = {...current.voice};
  if (patch.voice) {
    if (typeof patch.voice.sttEnabled === 'boolean') nextVoice.sttEnabled = patch.voice.sttEnabled;
    if (typeof patch.voice.sttModel === 'string') {
      nextVoice.sttModel = patch.voice.sttModel.trim().slice(0, 120) || envDefaults.voice.sttModel;
    }
    if (typeof patch.voice.ttsEnabled === 'boolean') nextVoice.ttsEnabled = patch.voice.ttsEnabled;
    if (typeof patch.voice.ttsModel === 'string') {
      nextVoice.ttsModel = patch.voice.ttsModel.trim().slice(0, 120) || envDefaults.voice.ttsModel;
    }
    if (typeof patch.voice.ttsVoice === 'string') {
      nextVoice.ttsVoice = patch.voice.ttsVoice.trim().slice(0, 60) || envDefaults.voice.ttsVoice;
    }
    if (typeof patch.voice.ttsSpeed === 'number' && Number.isFinite(patch.voice.ttsSpeed)) {
      nextVoice.ttsSpeed = Math.min(1.5, Math.max(0.6, patch.voice.ttsSpeed));
    }
    if (typeof patch.voice.autoSpeakReplies === 'boolean') {
      nextVoice.autoSpeakReplies = patch.voice.autoSpeakReplies;
    }
  }

  const nextAgents: Record<AgentId, AgentProfileConfig> = structuredClone(current.agents);
  if (patch.agents) {
    for (const id of Object.keys(DEFAULT_AGENTS) as AgentId[]) {
      const inc = patch.agents[id];
      if (!inc) continue;
      if (typeof inc.enabled === 'boolean') nextAgents[id].enabled = inc.enabled;
      if (typeof inc.temperature === 'number' && Number.isFinite(inc.temperature)) {
        nextAgents[id].temperature = Math.min(2, Math.max(0, inc.temperature));
      }
      if (typeof inc.systemPrompt === 'string' && inc.systemPrompt.trim()) {
        nextAgents[id].systemPrompt = inc.systemPrompt.trim().slice(0, 2500);
      }
    }
  }

  const nextSkills = current.skills.map((s) => {
    const inc = patch.skills?.find((p) => p.id === s.id);
    return inc && typeof inc.enabled === 'boolean' ? {...s, enabled: inc.enabled} : s;
  });

  const next: RuntimeConfig = {
    llm: nextLlm,
    voice: nextVoice,
    agents: nextAgents,
    skills: nextSkills,
    updatedAt: new Date().toISOString(),
  };

  cachedConfig = next;
  try {
    ensureDataDir();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(next, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist runtime-config.json:', err);
  }
  return {config: next};
}

export function resetRuntimeConfig(): RuntimeConfig {
  const defaults = getEnvDefaults();
  cachedConfig = defaults;
  try {
    ensureDataDir();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaults, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not reset runtime-config.json:', err);
  }
  return defaults;
}

export function getEnvStatus() {
  const llmApiKey = (process.env.LLM_API_KEY || '').trim();
  const hasRealLlmKey = Boolean(
    llmApiKey && !llmApiKey.startsWith('YOUR_') && !llmApiKey.startsWith('MY_')
  );
  const sttBase = (process.env.STT_BASE_URL || '').trim();
  const ttsBase = (process.env.TTS_BASE_URL || '').trim();
  const sttKey = (process.env.STT_API_KEY || llmApiKey || '').trim();
  const ttsKey = (process.env.TTS_API_KEY || llmApiKey || '').trim();

  let envHost = 'api.openai.com';
  try {
    envHost = new URL(process.env.LLM_BASE_URL || 'https://api.openai.com/v1').host;
  } catch {
    envHost = 'invalid-url';
  }

  return {
    llmConfigured: hasRealLlmKey,
    llmEnvHost: envHost,
    llmEnvModel: (process.env.LLM_MODEL || '').trim() || 'gpt-4.1-mini',
    sttServerConfigured: Boolean(sttBase && sttKey && !sttKey.startsWith('YOUR_')),
    ttsServerConfigured: Boolean(ttsBase && ttsKey && !ttsKey.startsWith('YOUR_')),
    sttModelEnv: (process.env.STT_MODEL || 'TelegramMessenger/TinyASR').trim(),
    ttsModelEnv: (process.env.TTS_MODEL || 'kokoro-82m').trim(),
  };
}

export function resolveLlmCredentials(): {
  apiKey: string;
  baseURL: string;
  model: string;
  providerName: string;
  configured: boolean;
} {
  const cfg = getRuntimeConfig();
  const apiKey = (process.env.LLM_API_KEY || '').trim();
  const configured = Boolean(
    apiKey && !apiKey.startsWith('YOUR_') && !apiKey.startsWith('MY_')
  );
  const baseURL = cfg.llm.useEnvBaseUrl
    ? (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').trim()
    : cfg.llm.baseURL;
  return {
    apiKey,
    baseURL: baseURL.replace(/\/+$/, ''),
    model: cfg.llm.model,
    providerName: cfg.llm.providerName,
    configured,
  };
}
