import {useState} from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  Copy,
  Heart,
  RefreshCw,
  ScrollText,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ASSET_IMAGES,
  ESTEKHAREH_RECORDS,
  HAFEZ_POEMS,
  MENTAL_HEALTH_TIPS,
  POSITIVE_AFFIRMATIONS,
  TAAROF_PRESETS,
} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {
  EstekharehEntry,
  EstekharehRecord,
  HafezPoem,
  PrivacySettings,
} from '../types';
import {SafetyBanner} from './SafetyBanner';
import {SpeakButton, VoiceDictateButton} from './VoiceControls';

interface CultureAndRitualViewProps {
  privacy: PrivacySettings;
  estekharehHistory: EstekharehEntry[];
  onAddEstekhareh: (entry: EstekharehEntry) => void;
  onDeleteEstekhareh: (id: string) => void;
  onClearEstekharehHistory: () => void;
  affirmFavs: string[];
  onToggleAffirmFav: (id: string) => void;
  savedTips: string[];
  onToggleSavedTip: (id: string) => void;
  initialSubTab?: 'taarof' | 'hafez' | 'estekhareh' | 'affirmations' | 'tips';
}

interface TaarofResult {
  verdict: string;
  analysis: string;
  softReply: string;
  balancedReply: string;
  firmReply: string;
  microStep: string;
}

interface HafezReflection {
  reflection: string;
  question: string;
  microAction: string;
}

const ESTEKHAREH_COLORS: Record<EstekharehRecord['resultCode'], string> = {
  'very-good': 'text-[#155249] dark:text-[#7CC4B4]',
  good: 'text-[#2D6A57] dark:text-[#86C7B3]',
  neutral: 'text-[#9C7232] dark:text-[#D9BA7C]',
  bad: 'text-[#9D5B45] dark:text-[#E2A18D]',
  'very-bad': 'text-[#94473A] dark:text-[#E59D90]',
};

export function CultureAndRitualView({
  privacy,
  estekharehHistory,
  onAddEstekhareh,
  onDeleteEstekhareh,
  onClearEstekharehHistory,
  affirmFavs,
  onToggleAffirmFav,
  savedTips,
  onToggleSavedTip,
  initialSubTab = 'taarof',
}: CultureAndRitualViewProps) {
  const [subTab, setSubTab] = useState<'taarof' | 'hafez' | 'estekhareh' | 'affirmations' | 'tips'>(
    initialSubTab
  );
  const [tipFilter, setTipFilter] = useState('همه');

  // Ta'arof analyzer state
  const [relation, setRelation] = useState('خانواده یا آشنا');
  const [scenario, setScenario] = useState('');
  const [taarofLoading, setTaarofLoading] = useState(false);
  const [taarofError, setTaarofError] = useState('');
  const [taarofSafety, setTaarofSafety] = useState(false);
  const [taarofResult, setTaarofResult] = useState<TaarofResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Hafez psychological ritual state
  const [intention, setIntention] = useState('');
  const [currentPoem, setCurrentPoem] = useState<HafezPoem | null>(null);
  const [hafezReflection, setHafezReflection] = useState<HafezReflection | null>(null);
  const [hafezLoading, setHafezLoading] = useState(false);
  const [hafezImgFailed, setHafezImgFailed] = useState(false);

  // Estekhareh (Aviny-style) state
  const [estIntention, setEstIntention] = useState('');
  const [estResult, setEstResult] = useState<EstekharehRecord | null>(null);
  const [estImgFailed, setEstImgFailed] = useState(false);

  // Positive Affirmations state
  const [affirmFilter, setAffirmFilter] = useState<string>('همه');
  const [featuredAffirmIdx, setFeaturedAffirmIdx] = useState(0);

  const handleAnalyzeTaarof = async () => {
    if (!scenario.trim() || taarofLoading) return;
    if (privacy.localOnlyMode) {
      setTaarofError(
        'حالت کاملاً محلی روشن است. برای تحلیل هوشمند تعارف‌سنج، این گزینه را از مرکز شفافیت داده‌ها خاموش کن.'
      );
      return;
    }
    setTaarofError('');
    setTaarofSafety(false);
    setTaarofLoading(true);
    try {
      const res = await fetch('/api/taarof', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({scenario: scenario.trim(), relation}),
      });
      const data = (await res.json()) as {
        result?: TaarofResult;
        safetyAlert?: boolean;
        error?: string;
      };
      if (data.safetyAlert) {
        setTaarofSafety(true);
        setTaarofError(data.error || '');
        return;
      }
      if (!res.ok || !data.result) {
        setTaarofError(data.error || 'خطا در تحلیل تعارف. دوباره امتحان کن.');
        return;
      }
      setTaarofResult(data.result);
    } catch {
      setTaarofError('ارتباط با سرویس برقرار نشد.');
    } finally {
      setTaarofLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // clipboard fallback ignored silently
    }
  };

  const handleDrawHafez = async () => {
    const nextIdx = Math.floor(Math.random() * HAFEZ_POEMS.length);
    const chosen = HAFEZ_POEMS[nextIdx];
    setCurrentPoem(chosen);
    setHafezReflection(null);

    if (privacy.localOnlyMode) {
      setHafezReflection({
        reflection: chosen.fallbackReflection,
        question: chosen.fallbackQuestion,
        microAction: chosen.fallbackMicroAction,
      });
      return;
    }

    setHafezLoading(true);
    try {
      const res = await fetch('/api/hafez-reflect', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          couplet: `${chosen.couplet1} / ${chosen.couplet2}`,
          intention: intention.trim(),
        }),
      });
      const data = (await res.json()) as {result?: HafezReflection};
      if (res.ok && data.result?.reflection) {
        setHafezReflection(data.result);
      } else {
        setHafezReflection({
          reflection: chosen.fallbackReflection,
          question: chosen.fallbackQuestion,
          microAction: chosen.fallbackMicroAction,
        });
      }
    } catch {
      setHafezReflection({
        reflection: chosen.fallbackReflection,
        question: chosen.fallbackQuestion,
        microAction: chosen.fallbackMicroAction,
      });
    } finally {
      setHafezLoading(false);
    }
  };

  const handleDrawEstekhareh = () => {
    const picked = ESTEKHAREH_RECORDS[Math.floor(Math.random() * ESTEKHAREH_RECORDS.length)];
    setEstResult(picked);
    onAddEstekhareh({
      id: `est-${Date.now()}`,
      surah: picked.surah,
      ayah: picked.ayah,
      pageNumber: picked.pageNumber,
      resultLevel: picked.resultLevel,
      summary: picked.summary,
      marriageAdvice: picked.marriageAdvice,
      transactionAdvice: picked.transactionAdvice,
      intention: estIntention.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
  };

  const affirmCategories = [
    'همه',
    'ذخیره‌شده',
    ...Array.from(new Set(POSITIVE_AFFIRMATIONS.map((a) => a.category))),
  ];
  const filteredAffirmations = POSITIVE_AFFIRMATIONS.filter((a) => {
    if (affirmFilter === 'همه') return true;
    if (affirmFilter === 'ذخیره‌شده') return affirmFavs.includes(a.id);
    return a.category === affirmFilter;
  });
  const featuredAffirm = POSITIVE_AFFIRMATIONS[featuredAffirmIdx % POSITIVE_AFFIRMATIONS.length];

  return (
    <div className="space-y-10 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
            آیین و فرهنگ ایرانی · همراه با خودشناسی مدرن
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            تعارف‌سنج، حافظ، استخاره و جملات مثبت
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631] self-start">
          {(
            [
              {id: 'taarof', label: 'تعارف‌سنج'},
              {id: 'hafez', label: 'فال حافظ'},
              {id: 'estekhareh', label: 'استخاره (آوینی)'},
              {id: 'affirmations', label: 'جملات مثبت'},
              {id: 'tips', label: 'دانستنی‌ها'},
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === t.id
                  ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                  : 'text-[#56605D] dark:text-[#9BA8A4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. TA'AROF ANALYZER */}
      {subTab === 'taarof' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-2">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                این تعارف است یا درخواست واقعی؟
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                مکالمه یا موقعیتی که از آن رودربایستی داری را بنویس تا تحلیل شود و سه نسخه پاسخ مؤدبانه ایرانی با مرز روشن بگیری.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {TAAROF_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setRelation(p.relation);
                    setScenario(p.scenario);
                    setTaarofResult(null);
                  }}
                  className="min-h-[38px] rounded-lg border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card px-3 py-1.5 text-xs text-[#4F5956] dark:text-[#B2BCB8] hover:border-[#155249] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="نسبت (مثلاً عمه، همکار، دوست، همسایه)..."
              className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 py-2 text-sm text-[#18211F] dark:text-[#F0ECE4]"
            />

            <textarea
              rows={4}
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="جمله‌ای که گفته شده و حس واقعی تو..."
              className="w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-4 text-sm text-[#18211F] dark:text-[#F0ECE4] leading-relaxed"
            />

            {taarofSafety && <SafetyBanner compact />}
            {taarofError && (
              <p className="text-xs text-[#94473A] dark:text-[#E59D90]">{taarofError}</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleAnalyzeTaarof()}
                disabled={!scenario.trim() || taarofLoading}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{taarofLoading ? 'در حال بررسی موقعیت...' : 'تحلیل تعارف و ساخت پاسخ'}</span>
              </button>
              <VoiceDictateButton
                compact={false}
                label="گفتن با صدا"
                preferLocal={privacy.localOnlyMode}
                onTranscript={(txt) =>
                  setScenario((prev) => (prev ? `${prev} ${txt}` : txt))
                }
                onError={(msg) => setTaarofError(msg)}
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            {taarofResult ? (
              <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 space-y-5">
                <div className="space-y-1.5 pb-4 border-b border-[#EFEAE0] dark:border-[#23332F]">
                  <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                    تشخیص: {taarofResult.verdict}
                  </p>
                  <p className="text-sm text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                    {taarofResult.analysis}
                  </p>
                </div>

                <div className="space-y-4">
                  {(
                    [
                      {key: 'soft', label: 'پاسخ نرم و صمیمی', text: taarofResult.softReply},
                      {key: 'bal', label: 'پاسخ متعادل و شفاف', text: taarofResult.balancedReply},
                      {key: 'firm', label: 'پاسخ محترمانه و قاطع', text: taarofResult.firmReply},
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="rounded-2xl bg-[#F7F4EE] dark:bg-[#172421] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4]">
                          {item.label}
                        </span>
                        <div className="flex items-center gap-1">
                          <SpeakButton text={item.text} label="شنیدن" />
                          <button
                            type="button"
                            onClick={() => void handleCopy(item.text, item.key)}
                            className="inline-flex items-center gap-1 text-xs text-[#56605D] dark:text-[#9BA8A4] hover:text-[#18211F] cursor-pointer px-1.5"
                          >
                            {copiedKey === item.key ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#155249] dark:text-[#7CC4B4]" />
                                <span>کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>کپی</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] pt-2 border-t border-[#EFEAE0] dark:border-[#23332F]">
                  قدم کوچک امروز: {taarofResult.microStep}
                </p>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] bg-[#EFEAE0]/45 dark:bg-[#131E1C] p-8 space-y-3">
                <h3 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                  چرا این ابزار بومی مهم است؟
                </h3>
                <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed">
                  در فرهنگ ایرانی، «نه گفتن» اغلب با عذاب وجدان و ترس از ناراحت شدن خانواده یا همکار همراه است. اینجا یاد می‌گیری چطور بدون بی‌احترامی، هم رابطه را نگه داری و هم از آرامش خودت محافظت کنی.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. HAFEZ + PSYCHOLOGICAL REFLECTION */}
      {subTab === 'hafez' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden bg-gradient-to-br from-[#E7DFD2] to-[#D4C9B8] dark:from-[#192825] dark:to-[#13201D]">
              {!hafezImgFailed && (
                <img
                  src={ASSET_IMAGES.hafezStill}
                  alt="دیوان شعر حافظ در نور آرام صبحگاهی"
                  referrerPolicy="no-referrer"
                  onError={() => setHafezImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="space-y-2">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                فال حافظ با تفسیر روان‌شناختی
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                یک بیت از حافظ را می‌خوانیم و می‌بینیم امروز از زاویه خودشناسی و آرامش چه پیامی برای تو دارد.
              </p>
            </div>

            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="نیت یا حال امروزت (اختیاری)..."
              className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 py-2 text-sm text-[#18211F] dark:text-[#F0ECE4]"
            />

            <button
              type="button"
              onClick={() => void handleDrawHafez()}
              disabled={hafezLoading}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-7 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer disabled:opacity-60"
            >
              {currentPoem ? <RefreshCw className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
              <span>
                {hafezLoading
                  ? 'در حال خواندن...'
                  : currentPoem
                    ? 'یک بیت دیگر'
                    : 'نیت کن و دیوان را باز کن'}
              </span>
            </button>
          </div>

          <div className="lg:col-span-7">
            {currentPoem ? (
              <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-6 sm:p-10 space-y-8 animate-soft-fade">
                <div className="text-center space-y-4 pb-6 border-b border-[#E7EEE9] dark:border-[#23332F]">
                  <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                    {currentPoem.title}
                  </p>
                  <p className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8] leading-[1.9]">
                    {currentPoem.couplet1}
                  </p>
                  <p className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8] leading-[1.9]">
                    {currentPoem.couplet2}
                  </p>
                  <div className="flex justify-center pt-1">
                    <SpeakButton
                      text={`${currentPoem.couplet1}. ${currentPoem.couplet2}.${hafezReflection ? ` ${hafezReflection.reflection}` : ''}`}
                      label="خوانش صوتی بیت و تفسیر"
                    />
                  </div>
                </div>

                {hafezLoading ? (
                  <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] text-center">
                    در حال نوشتن تفسیر روان‌شناختی این بیت...
                  </p>
                ) : (
                  hafezReflection && (
                    <div className="space-y-5">
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-semibold text-[#155249] dark:text-[#7CC4B4]">
                          این بیت امروز به تو چه می‌گوید
                        </h3>
                        <p className="text-sm sm:text-base text-[#18211F] dark:text-[#F0ECE4] leading-[1.85]">
                          {hafezReflection.reflection}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-4 border-t border-[#EFEAE0] dark:border-[#23332F]">
                        <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                          سؤال تأمل امروز
                        </h3>
                        <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">
                          {hafezReflection.question}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-4 border-t border-[#EFEAE0] dark:border-[#23332F]">
                        <h3 className="text-sm font-semibold text-[#9C7232] dark:text-[#D9BA7C]">
                          یک کار کوچک برای امروز
                        </h3>
                        <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">
                          {hafezReflection.microAction}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] bg-[#EFEAE0]/40 dark:bg-[#131E1C] p-10 text-center space-y-3">
                <p className="font-poetic text-2xl text-[#155249] dark:text-[#7CC4B4]">
                  چند لحظه چشم ببند، یک نفس عمیق بکش و دیوان را باز کن
                </p>
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4]">
                  آیین شعرخوانی در کنار خودشناسی مدرن، بدون خرافه و پیش‌گویی.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. AVINY-STYLE QURANIC ESTEKHAREH (استخاره طبق سایت آوینی) */}
      {subTab === 'estekhareh' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden bg-gradient-to-br from-[#E7DFD2] to-[#D4C9B8] dark:from-[#192825] dark:to-[#13201D]">
                {!estImgFailed && (
                  <img
                    src={ASSET_IMAGES.estekharehStill}
                    alt="استخاره با قرآن در فضای آرام"
                    referrerPolicy="no-referrer"
                    onError={() => setEstImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                  <ScrollText className="h-4 w-4" />
                  <span>ساختار ۵ سطحی کلاسیک (سبک سایت آوینی)</span>
                </div>
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  استخاره با قرآن کریم
                </h2>
                <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                  پس از تفکر، مشورت و توکل، در سکوت نیت کن. نتیجه به‌صورت محلی ثبت می‌شود تا هر زمان خواستید مرور کنی.
                </p>
              </div>

              <input
                type="text"
                value={estIntention}
                onChange={(e) => setEstIntention(e.target.value)}
                placeholder="موضوع یا نیت (اختیاری — فقط روی دستگاهت ذخیره می‌شود)"
                className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 py-2 text-sm text-[#18211F] dark:text-[#F0ECE4]"
              />

              <button
                type="button"
                onClick={handleDrawEstekhareh}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-7 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer"
              >
                <ScrollText className="h-4 w-4" />
                <span>{estResult ? 'استخاره مجدد' : 'نیت کن و صفحه را بگشا'}</span>
              </button>
            </div>

            <div className="lg:col-span-7">
              {estResult ? (
                <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-6 sm:p-10 space-y-6 animate-soft-fade">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E7EEE9] dark:border-[#23332F]">
                    <div className="space-y-1">
                      <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                        سوره {estResult.surah} · {estResult.ayah} · صفحه{' '}
                        {toPersianDigits(estResult.pageNumber)}
                      </p>
                      <h3
                        className={`font-poetic text-3xl sm:text-4xl font-bold ${ESTEKHAREH_COLORS[estResult.resultCode]}`}
                      >
                        نتیجه: {estResult.resultLevel}
                      </h3>
                    </div>
                    <SpeakButton
                      text={`نتیجه استخاره: ${estResult.resultLevel}. سوره ${estResult.surah}، ${estResult.ayah}. ${estResult.summary}. ازدواج: ${estResult.marriageAdvice}. معامله: ${estResult.transactionAdvice}`}
                      label="خوانش صوتی"
                    />
                  </div>

                  <div className="space-y-3 text-center py-2">
                    <p
                      className="font-poetic text-2xl sm:text-[1.7rem] text-[#18211F] dark:text-[#F4F0E8] leading-[2]"
                      dir="rtl"
                    >
                      {estResult.arabicSnippet}
                    </p>
                    <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed">
                      «{estResult.translation}»
                    </p>
                  </div>

                  <div className="space-y-4 pt-5 border-t border-[#EFEAE0] dark:border-[#23332F] text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4]">
                        نتیجه کلی
                      </p>
                      <p className="text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                        {estResult.summary}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="rounded-2xl bg-[#F7F4EE] dark:bg-[#172421] p-4 space-y-1">
                        <p className="text-xs font-semibold text-[#9C7232] dark:text-[#D9BA7C]">
                          در مورد ازدواج
                        </p>
                        <p className="text-xs sm:text-sm text-[#394A46] dark:text-[#CBD9D5] leading-relaxed">
                          {estResult.marriageAdvice}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#F7F4EE] dark:bg-[#172421] p-4 space-y-1">
                        <p className="text-xs font-semibold text-[#9C7232] dark:text-[#D9BA7C]">
                          در مورد معامله و کار
                        </p>
                        <p className="text-xs sm:text-sm text-[#394A46] dark:text-[#CBD9D5] leading-relaxed">
                          {estResult.transactionAdvice}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] pt-1">
                      توصیه اخلاقی و آرامشی: {estResult.advice}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] bg-[#EFEAE0]/40 dark:bg-[#131E1C] p-10 text-center space-y-3">
                  <p className="font-poetic text-2xl text-[#155249] dark:text-[#7CC4B4]">
                    پس از مشورت و تدبر، با آرامش نیت کن
                  </p>
                  <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                    در سبک سنتی آوینی، نتایج در ۵ سطح «بسیار خوب»، «خوب»، «میانه»، «بد» و «بسیار بد» همراه با راهنمای ازدواج و معامله نمایش داده می‌شود.
                  </p>
                </div>
              )}
            </div>
          </div>

          {estekharehHistory.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#E5DDD0] dark:border-[#23332F]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                  تاریخچه استخاره‌های اخیر ({toPersianDigits(estekharehHistory.length)})
                </h3>
                <button
                  type="button"
                  onClick={onClearEstekharehHistory}
                  className="text-xs font-medium text-[#94473A] dark:text-[#E59D90] hover:underline cursor-pointer"
                >
                  پاک کردن تاریخچه
                </button>
              </div>
              <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F]">
                {estekharehHistory.slice(0, 12).map((h) => (
                  <div
                    key={h.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-medium text-[#18211F] dark:text-[#F0ECE4]">
                        سوره {h.surah} ({h.ayah}) · {h.resultLevel}
                      </p>
                      {h.intention && (
                        <p className="text-xs text-[#6E7774] dark:text-[#889692] truncate">
                          نیت: {h.intention}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                        {new Date(h.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteEstekhareh(h.id)}
                        className="min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                        aria-label="حذف استخاره"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. POSITIVE AFFIRMATIONS (جملات مثبت) */}
      {subTab === 'affirmations' && (
        <div className="space-y-8">
          <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-6 sm:p-10 text-center space-y-5">
            <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
              جمله تأکیدی برگزیده · {featuredAffirm.category}
            </p>
            <p className="font-poetic text-2xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8] leading-[1.7] max-w-2xl mx-auto">
              «{featuredAffirm.text}»
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <SpeakButton text={featuredAffirm.text} label="خوانش آرام" />
              <button
                type="button"
                onClick={() => onToggleAffirmFav(featuredAffirm.id)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                  affirmFavs.includes(featuredAffirm.id)
                    ? 'border-[#155249] bg-[#E2EFEA] text-[#155249] dark:bg-[#1A322C] dark:text-[#7CC4B4] dark:border-[#7CC4B4]'
                    : 'border-[#D5C9B6] dark:border-[#2A3E39] text-[#4F5956] dark:text-[#B2BCB8]'
                }`}
              >
                <Heart className="h-3.5 w-3.5" />
                <span>
                  {affirmFavs.includes(featuredAffirm.id) ? 'ذخیره شده' : 'ذخیره در علاقه‌مندی‌ها'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFeaturedAffirmIdx((i) => i + 1)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-4 py-1.5 text-xs font-medium text-white dark:text-[#0C1412] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>جمله بعدی</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {affirmCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAffirmFilter(cat)}
                className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  affirmFilter === cat
                    ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                    : 'border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card text-[#4F5956] dark:text-[#B2BCB8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredAffirmations.length === 0 ? (
            <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-6">
              هنوز جمله‌ای را در این دسته ذخیره نکرده‌ای.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAffirmations.map((item) => {
                const fav = affirmFavs.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">{item.category}</p>
                      <p className="text-base text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#EFEAE0] dark:border-[#23332F]">
                      <SpeakButton text={item.text} label="شنیدن" />
                      <button
                        type="button"
                        onClick={() => onToggleAffirmFav(item.id)}
                        className={`inline-flex items-center gap-1 text-xs cursor-pointer ${
                          fav
                            ? 'text-[#155249] dark:text-[#7CC4B4] font-medium'
                            : 'text-[#6E7774] dark:text-[#889692]'
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5" />
                        <span>{fav ? 'ذخیره شده' : 'ذخیره'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. MENTAL HEALTH TIPS & MICRO-READS (ترفندها و دانستنی‌های سلامت روان) */}
      {subTab === 'tips' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                مطالعه کوتاه و کاربردی · قابل ذخیره برای روزهای شلوغ
              </p>
              <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                ترفندها و دانستنی‌های سلامت روان
              </h2>
            </div>
            <span className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
              {toPersianDigits(savedTips.length)} نکته ذخیره شده
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              'همه',
              'ذخیره‌شده',
              ...Array.from(new Set(MENTAL_HEALTH_TIPS.map((t) => t.category))),
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTipFilter(cat)}
                className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  tipFilter === cat
                    ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                    : 'border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card text-[#4F5956] dark:text-[#B2BCB8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {(() => {
            const list = MENTAL_HEALTH_TIPS.filter((t) => {
              if (tipFilter === 'همه') return true;
              if (tipFilter === 'ذخیره‌شده') return savedTips.includes(t.id);
              return t.category === tipFilter;
            });
            if (list.length === 0) {
              return (
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-6">
                  هنوز دانستنی‌ای در این دسته ذخیره نکرده‌ای.
                </p>
              );
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {list.map((tip) => {
                  const saved = savedTips.includes(tip.id);
                  return (
                    <article
                      key={tip.id}
                      className="sanctuary-card rounded-[24px] p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#9C7232] dark:text-[#D9BA7C] font-medium">
                            {tip.category} · {tip.readTime}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleSavedTip(tip.id)}
                            className={`inline-flex items-center gap-1 cursor-pointer ${
                              saved
                                ? 'text-[#155249] dark:text-[#7CC4B4] font-semibold'
                                : 'text-[#6E7774] dark:text-[#889692]'
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>{saved ? 'ذخیره شد' : 'ذخیره'}</span>
                          </button>
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4] leading-snug">
                          {tip.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-[1.85]">
                          {tip.summary}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#EFEAE0] dark:border-[#23332F] space-y-2">
                        <p className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4] leading-relaxed">
                          تمرین کوتاه: {tip.practice}
                        </p>
                        <SpeakButton text={`${tip.title}. ${tip.summary} ${tip.practice}`} label="شنیدن" />
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

