import {useEffect, useRef, useState} from 'react';
import {
  Moon,
  RotateCcw,
  Send,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import {buildMoodMemorySummary, toPersianDigits} from '../lib/storage';
import {speakPersian} from '../lib/voiceService';
import type {
  ChatMessage,
  CompanionMode,
  CompanionPersona,
  MoodEntry,
  PrivacySettings,
} from '../types';
import {SafetyBanner} from './SafetyBanner';
import {TellMePanel} from './TellMePanel';
import {SpeakButton, VoiceDictateButton} from './VoiceControls';

interface CompanionViewProps {
  messages: ChatMessage[];
  onChangeMessages: (next: ChatMessage[]) => void;
  moods: MoodEntry[];
  privacy: PrivacySettings;
  onOpenPrivacy: () => void;
  mode: CompanionMode;
  onChangeMode: (mode: CompanionMode) => void;
  onGoToBreathe: () => void;
  initialSubTab?: 'chat' | 'tellme';
}

const PERSONAS: Array<{id: CompanionPersona; label: string; desc: string}> = [
  {id: 'kind-friend', label: 'دوست مهربان', desc: 'صمیمی و بی‌قضاوت'},
  {id: 'calm-counselor', label: 'مشاور آرام', desc: 'منظم و مبتنی بر بازنگری فکر'},
  {id: 'wise-elder', label: 'پیر دانا', desc: 'لطیف و پرحوصله'},
];

const MODES: Array<{id: CompanionMode; label: string; hint: string}> = [
  {id: 'default', label: 'همراه عادی', hint: 'انتخاب هوشمند راهنمای مناسب با حرف‌های تو'},
  {id: 'night-3am', label: 'ساعت ۳ صبح', hint: 'پاسخ‌های کوتاه‌تر و آرام‌تر در حالت شبانه'},
  {id: 'just-listen', label: 'فقط گوش بده', hint: 'بدون سؤال، بدون نصیحت و بدون پیشنهاد'},
  {id: 'anger-vent', label: 'تخلیه خشم', hint: 'هر چه در دل داری خالی کن، بدون قضاوت'},
  {id: 'hard-decision', label: 'تصمیم سخت', hint: 'همراهی با ۳ سؤال روشن‌گر برای تصمیم آرام'},
  {id: 'after-fight', label: 'بعد از دعوا', hint: 'تفکیک آنچه در کنترل توست و آنچه نیست'},
];

const AGENT_NAMES: Record<string, string> = {
  companion: 'همراه همدل',
  cbt_coach: 'مربی بازنگری افکار',
  taarof_coach: 'مشاور تعارف',
  hafez_guide: 'راهنمای حافظ',
  safety_guard: 'مراقب ایمنی',
};

const QUICK_STARTERS: Record<CompanionMode, string[]> = {
  default: [
    'امروز بی‌دلیل خسته‌ام و حوصله حرف زدن ندارم',
    'عمه‌ام اصرار دارد جمعه برویم مهمانی ولی من خیلی خسته‌ام',
    'یک بیت آرامش‌بخش از حافظ با نگاه روان‌شناسی بگو',
  ],
  'night-3am': [
    'خوابم نمی‌بره و فکرم آروم نمی‌شه',
    'الان بیدارم و دلم گرفته',
  ],
  'just-listen': [
    'فقط می‌خوام یکی بشنوه که خیلی خسته‌ام',
    'یک حرف ناگفته دارم که به کسی نگفتم',
  ],
  'anger-vent': [
    'از برخورد امروز همکارم خیلی عصبانی‌ام',
    'خسته شدم از اینکه همیشه باید کوتاه بیام',
  ],
  'hard-decision': [
    'نمی‌دونم این کار رو قبول کنم یا نه',
    'توی یک دوراهی کاری و خانوادگی گیر کردم',
  ],
  'after-fight': [
    'الان با خانواده‌ام بحثم شد و دلم آشوبه',
    'بعد از دعوای کاری ضربان قلبم بالاست',
  ],
};

function getOrCreateThreadId(): string {
  try {
    const key = 'nafas_langgraph_thread_id';
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const next = `th-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(key, next);
    return next;
  } catch {
    return 'default-thread';
  }
}

export function CompanionView({
  messages,
  onChangeMessages,
  moods,
  privacy,
  onOpenPrivacy,
  mode,
  onChangeMode,
  onGoToBreathe,
  initialSubTab = 'chat',
}: CompanionViewProps) {
  const [subTab, setSubTab] = useState<'chat' | 'tellme'>(initialSubTab);
  const [persona, setPersona] = useState<CompanionPersona>('kind-friend');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [safetyVisible, setSafetyVisible] = useState(false);
  const [showMemoryPreview, setShowMemoryPreview] = useState(false);
  const [threadId, setThreadId] = useState<string>(getOrCreateThreadId);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const memorySummary = privacy.shareMoodMemory ? buildMoodMemorySummary(moods) : '';

  useEffect(() => {
    fetch('/api/admin/config')
      .then((r) => r.json())
      .then((d: {config?: {voice?: {autoSpeakReplies?: boolean}}}) => {
        if (d.config?.voice?.autoSpeakReplies) setAutoSpeak(true);
      })
      .catch(() => {
        // ignore quietly
      });
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    if (privacy.localOnlyMode) {
      setErrorMsg('حالت کاملاً محلی فعال است و پیام به سرور ارسال نمی‌شود. برای گفتگو، این گزینه را از مرکز شفافیت داده‌ها خاموش کن.');
      return;
    }

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const updatedHistory = [...messages, userMsg];
    onChangeMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/companion', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          threadId,
          message: clean,
          persona,
          mode,
          memorySummary,
          history: updatedHistory.slice(-8).map((m) => ({role: m.role, text: m.text})),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        safetyAlert?: boolean;
        agent?: string;
        skillsUsed?: string[];
        suggestedBreathId?: string | null;
        usage?: {
          model: string;
          totalTokens: number;
          latencyMs: number;
        };
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || 'پاسخی دریافت نشد. تنظیمات دستیار را در بخش «تنظیمات و مصرف» بررسی کن.');
        setLoading(false);
        return;
      }

      if (data.safetyAlert) {
        setSafetyVisible(true);
      }

      const replyText = data.reply || 'شنیدم.';
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        safetyAlert: Boolean(data.safetyAlert),
        agent: data.agent,
        skillsUsed: data.skillsUsed,
        suggestedBreathId: data.suggestedBreathId,
        totalTokens: data.usage?.totalTokens,
        latencyMs: data.usage?.latencyMs,
        model: data.usage?.model,
        createdAt: new Date().toISOString(),
      };
      onChangeMessages([...updatedHistory, assistantMsg]);

      if (autoSpeak && !data.safetyAlert) {
        void speakPersian(replyText);
      }
    } catch {
      setErrorMsg('ارتباط با سرور گفتگو برقرار نشد. چند لحظه دیگر دوباره تلاش کن.');
    } finally {
      setLoading(false);
    }
  };

  const resetThread = () => {
    const fresh = `th-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      localStorage.setItem('nafas_langgraph_thread_id', fresh);
    } catch {
      // ignore
    }
    setThreadId(fresh);
    onChangeMessages([]);
    setSafetyVisible(false);
  };

  const currentModeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div className="space-y-8 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
            همراهی هوشمند با حافظه گفتگو، شناخت حال‌های اخیر و گفتگوی صوتی
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            {mode === 'night-3am' ? 'همراهی در سکوت شب' : 'همراه هوشمند با حافظه'}
          </h1>
          <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">
            {currentModeMeta.hint}
          </p>
        </div>

        {/* Sub-tab & Persona Switcher */}
        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631]">
            <button
              type="button"
              onClick={() => setSubTab('chat')}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === 'chat'
                  ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                  : 'text-[#56605D] dark:text-[#9BA8A4]'
              }`}
            >
              چت‌بات هوشمند
            </button>
            <button
              type="button"
              onClick={() => setSubTab('tellme')}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === 'tellme'
                  ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                  : 'text-[#56605D] dark:text-[#9BA8A4]'
              }`}
            >
              به من بگو
            </button>
          </div>

          {subTab === 'chat' && (
            <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631]">
              {PERSONAS.map((p) => {
                const active = persona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersona(p.id)}
                    className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                        : 'text-[#56605D] dark:text-[#9BA8A4] hover:text-[#18211F] dark:hover:text-[#F0ECE4]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {subTab === 'tellme' ? (
        <TellMePanel moods={moods} privacy={privacy} />
      ) : (
        <>
          {/* Mode Selection Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeMode(m.id)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                  : 'border border-[#DFD6C7] dark:border-[#223430] sanctuary-card text-[#4F5956] dark:text-[#B2BCB8] hover:border-[#155249] dark:hover:border-[#7CC4B4]'
              }`}
            >
              {m.id === 'night-3am' && <Moon className="h-3.5 w-3.5" />}
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {safetyVisible && <SafetyBanner />}

      {privacy.localOnlyMode && (
        <div className="rounded-2xl border border-[#DFD6C7] dark:border-[#223430] bg-[#EFEAE0]/70 dark:bg-[#14201E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#18211F] dark:text-[#F0ECE4]">
            <ShieldCheck className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4] shrink-0" />
            <span>حالت کاملاً محلی روشن است؛ پیامی به سرور ارسال نمی‌شود.</span>
          </div>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4] underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            تغییر در شفافیت داده‌ها
          </button>
        </div>
      )}

      {/* Main Split: Chat Canvas + Transparent Memory Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col rounded-3xl border border-[#E5DDD0] dark:border-[#1F302C] sanctuary-card min-h-[480px] max-h-[70vh]">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.length === 0 ? (
              <div className="py-10 space-y-6 text-center max-w-md mx-auto">
                <p className="font-poetic text-2xl text-[#18211F] dark:text-[#F0ECE4]">
                  {mode === 'night-3am'
                    ? 'شب آرام است. اگر چیزی در ذهنت می‌چرخد، کوتاه برایم بنویس.'
                    : 'هر چه در ذهنت هست بگو؛ سیستم هوشمندانه به ایجنت مناسب وصل می‌شود.'}
                </p>
                <div className="flex flex-col gap-2.5 text-right">
                  {QUICK_STARTERS[mode].map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void sendMessage(starter)}
                      className="min-h-[44px] rounded-xl border border-[#E5DDD0] dark:border-[#273A35] bg-[#F7F4EE] dark:bg-[#172421] px-4 py-2.5 text-xs sm:text-sm text-[#18211F] dark:text-[#F0ECE4] hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors cursor-pointer text-right"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col gap-1.5 ${m.role === 'user' ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-[1.85] whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#E2EFEA] dark:bg-[#1A322C] text-[#142925] dark:text-[#EAF3F0]'
                        : 'bg-[#F7F4EE] dark:bg-[#182623] text-[#18211F] dark:text-[#F0ECE4] border border-[#E4ECE6] dark:border-[#273A35]'
                    }`}
                  >
                    {m.text}
                  </div>

                  {m.role === 'assistant' && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E7774] dark:text-[#889692] px-1">
                      <SpeakButton text={m.text} label="پخش صوتی" />
                      {m.agent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{AGENT_NAMES[m.agent] || m.agent}</span>
                        </>
                      )}
                      {typeof m.totalTokens === 'number' && m.totalTokens > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{toPersianDigits(m.totalTokens)} توکن</span>
                        </>
                      )}
                      {typeof m.latencyMs === 'number' && m.latencyMs > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {toPersianDigits((m.latencyMs / 1000).toFixed(1))} ثانیه
                          </span>
                        </>
                      )}
                      {m.suggestedBreathId && (
                        <button
                          type="button"
                          onClick={onGoToBreathe}
                          className="inline-flex items-center gap-1 text-[#155249] dark:text-[#7CC4B4] font-medium hover:underline cursor-pointer"
                        >
                          <Wind className="h-3 w-3" />
                          <span>تمرین تنفس پیشنهادی</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-end">
                <div className="rounded-2xl bg-[#F7F4EE] dark:bg-[#182623] border border-[#E4ECE6] dark:border-[#273A35] px-4 py-3 text-xs text-[#56605D] dark:text-[#9BA8A4]">
                  در حال گوش دادن و نوشتن پاسخ...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {errorMsg && (
            <div className="px-5 py-2.5 text-xs text-[#94473A] dark:text-[#E59D90] border-t border-[#F0DCD6] dark:border-[#3A241F] bg-[#FBF2EF] dark:bg-[#221614]">
              {errorMsg}
            </div>
          )}

          {/* Composer with unified TinyASR STT voice dictation */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="border-t border-[#E4ECE6] dark:border-[#21312E] p-3 sm:p-4 flex items-end gap-2.5"
          >
            <VoiceDictateButton
              compact
              preferLocal={privacy.localOnlyMode}
              onTranscript={(txt) =>
                setInput((prev) => (prev ? `${prev} ${txt}` : txt))
              }
              onError={(msg) => setErrorMsg(msg)}
              label="گفتگو با صدا"
            />

            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder={
                mode === 'anger-vent'
                  ? 'هر چقدر می‌خواهی خالی کن...'
                  : 'بنویس یا با میکروفون بگو...'
              }
              className="flex-1 min-h-[44px] max-h-32 resize-none rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-4 py-2.5 text-sm text-[#18211F] dark:text-[#F0ECE4] placeholder:text-[#748883] focus:outline-none focus:border-[#155249] dark:focus:border-[#7CC4B4]"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412] hover:bg-[#0F3E37] disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              aria-label="ارسال پیام"
            >
              <Send className="h-4 w-4 rotate-180" />
            </button>
          </form>
        </div>

        {/* Memory & Controls Rail */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 pb-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                حافظه حال‌های اخیر
              </h2>
              <span className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                {privacy.shareMoodMemory && !privacy.localOnlyMode ? 'روشن' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
              {memorySummary
                ? `نَفَس بر اساس ${toPersianDigits(Math.min(moods.length, 6))} ثبت حال اخیرت زمینه‌ی گفتگو را درک می‌کند.`
                : 'هنوز ثبت حالی برای یادآوری وجود ندارد یا اشتراک حافظه خاموش است.'}
            </p>
            {memorySummary && (
              <button
                type="button"
                onClick={() => setShowMemoryPreview((v) => !v)}
                className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
              >
                {showMemoryPreview ? 'پنهان کردن خلاصه' : 'مشاهده دقیق آنچه یادآوری می‌شود'}
              </button>
            )}
            {showMemoryPreview && memorySummary && (
              <pre className="rounded-xl bg-[#EFEAE0] dark:bg-[#14201E] p-3 text-xs text-[#394A46] dark:text-[#B9CBC6] whitespace-pre-wrap font-sans leading-relaxed">
                {memorySummary}
              </pre>
            )}
          </div>

          <div className="border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 pb-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              نفس کشیدن در میانه گفتگو
            </h2>
            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
              اگر الان فشار بدنی یا تپش قلب داری، ۹۰ ثانیه تنفس آگاهانه قبل از ادامه کمک بزرگی می‌کند.
            </p>
            <button
              type="button"
              onClick={onGoToBreathe}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2 text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A27] cursor-pointer"
            >
              <Wind className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
              <span>شروع تمرین ۹۰ ثانیه</span>
            </button>
          </div>

          <div className="space-y-3">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={resetThread}
                className="inline-flex items-center gap-2 text-xs text-[#56605D] dark:text-[#9BA8A4] hover:text-[#94473A] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>شروع گفتگوی تازه</span>
              </button>
            )}
            <p className="text-[11px] text-[#6E7774] dark:text-[#889692] leading-relaxed">
              جزئیات مصرف و سرعت پاسخ هر گفتگو در بخش «تنظیمات و مصرف» ثبت می‌شود.
            </p>
          </div>
        </aside>
      </div>
        </>
      )}
    </div>
  );
}
