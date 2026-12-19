import {useEffect, useRef, useState} from 'react';
import {
  Check,
  Mic,
  Pill,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import {
  GAD7_OPTIONS,
  GAD7_QUESTIONS,
  KONKOOR_7DAY_PLAN,
  MOOD_OPTIONS,
} from '../data/persianContent';
import {getTodayIsoDate, toPersianDigits} from '../lib/storage';
import type {
  FamilyMoodMember,
  KonkoorProgress,
  MoodId,
  PrivacySettings,
  VoiceMemoryItem,
} from '../types';
import {SpeakButton, VoiceDictateButton} from './VoiceControls';

interface SpecialModesViewProps {
  konkoor: KonkoorProgress;
  onUpdateKonkoor: (next: KonkoorProgress) => void;
  familyMoods: FamilyMoodMember[];
  onUpdateFamilyMoods: (next: FamilyMoodMember[]) => void;
  memories: VoiceMemoryItem[];
  onUpdateMemories: (next: VoiceMemoryItem[]) => boolean;
  privacy: PrivacySettings;
  onUpdatePrivacy: (next: PrivacySettings) => void;
  onQuickMoodFromSenior: (mood: MoodId) => void;
  initialSubTab?: 'senior' | 'konkoor' | 'family';
}

const FAMILY_ROLES: Array<FamilyMoodMember['role']> = [
  'من',
  'مادر',
  'پدر',
  'همسر',
  'خواهر / برادر',
];

export function SpecialModesView({
  konkoor,
  onUpdateKonkoor,
  familyMoods,
  onUpdateFamilyMoods,
  memories,
  onUpdateMemories,
  privacy,
  onUpdatePrivacy,
  onQuickMoodFromSenior,
  initialSubTab = 'senior',
}: SpecialModesViewProps) {
  const [subTab, setSubTab] = useState<'senior' | 'konkoor' | 'family'>(initialSubTab);

  // Senior voice recording (MediaRecorder for Audio Memory Album)
  const [isRecording, setIsRecording] = useState(false);
  const [memoryTitle, setMemoryTitle] = useState('');
  const [recordError, setRecordError] = useState('');
  const [seniorFeedback, setSeniorFeedback] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);

  // GAD-7 quiz state
  const [gadAnswers, setGadAnswers] = useState<Array<number | null>>(
    Array(7).fill(null)
  );
  const [showGadResult, setShowGadResult] = useState(false);

  // Family circle new role selector
  const [selectedRole, setSelectedRole] = useState<FamilyMoodMember['role']>('من');

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const today = getTodayIsoDate();
  const medTakenToday = privacy.medicationTakenDate === today;

  const startMemoryRecording = async () => {
    setRecordError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('این مرورگر اجازه ضبط صدا را نمی‌دهد.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      recordStartRef.current = Date.now();
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {type: 'audio/webm'});
        const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || '');
          const newItem: VoiceMemoryItem = {
            id: `mem-${Date.now()}`,
            title:
              memoryTitle.trim() ||
              `خاطره ${new Date().toLocaleDateString('fa-IR', {month: 'long', day: 'numeric'})}`,
            createdAt: new Date().toISOString(),
            durationSec,
            audioDataUrl: dataUrl,
          };
          const ok = onUpdateMemories([newItem, ...memories]);
          if (!ok) {
            setRecordError('حافظه مرورگر پر شده است. لطفاً یک خاطره قدیمی‌تر را حذف کن.');
          } else {
            setMemoryTitle('');
            setSeniorFeedback('خاطره صوتی در آلبوم ذخیره شد.');
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setIsRecording(true);
    } catch {
      setRecordError('دسترسی به میکروفون داده نشد.');
    }
  };

  const stopMemoryRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const gadAllAnswered = gadAnswers.every((x) => x !== null);
  const gadTotal = gadAnswers.reduce<number>((sum, x) => sum + (x ?? 0), 0);

  const handleSubmitGad = () => {
    if (!gadAllAnswered) return;
    setShowGadResult(true);
    onUpdateKonkoor({
      ...konkoor,
      lastGad7Score: gadTotal,
      lastGad7Date: new Date().toISOString(),
    });
  };

  const toggleKonkoorDay = (day: number) => {
    const exists = konkoor.completedDays.includes(day);
    const nextDays = exists
      ? konkoor.completedDays.filter((d) => d !== day)
      : [...konkoor.completedDays, day].sort((a, b) => a - b);
    onUpdateKonkoor({...konkoor, completedDays: nextDays});
  };

  const handleSetFamilyMood = (mood: MoodId) => {
    const exists = familyMoods.find((m) => m.role === selectedRole);
    const updated = exists
      ? familyMoods.map((m) =>
          m.role === selectedRole ? {...m, mood, updatedAt: new Date().toISOString()} : m
        )
      : [
          ...familyMoods,
          {id: `f-${Date.now()}`, role: selectedRole, mood, updatedAt: new Date().toISOString()},
        ];
    onUpdateFamilyMoods(updated);
  };

  return (
    <div className="space-y-10 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
            طراحی‌شده برای نیازهای واقعی همه نسل‌ها در ایران
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            سالمندان، کنکور و حلقه خانواده
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631] self-start">
          {(
            [
              {id: 'senior', label: 'حالت سالمندان'},
              {id: 'konkoor', label: 'کنکور و اضطراب'},
              {id: 'family', label: 'حلقه خانواده'},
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

      {/* 1. SENIOR VOICE-FIRST & LARGE-TYPE MODE */}
      {subTab === 'senior' && (
        <div className="space-y-10">
          <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                سلام عزیز، امروز حالتان چطور است؟
              </h2>
              <SpeakButton
                text="سلام عزیز، امروز حالتان چطور است؟ بدون نیاز به نوشتن، روی یکی از دکمه‌های زیر بزنید یا با صدای خودتان بگویید."
                label="شنیدن پیام"
                className="text-sm px-3.5 py-2 border border-[#D5C9B6] dark:border-[#2A3E39]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-lg text-[#4F5956] dark:text-[#B2BCB8]">
                بدون نیاز به نوشتن، فقط روی حال امروزتان بزنید یا با صدا بگویید:
              </p>
              <VoiceDictateButton
                compact={false}
                label="با صدای خودتان بگویید"
                preferLocal={privacy.localOnlyMode}
                onTranscript={(txt) => {
                  const lower = txt;
                  if (/آرام|خوب|عالی|راضی/.test(lower)) {
                    onQuickMoodFromSenior('calm');
                    setSeniorFeedback(`شنیدم: «${txt}» — ثبت شد: آرام.`);
                  } else if (/مضطرب|نگران|ترس|استرس/.test(lower)) {
                    onQuickMoodFromSenior('anxious');
                    setSeniorFeedback(`شنیدم: «${txt}» — ثبت شد: مضطرب. الان یک نفس آرام بکشید.`);
                  } else if (/خسته|بی.?حال|درد/.test(lower)) {
                    onQuickMoodFromSenior('tired');
                    setSeniorFeedback(`شنیدم: «${txt}» — ثبت شد: خسته. استراحت کنید.`);
                  } else {
                    setSeniorFeedback(`شنیدم: «${txt}»`);
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onQuickMoodFromSenior(m.id);
                    setSeniorFeedback(`ثبت شد: امروز ${m.label} هستید. سلامت و آرام باشید.`);
                  }}
                  className={`min-h-[76px] rounded-2xl border-2 border-[#D5C9B6] dark:border-[#2A3E39] ${m.softBg} px-6 py-4 text-2xl font-bold ${m.colorClass} hover:border-[#155249] cursor-pointer transition-colors`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {seniorFeedback && (
              <p className="text-lg font-medium text-[#155249] dark:text-[#7CC4B4]">
                {seniorFeedback}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Medication Reminder */}
            <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <Pill className="h-6 w-6 text-[#155249] dark:text-[#7CC4B4]" />
                <h3 className="text-xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                  یادآور داروی امروز
                </h3>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={privacy.medicationReminderText}
                  onChange={(e) =>
                    onUpdatePrivacy({...privacy, medicationReminderText: e.target.value})
                  }
                  className="w-full min-h-[48px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-4 text-base text-[#18211F] dark:text-[#F0ECE4]"
                />
                <input
                  type="text"
                  value={privacy.medicationReminderTime}
                  onChange={(e) =>
                    onUpdatePrivacy({...privacy, medicationReminderTime: e.target.value})
                  }
                  className="w-full min-h-[48px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-4 text-base text-[#18211F] dark:text-[#F0ECE4] tabular-nums"
                  placeholder="ساعت (مثلاً ۰۸:۳۰)"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdatePrivacy({
                    ...privacy,
                    medicationTakenDate: medTakenToday ? '' : today,
                  })
                }
                className={`w-full min-h-[58px] inline-flex items-center justify-center gap-2 rounded-2xl text-lg font-bold transition-colors cursor-pointer ${
                  medTakenToday
                    ? 'bg-[#E2EFEA] dark:bg-[#1A322C] text-[#155249] dark:text-[#7CC4B4]'
                    : 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                }`}
              >
                {medTakenToday && <Check className="h-5 w-5" />}
                <span>{medTakenToday ? 'داروی امروز میل شد' : 'ثبت خوردن داروی امروز'}</span>
              </button>
            </div>

            {/* Audio Memory Album */}
            <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                  آلبوم خاطرات صوتی
                </h3>
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4]">
                  یک خاطره کوتاه تعریف کنید تا با صدایتان برای خانواده بماند (ذخیره روی همین دستگاه).
                </p>
              </div>

              <input
                type="text"
                value={memoryTitle}
                onChange={(e) => setMemoryTitle(e.target.value)}
                placeholder="عنوان خاطره (مثلاً تابستان‌های باغ پدربزرگ)..."
                className="w-full min-h-[48px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-4 text-base text-[#18211F] dark:text-[#F0ECE4]"
              />

              <button
                type="button"
                onClick={() => (isRecording ? stopMemoryRecording() : void startMemoryRecording())}
                className={`w-full min-h-[60px] inline-flex items-center justify-center gap-3 rounded-2xl text-lg font-bold cursor-pointer transition-colors ${
                  isRecording
                    ? 'bg-[#94473A] text-white'
                    : 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-5 w-5" />
                    <span>توقف و ذخیره خاطره</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    <span>شروع ضبط خاطره</span>
                  </>
                )}
              </button>

              {recordError && (
                <p className="text-sm text-[#94473A] dark:text-[#E59D90]">{recordError}</p>
              )}

              {memories.length > 0 && (
                <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] pt-2">
                  {memories.map((mem) => (
                    <div key={mem.id} className="py-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-medium text-[#18211F] dark:text-[#F0ECE4]">
                          {mem.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMemories(memories.filter((x) => x.id !== mem.id))
                          }
                          className="text-[#94473A] p-1.5 cursor-pointer"
                          aria-label="حذف خاطره"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <audio controls src={mem.audioDataUrl} className="w-full h-9" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. KONKOOR 7-DAY PLAN & GAD-7 SELF-CHECK */}
      {subTab === 'konkoor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* GAD-7 */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-1">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                خودارزیابی اضطراب
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                در دو هفته گذشته چقدر با این موارد درگیر بوده‌ای؟ (این ابزار تشخیص پزشکی نیست.)
              </p>
            </div>

            <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
              {GAD7_QUESTIONS.map((q, idx) => (
                <div key={q} className="py-4 space-y-3">
                  <p className="text-sm font-medium text-[#18211F] dark:text-[#F0ECE4]">
                    {toPersianDigits(idx + 1)}. {q}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {GAD7_OPTIONS.map((opt) => {
                      const active = gadAnswers[idx] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            const next = [...gadAnswers];
                            next[idx] = opt.value;
                            setGadAnswers(next);
                          }}
                          className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                              : 'border border-[#DFD6C7] dark:border-[#273A35] text-[#4F5956] dark:text-[#B2BCB8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSubmitGad}
              disabled={!gadAllAnswered}
              className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
            >
              مشاهده نتیجه
            </button>

            {(showGadResult || konkoor.lastGad7Score !== null) && (
              <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-5 space-y-1.5">
                <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] tabular-nums">
                  امتیاز اخیر: {toPersianDigits(showGadResult ? gadTotal : (konkoor.lastGad7Score ?? 0))} از ۲۱
                </p>
                <p className="text-xs sm:text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed">
                  {(showGadResult ? gadTotal : (konkoor.lastGad7Score ?? 0)) >= 10
                    ? 'سطح اضطراب نشان‌داده‌شده بالاتر از حد معمول است. برنامه ۷ روزه روبه‌رو را روزانه ۵ دقیقه دنبال کن و در صورت تداوم با یک مشاور انسانی گفتگو کن.'
                    : 'نگرانی‌هایت در محدوده خفیف تا متوسط است. تمرین‌های کوتاه روزانه می‌تواند تعادلت را حفظ کند.'}
                </p>
              </div>
            )}
          </div>

          {/* 7-Day Konkoor Calm Plan */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between gap-2">
              <div className="space-y-1">
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  برنامه ۷ روزه آرامش کنکور
                </h2>
                <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                  هر روز فقط ۵ دقیقه: تنفس + یک بازنگری شناختی کوچک
                </p>
              </div>
              <span className="text-sm font-semibold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                {toPersianDigits(konkoor.completedDays.length)} از ۷
              </span>
            </div>

            <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
              {KONKOOR_7DAY_PLAN.map((item) => {
                const done = konkoor.completedDays.includes(item.day);
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => toggleKonkoorDay(item.day)}
                    className="w-full text-right py-4 flex items-start gap-4 cursor-pointer hover:bg-[#EFEAE0]/45 dark:hover:bg-[#14201E]/60 px-2 transition-colors"
                  >
                    <div
                      className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        done
                          ? 'bg-[#155249] dark:bg-[#7CC4B4] border-[#155249] dark:border-[#7CC4B4] text-white dark:text-[#0C1412]'
                          : 'border-[#D5C9B6] dark:border-[#2C403C]'
                      }`}
                    >
                      {done && <Check className="h-4 w-4" />}
                    </div>
                    <div className="space-y-1 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          done
                            ? 'line-through text-[#6E7774] dark:text-[#889692]'
                            : 'text-[#18211F] dark:text-[#F0ECE4]'
                        }`}
                      >
                        روز {toPersianDigits(item.day)}: {item.title}
                      </p>
                      <p className="text-xs text-[#155249] dark:text-[#7CC4B4]">{item.breath}</p>
                      <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{item.cbt}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. FAMILY CIRCLE (LOCAL SHARED CHECK-IN) */}
      {subTab === 'family' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#155249] dark:text-[#7CC4B4]" />
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                حلقه خانواده (حال امروز بدون حرف اضافه)
              </h2>
            </div>
            <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed">
              وقتی توضیح دادن حال سخت است، هر عضو خانواده فقط حال امروزش را انتخاب می‌کند تا بقیه با ملایمت هوای هم را داشته باشند.
            </p>

            <div className="flex flex-wrap gap-2">
              {FAMILY_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                    selectedRole === role
                      ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                      : 'border border-[#D5C9B6] dark:border-[#2A3E39] text-[#4F5956] dark:text-[#B2BCB8]'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSetFamilyMood(m.id)}
                  className={`min-h-[60px] rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] ${m.softBg} px-3 py-2 text-sm font-semibold ${m.colorClass} hover:border-[#155249] cursor-pointer`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              آب‌وهوای عاطفی خانه امروز
            </h3>
            <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
              {familyMoods.map((member) => {
                const meta = MOOD_OPTIONS.find((m) => m.id === member.mood);
                return (
                  <div
                    key={member.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                        {member.role}
                      </p>
                      <p className="text-xs text-[#6E7774] dark:text-[#889692] tabular-nums">
                        {new Date(member.updatedAt).toLocaleTimeString('fa-IR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className={`text-base font-bold ${meta?.colorClass || ''}`}>
                      {meta?.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
