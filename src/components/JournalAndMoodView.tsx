import {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpenText,
  Check,
  Flame,
  Moon,
  Pencil,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CBT_PRESETS,
  GAD7_OPTIONS,
  GAD7_QUESTIONS,
  MOOD_OPTIONS,
  PHQ9_QUESTIONS,
  SEVEN_DAY_PLANS,
  TRIGGER_TAGS,
} from '../data/persianContent';
import {
  computeSleepDuration,
  getTodayIsoDate,
  toPersianDigits,
} from '../lib/storage';
import type {
  BreathingStats,
  CbtEntry,
  DiaryEntry,
  GoodThingEntry,
  MoodEntry,
  MoodId,
  NavTab,
  PrivacySettings,
  ScreeningRecord,
  SevenDayPlanState,
  SleepEntry,
  TriggerTag,
} from '../types';
import {SafetyBanner} from './SafetyBanner';
import {SpeakButton, VoiceDictateButton} from './VoiceControls';

interface JournalAndMoodViewProps {
  moods: MoodEntry[];
  onAddMood: (entry: MoodEntry) => void;
  onDeleteMood: (id: string) => void;
  sleepLogs: SleepEntry[];
  onAddSleep: (entry: SleepEntry) => void;
  onDeleteSleep: (id: string) => void;
  screenings: ScreeningRecord[];
  onAddScreening: (record: ScreeningRecord) => void;
  onDeleteScreening: (id: string) => void;
  goodThings: GoodThingEntry[];
  onAddGoodThings: (entry: GoodThingEntry) => void;
  onDeleteGoodThing: (id: string) => void;
  diaryEntries: DiaryEntry[];
  onAddDiary: (entry: DiaryEntry) => void;
  onUpdateDiary: (entry: DiaryEntry) => void;
  onDeleteDiary: (id: string) => void;
  wellnessPlan: SevenDayPlanState | null;
  onUpdateWellnessPlan: (plan: SevenDayPlanState | null) => void;
  onQuickJump: (tab: NavTab, subTab?: string) => void;
  cbtEntries: CbtEntry[];
  onAddCbt: (entry: CbtEntry) => void;
  onDeleteCbt: (id: string) => void;
  breathing: BreathingStats;
  privacy: PrivacySettings;
  initialSubTab?: 'dashboard' | 'sleep' | 'tests' | 'journal';
  initialTestType?: 'GAD-7' | 'PHQ-9';
  initialAnchor?: string;
}

export function JournalAndMoodView({
  moods,
  onAddMood,
  onDeleteMood,
  sleepLogs,
  onAddSleep,
  onDeleteSleep,
  screenings,
  onAddScreening,
  onDeleteScreening,
  goodThings,
  onAddGoodThings,
  onDeleteGoodThing,
  diaryEntries,
  onAddDiary,
  onUpdateDiary,
  onDeleteDiary,
  wellnessPlan,
  onUpdateWellnessPlan,
  onQuickJump,
  cbtEntries,
  onAddCbt,
  onDeleteCbt,
  breathing,
  privacy,
  initialSubTab = 'dashboard',
  initialTestType = 'GAD-7',
  initialAnchor,
}: JournalAndMoodViewProps) {
  const [subTab, setSubTab] = useState<'dashboard' | 'sleep' | 'tests' | 'journal'>(initialSubTab);

  useEffect(() => {
    if (!initialAnchor) return;
    const id = window.setTimeout(() => {
      const el = document.getElementById(`section-${initialAnchor}`);
      if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 120);
    return () => window.clearTimeout(id);
  }, [initialAnchor]);

  // 10s Mood Check-in
  const [selectedMood, setSelectedMood] = useState<MoodId>('calm');
  const [selectedTrigger, setSelectedTrigger] = useState<TriggerTag | undefined>();
  const [moodNote, setMoodNote] = useState('');
  const [moodSaved, setMoodSaved] = useState(false);
  const [chartRange, setChartRange] = useState<7 | 14>(7);

  // Sleep Tracker
  const [sleepDate, setSleepDate] = useState(getTodayIsoDate());
  const [bedtime, setBedtime] = useState('23:30');
  const [wakeTime, setWakeTime] = useState('07:15');
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [sleepNote, setSleepNote] = useState('');
  const [sleepSaved, setSleepSaved] = useState(false);

  // Screening Tests (GAD-7 & PHQ-9)
  const [testType, setTestType] = useState<'GAD-7' | 'PHQ-9'>(initialTestType);
  const [gadAnswers, setGadAnswers] = useState<Array<number | null>>(Array(7).fill(null));
  const [phqAnswers, setPhqAnswers] = useState<Array<number | null>>(Array(9).fill(null));
  const [latestTestMsg, setLatestTestMsg] = useState('');
  const [phqSafetyAlert, setPhqSafetyAlert] = useState(false);

  // Personal Diary (دفتر خاطرات روزانه)
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryBody, setDiaryBody] = useState('');
  const [diaryMood, setDiaryMood] = useState<MoodId>('calm');
  const [editingDiaryId, setEditingDiaryId] = useState<string | null>(null);
  const [diarySearch, setDiarySearch] = useState('');
  const [diarySaved, setDiarySaved] = useState(false);

  // Gratitude / Mind Dump / Unsent Letter / CBT
  const [candleLit, setCandleLit] = useState(false);
  const [good1, setGood1] = useState('');
  const [good2, setGood2] = useState('');
  const [good3, setGood3] = useState('');
  const [goodSaved, setGoodSaved] = useState(false);
  const [dumpText, setDumpText] = useState('');
  const [dissolving, setDissolving] = useState(false);
  const [dumpedMessage, setDumpedMessage] = useState('');
  const [letterTo, setLetterTo] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [letterReleased, setLetterReleased] = useState(false);
  const [cbtContext, setCbtContext] = useState('اضطراب روزمره');
  const [cbtThought, setCbtThought] = useState('');
  const [cbtLoading, setCbtLoading] = useState(false);
  const [cbtError, setCbtError] = useState('');
  const [cbtSafety, setCbtSafety] = useState(false);
  const [cbtDraft, setCbtDraft] = useState<{
    pattern: string;
    evidenceCheck: string;
    balancedThought: string;
    controlStep: string;
  } | null>(null);

  const handleSaveMood = () => {
    onAddMood({
      id: `m-${Date.now()}`,
      mood: selectedMood,
      trigger: selectedTrigger,
      note: moodNote.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setMoodNote('');
    setSelectedTrigger(undefined);
    setMoodSaved(true);
    window.setTimeout(() => setMoodSaved(false), 2600);
  };

  const handleSaveSleep = () => {
    const durationHours = computeSleepDuration(bedtime, wakeTime);
    onAddSleep({
      id: `s-${Date.now()}`,
      date: sleepDate,
      bedtime,
      wakeTime,
      durationHours,
      quality: sleepQuality,
      note: sleepNote.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setSleepNote('');
    setSleepSaved(true);
    window.setTimeout(() => setSleepSaved(false), 2600);
  };

  const scoreGad = (total: number) =>
    total <= 4 ? 'خفیف / عادی' : total <= 9 ? 'خفیف' : total <= 14 ? 'متوسط' : 'نسبتاً شدید';
  const scorePhq = (total: number) =>
    total <= 4 ? 'خفیف / عادی' : total <= 9 ? 'خفیف' : total <= 14 ? 'متوسط' : total <= 19 ? 'متوسط تا شدید' : 'شدید';

  const handleSubmitTest = () => {
    if (testType === 'GAD-7') {
      if (gadAnswers.some((x) => x === null)) return;
      const total = gadAnswers.reduce<number>((s, x) => s + (x ?? 0), 0);
      const severity = scoreGad(total);
      onAddScreening({
        id: `t-${Date.now()}`,
        type: 'GAD-7',
        score: total,
        maxScore: 21,
        severity,
        createdAt: new Date().toISOString(),
      });
      onUpdateWellnessPlan({
        kind: total >= 5 ? 'anxiety' : 'balance',
        sourceLabel: 'سنجش اضطراب',
        severity,
        score: total,
        maxScore: 21,
        startedAt: new Date().toISOString(),
        completedDays: [],
      });
      setLatestTestMsg(
        `نتیجه سنجش اضطراب: ${toPersianDigits(total)} از ۲۱ — سطح ${severity}. برنامه ۷ روزه اختصاصی تو آماده شد.`
      );
      setGadAnswers(Array(7).fill(null));
    } else {
      if (phqAnswers.some((x) => x === null)) return;
      const total = phqAnswers.reduce<number>((s, x) => s + (x ?? 0), 0);
      const severity = scorePhq(total);
      const item9Flag = (phqAnswers[8] ?? 0) > 0;
      setPhqSafetyAlert(item9Flag);
      onAddScreening({
        id: `t-${Date.now()}`,
        type: 'PHQ-9',
        score: total,
        maxScore: 27,
        severity,
        createdAt: new Date().toISOString(),
      });
      onUpdateWellnessPlan({
        kind: total >= 5 ? 'mood' : 'balance',
        sourceLabel: 'سنجش افسردگی',
        severity,
        score: total,
        maxScore: 27,
        startedAt: new Date().toISOString(),
        completedDays: [],
      });
      setLatestTestMsg(
        `نتیجه سنجش افسردگی: ${toPersianDigits(total)} از ۲۷ — سطح ${severity}. برنامه ۷ روزه اختصاصی تو آماده شد.`
      );
      setPhqAnswers(Array(9).fill(null));
    }
  };

  const handleTogglePlanDay = (day: number) => {
    if (!wellnessPlan) return;
    const exists = wellnessPlan.completedDays.includes(day);
    const nextDays = exists
      ? wellnessPlan.completedDays.filter((d) => d !== day)
      : [...wellnessPlan.completedDays, day].sort((a, b) => a - b);
    onUpdateWellnessPlan({...wellnessPlan, completedDays: nextDays});
  };

  const handleSaveDiary = () => {
    if (!diaryBody.trim()) return;
    if (editingDiaryId) {
      const existing = diaryEntries.find((d) => d.id === editingDiaryId);
      if (existing) {
        onUpdateDiary({
          ...existing,
          title: diaryTitle.trim() || 'یادداشت امروز',
          body: diaryBody.trim(),
          mood: diaryMood,
        });
      }
      setEditingDiaryId(null);
    } else {
      onAddDiary({
        id: `d-${Date.now()}`,
        title: diaryTitle.trim() || 'یادداشت امروز',
        body: diaryBody.trim(),
        mood: diaryMood,
        createdAt: new Date().toISOString(),
      });
    }
    setDiaryTitle('');
    setDiaryBody('');
    setDiarySaved(true);
    window.setTimeout(() => setDiarySaved(false), 2600);
  };

  const handleEditDiary = (entry: DiaryEntry) => {
    setEditingDiaryId(entry.id);
    setDiaryTitle(entry.title);
    setDiaryBody(entry.body);
    setDiaryMood(entry.mood);
    document.getElementById('section-diary')?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const handleStartPlanTrack = (kind: SevenDayPlanState['kind']) => {
    onUpdateWellnessPlan({
      kind,
      sourceLabel:
        kind === 'anxiety'
          ? 'انتخاب دستی (کاهش اضطراب)'
          : kind === 'mood'
            ? 'انتخاب دستی (تقویت روحیه)'
            : 'انتخاب دستی (تعادل و آرامش)',
      severity: 'برنامه فعال',
      score: 0,
      maxScore: kind === 'mood' ? 27 : 21,
      startedAt: new Date().toISOString(),
      completedDays: [],
    });
  };

  const handleSaveGoodThings = () => {
    const items = [good1, good2, good3].map((x) => x.trim()).filter(Boolean);
    if (!items.length) return;
    onAddGoodThings({id: `g-${Date.now()}`, items, createdAt: new Date().toISOString()});
    setGood1('');
    setGood2('');
    setGood3('');
    setGoodSaved(true);
    window.setTimeout(() => setGoodSaved(false), 2600);
  };

  const handleDissolveDump = () => {
    if (!dumpText.trim()) return;
    setDissolving(true);
    window.setTimeout(() => {
      setDumpText('');
      setDissolving(false);
      setDumpedMessage('رها شد. این متن هیچ‌جا ذخیره نشد و دیگر روی دوشت نیست.');
    }, 850);
  };

  const handleReleaseLetter = () => {
    if (!letterBody.trim()) return;
    setLetterTo('');
    setLetterBody('');
    setLetterReleased(true);
  };

  const handleRunCbt = async () => {
    if (!cbtThought.trim() || cbtLoading) return;
    if (privacy.localOnlyMode) {
      setCbtError('حالت کاملاً محلی فعال است. برای بازنگری خودکار، آن را از شفافیت داده‌ها خاموش کن.');
      return;
    }
    setCbtError('');
    setCbtSafety(false);
    setCbtLoading(true);
    try {
      const res = await fetch('/api/cbt-reframe', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({context: cbtContext, thought: cbtThought.trim()}),
      });
      const data = (await res.json()) as {
        result?: {pattern: string; evidenceCheck: string; balancedThought: string; controlStep: string};
        safetyAlert?: boolean;
        error?: string;
      };
      if (data.safetyAlert) {
        setCbtSafety(true);
        setCbtError(data.error || '');
        return;
      }
      if (!res.ok || !data.result) {
        setCbtError(data.error || 'خطا در تحلیل فکر.');
        return;
      }
      setCbtDraft(data.result);
      onAddCbt({
        id: `cbt-${Date.now()}`,
        context: cbtContext,
        thought: cbtThought.trim(),
        ...data.result,
        createdAt: new Date().toISOString(),
      });
    } catch {
      setCbtError('ارتباط با سرویس برقرار نشد.');
    } finally {
      setCbtLoading(false);
    }
  };

  // Analytics & Weekly Report computed strictly from user's local records
  const dashboard = useMemo(() => {
    const scoreOf = (id: MoodId) => MOOD_OPTIONS.find((x) => x.id === id)?.score ?? 2;
    const now = Date.now();
    const weekMs = 7 * 86400_000;
    const thisWeekMoods = moods.filter((m) => now - new Date(m.createdAt).getTime() <= weekMs);
    const prevWeekMoods = moods.filter((m) => {
      const d = now - new Date(m.createdAt).getTime();
      return d > weekMs && d <= weekMs * 2;
    });
    const avg = (list: MoodEntry[]) =>
      list.length ? list.reduce((a, m) => a + scoreOf(m.mood), 0) / list.length : null;
    const thisAvg = avg(thisWeekMoods);
    const prevAvg = avg(prevWeekMoods);
    const deltaPct =
      thisAvg !== null && prevAvg !== null && prevAvg > 0
        ? Math.round(((thisAvg - prevAvg) / prevAvg) * 100)
        : null;

    // Trigger impact table (چی روی حست تاثیر گذاشته؟)
    const impactMap: Record<string, {count: number; calm: number; tense: number}> = {};
    for (const m of moods) {
      if (!m.trigger) continue;
      if (!impactMap[m.trigger]) impactMap[m.trigger] = {count: 0, calm: 0, tense: 0};
      impactMap[m.trigger].count += 1;
      if (m.mood === 'calm') impactMap[m.trigger].calm += 1;
      else impactMap[m.trigger].tense += 1;
    }
    const triggerImpacts = Object.entries(impactMap)
      .map(([tag, v]) => ({tag, ...v}))
      .sort((a, b) => b.count - a.count);

    // Daily trend series for chart
    const trendDays = Array.from({length: chartRange}, (_, i) => {
      const d = new Date(now - (chartRange - 1 - i) * 86400_000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const dayMoods = moods.filter((m) => m.createdAt.slice(0, 10) === iso);
      const dayAvg = avg(dayMoods);
      return {
        iso,
        label: d.toLocaleDateString('fa-IR', {month: 'numeric', day: 'numeric'}),
        avg: dayAvg,
        count: dayMoods.length,
      };
    });

    // Mood distribution
    const counts: Record<MoodId, number> = {calm: 0, tired: 0, anxious: 0, numb: 0};
    for (const m of thisWeekMoods) counts[m.mood] += 1;

    // Sleep averages
    const recentSleep = sleepLogs.slice(0, 7);
    const avgSleepHours = recentSleep.length
      ? Number((recentSleep.reduce((s, x) => s + x.durationHours, 0) / recentSleep.length).toFixed(1))
      : 0;
    const avgSleepQuality = recentSleep.length
      ? Number((recentSleep.reduce((s, x) => s + x.quality, 0) / recentSleep.length).toFixed(1))
      : 0;

    return {
      thisWeekMoods,
      counts,
      deltaPct,
      triggerImpacts,
      trendDays,
      avgSleepHours,
      avgSleepQuality,
      thisWeekGratitude: goodThings.filter((g) => now - new Date(g.createdAt).getTime() <= weekMs).length,
    };
  }, [moods, sleepLogs, goodThings, chartRange]);

  const activeQuestions = testType === 'GAD-7' ? GAD7_QUESTIONS : PHQ9_QUESTIONS;
  const activeAnswers = testType === 'GAD-7' ? gadAnswers : phqAnswers;
  const answeredCount = activeAnswers.filter((x) => x !== null).length;

  return (
    <div className="space-y-10 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
            بررسی ساده روی دستگاه خودت · گزارش هفتگی · نمودارهای روند
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            حال، خواب، تست‌ها و دفترچه قدردانی
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631] self-start">
          {(
            [
              {id: 'dashboard', label: 'حال و گزارش'},
              {id: 'sleep', label: 'ثبت خواب'},
              {id: 'tests', label: 'سنجش اضطراب و روحیه'},
              {id: 'journal', label: 'قدردانی و بازنگری فکر'},
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === t.id
                  ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                  : 'text-[#56605D] dark:text-[#9BA8A4] hover:text-[#18211F] dark:hover:text-[#F0ECE4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. MOOD CHECK-IN + TRIGGER IMPACT + DASHBOARD + WEEKLY REPORT */}
      {subTab === 'dashboard' && (
        <div className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Check-in form */}
            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                ثبت حال ۱۰ ثانیه‌ای
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {MOOD_OPTIONS.map((m) => {
                  const active = selectedMood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMood(m.id)}
                      className={`min-h-[72px] rounded-2xl border p-3.5 text-right transition-all cursor-pointer space-y-0.5 ${
                        active
                          ? `${m.softBg} border-[#155249] dark:border-[#7CC4B4]`
                          : 'border-[#E5DDD0] dark:border-[#223430] sanctuary-card hover:border-[#9EB4AB]'
                      }`}
                    >
                      <span className={`block text-base font-bold ${m.colorClass}`}>{m.label}</span>
                      <span className="block text-[11px] text-[#56605D] dark:text-[#9BA8A4]">{m.shortDesc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  چی روی حست تاثیر گذاشته؟
                </p>
                <div className="flex flex-wrap gap-2">
                  {TRIGGER_TAGS.map((tag) => {
                    const active = selectedTrigger === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTrigger((p) => (p === tag ? undefined : tag))}
                        className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                            : 'border border-[#DFD6C7] dark:border-[#273A35] text-[#4F5956] dark:text-[#B2BCB8]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  placeholder="یادداشت یک‌خطی (اختیاری)..."
                  className="flex-1 min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 py-2 text-sm"
                />
                <VoiceDictateButton
                  compact
                  preferLocal={privacy.localOnlyMode}
                  onTranscript={(txt) => setMoodNote((p) => (p ? `${p} ${txt}` : txt))}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveMood}
                  className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer"
                >
                  ثبت حال امروز
                </button>
                {moodSaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
                    <Check className="h-4 w-4" />
                    ثبت شد
                  </span>
                )}
              </div>
            </div>

            {/* Mood Trend Chart */}
            <div className="lg:col-span-7 rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                    نمودار روند حال
                  </h2>
                  <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                    مقیاس از ۱ (پرتنش) تا ۴ (آرام)
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFEAE0] dark:bg-[#182623]">
                  {[7, 14].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setChartRange(r as 7 | 14)}
                      className={`px-3 py-1 rounded-md text-xs font-medium tabular-nums cursor-pointer ${
                        chartRange === r
                          ? 'bg-[#FFFCF7] dark:bg-[#233632] text-[#155249] dark:text-[#7CC4B4]'
                          : 'text-[#56605D] dark:text-[#9BA8A4]'
                      }`}
                    >
                      {toPersianDigits(r)} روز
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2 items-end h-44 pt-4 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85" style={{gridTemplateColumns: `repeat(${chartRange}, minmax(0, 1fr))`}}>
                {dashboard.trendDays.map((day) => {
                  const pct = day.avg !== null ? Math.round((day.avg / 4) * 100) : 0;
                  const barTone =
                    day.avg === null
                      ? 'bg-[#E5EDE7] dark:bg-[#1E2C29]'
                      : day.avg >= 3
                        ? 'bg-[#155249] dark:bg-[#7CC4B4]'
                        : day.avg >= 2
                          ? 'bg-[#9C7232] dark:bg-[#D9BA7C]'
                          : 'bg-[#B36052] dark:bg-[#E59D90]';
                  return (
                    <div key={day.iso} className="flex flex-col items-center justify-end gap-1.5 h-full">
                      <span className="text-[10px] text-[#6E7774] tabular-nums">
                        {day.avg !== null ? toPersianDigits(day.avg.toFixed(1)) : ''}
                      </span>
                      <div
                        style={{height: `${day.avg !== null ? Math.max(14, pct) : 4}%`}}
                        className={`w-full max-w-[28px] rounded-t-lg transition-all ${barTone}`}
                        title={`${day.label}: ${day.avg !== null ? day.avg.toFixed(1) : 'بدون ثبت'}`}
                      />
                      <span className="text-[9px] text-[#6E7774] dark:text-[#889692] tabular-nums pb-2 truncate max-w-full">
                        {chartRange === 7 ? day.label : day.label.split('/')[1] || day.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Distribution legend */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {MOOD_OPTIONS.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2 border-b border-[#EFEAE0] dark:border-[#23332F] pb-1.5">
                    <span className={m.colorClass}>{m.label}</span>
                    <span className="font-semibold tabular-nums text-[#18211F] dark:text-[#F0ECE4]">
                      {toPersianDigits(dashboard.counts[m.id])} بار
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly Report + Trigger Impact Correlation */}
          <div id="section-report" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#E5DDD0] dark:border-[#23332F] pt-10">
            {/* Auto-generated Weekly Report */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">خلاصه هوشمند محلی</p>
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  گزارش هفتگی من
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-y border-[#E5DDD0] dark:border-[#23332F] py-5">
                <div>
                  <p className="text-[11px] text-[#56605D] dark:text-[#9BA8A4]">ثبت حال</p>
                  <p className="text-xl font-bold tabular-nums text-[#18211F] dark:text-[#F0ECE4]">
                    {toPersianDigits(dashboard.thisWeekMoods.length)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#56605D] dark:text-[#9BA8A4]">میانگین خواب</p>
                  <p className="text-xl font-bold tabular-nums text-[#155249] dark:text-[#7CC4B4]">
                    {dashboard.avgSleepHours ? `${toPersianDigits(dashboard.avgSleepHours)} ساعت` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#56605D] dark:text-[#9BA8A4]">تمرین تنفس</p>
                  <p className="text-xl font-bold tabular-nums text-[#18211F] dark:text-[#F0ECE4]">
                    {toPersianDigits(breathing.totalSessions)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#56605D] dark:text-[#9BA8A4]">شکرگزاری</p>
                  <p className="text-xl font-bold tabular-nums text-[#9C7232] dark:text-[#D9BA7C]">
                    {toPersianDigits(dashboard.thisWeekGratitude)}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#394A46] dark:text-[#CBD9D5] leading-[1.9]">
                {dashboard.thisWeekMoods.length === 0
                  ? 'با ثبت چند حال و خواب در این هفته، گزارش هفتگی اختصاصی تو به‌صورت خودکار این‌جا ساخته می‌شود.'
                  : `در هفت روز گذشته ${toPersianDigits(dashboard.thisWeekMoods.length)} بار حالت را ثبت کرده‌ای که ${toPersianDigits(dashboard.counts.calm)} بار آن آرام بوده است.${
                      dashboard.deltaPct !== null
                        ? ` نسبت به هفته قبل ${toPersianDigits(Math.abs(dashboard.deltaPct))}٪ ${dashboard.deltaPct >= 0 ? 'آرام‌تر' : 'پرتنش‌تر'} بوده‌ای.`
                        : ''
                    }${
                      dashboard.triggerImpacts[0]
                        ? ` بیشترین عامل اثرگذار روی حالت «${dashboard.triggerImpacts[0].tag}» بوده است.`
                        : ''
                    }`}
              </p>
            </div>

            {/* What Affected Your Mood Chart */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">همبستگی عوامل</p>
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  چی روی حست تاثیر گذاشته؟
                </h2>
              </div>

              {dashboard.triggerImpacts.length === 0 ? (
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-4">
                  هنگام ثبت حال، برچسب‌هایی مثل «کار»، «خواب»، «خبر» یا «پیاده‌روی» را انتخاب کن تا تاثیر هر کدام را در این نمودار ببینی.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {dashboard.triggerImpacts.slice(0, 6).map((item) => {
                    const calmPct = Math.round((item.calm / item.count) * 100);
                    return (
                      <div key={item.tag} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                            {item.tag}
                          </span>
                          <span className="text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                            {toPersianDigits(item.calm)} آرام · {toPersianDigits(item.tense)} پرتنش
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#F0DFDB] dark:bg-[#32201C]">
                          <div
                            style={{width: `${calmPct}%`}}
                            className="h-full bg-[#155249] dark:bg-[#7CC4B4]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Mood History */}
          {moods.length > 0 && (
            <div className="space-y-3 border-t border-[#E5DDD0] dark:border-[#23332F] pt-8">
              <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                تاریخچه اخیر حال
              </h3>
              <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F]">
                {moods.slice(0, 8).map((entry) => {
                  const meta = MOOD_OPTIONS.find((m) => m.id === entry.mood);
                  return (
                    <div key={entry.id} className="py-3 flex items-start justify-between gap-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-sm">
                          <span className={`font-semibold ${meta?.colorClass || ''}`}>{meta?.label}</span>
                          {entry.trigger && (
                            <span className="text-xs text-[#56605D] dark:text-[#9BA8A4]">· {entry.trigger}</span>
                          )}
                        </div>
                        {entry.note && <p className="text-xs text-[#4F5956] dark:text-[#B2BCB8]">{entry.note}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-[#6E7774] tabular-nums whitespace-nowrap">
                          {new Date(entry.createdAt).toLocaleDateString('fa-IR', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteMood(entry.id)}
                          className="min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                          aria-label="حذف ثبت حال"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. SLEEP TRACKER */}
      {subTab === 'sleep' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <Moon className="h-5 w-5 text-[#155249] dark:text-[#7CC4B4]" />
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                ثبت خواب شب گذشته
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[#56605D] dark:text-[#9BA8A4]">ساعت خوابیدن</label>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3 text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[#56605D] dark:text-[#9BA8A4]">ساعت بیدار شدن</label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#56605D] dark:text-[#9BA8A4]">
              <span>مدت خواب محاسبه‌شده:</span>
              <span className="text-base font-bold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                {toPersianDigits(computeSleepDuration(bedtime, wakeTime))} ساعت
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#56605D] dark:text-[#9BA8A4]">تاریخ</label>
              <input
                type="date"
                value={sleepDate}
                onChange={(e) => setSleepDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3 text-sm tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">کیفیت خواب (۱ تا ۵)</p>
              <div className="flex gap-2">
                {([1, 2, 3, 4, 5] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setSleepQuality(q)}
                    className={`min-h-[42px] flex-1 rounded-xl text-sm font-semibold tabular-nums cursor-pointer transition-colors ${
                      sleepQuality === q
                        ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                        : 'border border-[#DFD6C7] dark:border-[#273A35] text-[#4F5956] dark:text-[#B2BCB8]'
                    }`}
                  >
                    {toPersianDigits(q)}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={sleepNote}
              onChange={(e) => setSleepNote(e.target.value)}
              placeholder="یادداشت خواب یا بی‌خوابی (اختیاری)..."
              className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 text-sm"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSaveSleep}
                className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer"
              >
                ذخیره خواب
              </button>
              {sleepSaved && (
                <span className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
                  ثبت شد
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                  نمودار ساعت خواب اخیر
                </h3>
                <span className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                  میانگین کیفیت: {dashboard.avgSleepQuality ? toPersianDigits(dashboard.avgSleepQuality) : '—'} از ۵
                </span>
              </div>

              {sleepLogs.length === 0 ? (
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-6">
                  هنوز خوابی ثبت نکرده‌ای. با اولین ثبت، نمودار ساعت خواب و کیفیت شب‌هایت نمایش داده می‌شود.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
                    {sleepLogs
                      .slice(0, 7)
                      .reverse()
                      .map((entry) => {
                        const pct = Math.min(100, Math.round((entry.durationHours / 10) * 100));
                        return (
                          <div key={entry.id} className="flex flex-col items-center justify-end gap-1.5 h-full">
                            <span className="text-[10px] tabular-nums text-[#56605D] dark:text-[#9BA8A4]">
                              {toPersianDigits(entry.durationHours)}
                            </span>
                            <div
                              style={{height: `${Math.max(12, pct)}%`}}
                              className={`w-full max-w-[34px] rounded-t-lg ${
                                entry.durationHours >= 7
                                  ? 'bg-[#155249] dark:bg-[#7CC4B4]'
                                  : 'bg-[#9C7232] dark:bg-[#D9BA7C]'
                              }`}
                            />
                            <span className="text-[10px] tabular-nums text-[#6E7774] pb-1.5">
                              {new Date(entry.date).toLocaleDateString('fa-IR', {day: 'numeric', month: 'numeric'})}
                            </span>
                          </div>
                        );
                      })}
                  </div>

                  <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F]">
                    {sleepLogs.slice(0, 5).map((s) => (
                      <div key={s.id} className="py-3 flex items-center justify-between text-xs sm:text-sm">
                        <div>
                          <p className="font-medium text-[#18211F] dark:text-[#F0ECE4] tabular-nums">
                            {toPersianDigits(s.bedtime)} تا {toPersianDigits(s.wakeTime)} · {toPersianDigits(s.durationHours)} ساعت
                          </p>
                          {s.note && <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{s.note}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-[#9C7232] dark:text-[#D9BA7C] tabular-nums">
                            کیفیت {toPersianDigits(s.quality)}/۵
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteSleep(s.id)}
                            className="min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                            aria-label="حذف ثبت خواب"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. ANXIETY (GAD-7) & DEPRESSION (PHQ-9) SCREENING TESTS */}
      {subTab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631]">
                {(['GAD-7', 'PHQ-9'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTestType(t);
                      setLatestTestMsg('');
                      setPhqSafetyAlert(false);
                    }}
                    className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                      testType === t
                        ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                        : 'text-[#56605D] dark:text-[#9BA8A4]'
                    }`}
                  >
                    {t === 'GAD-7' ? 'سنجش اضطراب' : 'سنجش خلق و افسردگی'}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                {toPersianDigits(answeredCount)} از {toPersianDigits(activeQuestions.length)} پاسخ داده‌شده
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#E5EDE7] dark:bg-[#1E2C29] overflow-hidden">
              <div
                style={{width: `${Math.round((answeredCount / activeQuestions.length) * 100)}%`}}
                className="h-full bg-[#155249] dark:bg-[#7CC4B4] transition-all duration-200"
              />
            </div>

            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
              در دو هفته گذشته چقدر این موارد را تجربه کرده‌ای؟ (ابزار خودآگاهی و غربالگری است، نه تشخیص پزشکی.)
            </p>

            <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
              {activeQuestions.map((q, idx) => (
                <div key={q} className="py-4 space-y-2.5">
                  <p className="text-sm font-medium text-[#18211F] dark:text-[#F0ECE4]">
                    {toPersianDigits(idx + 1)}. {q}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {GAD7_OPTIONS.map((opt) => {
                      const active = activeAnswers[idx] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            if (testType === 'GAD-7') {
                              const next = [...gadAnswers];
                              next[idx] = opt.value;
                              setGadAnswers(next);
                            } else {
                              const next = [...phqAnswers];
                              next[idx] = opt.value;
                              setPhqAnswers(next);
                            }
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

            {phqSafetyAlert && <SafetyBanner />}

            {latestTestMsg && (
              <div className="rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#E2EFEA]/65 dark:bg-[#1A322C] p-4 text-sm font-medium text-[#142925] dark:text-[#EAF3F0]">
                {latestTestMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitTest}
              disabled={answeredCount < activeQuestions.length}
              className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
            >
              ثبت و مشاهده نتیجه
            </button>
          </div>

          <div id="section-plan" className="scroll-mt-24 lg:col-span-5 space-y-8">
            {/* Tailored 7-Day Program after Test (Signature Hana Feature) */}
            {wellnessPlan ? (
              (() => {
                const planDef = SEVEN_DAY_PLANS[wellnessPlan.kind];
                const doneCount = wellnessPlan.completedDays.length;
                const pct = Math.round((doneCount / 7) * 100);
                return (
                  <div className="sanctuary-card rounded-[28px] p-6 space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                          برنامه ۷ روز با نَفَس · {wellnessPlan.sourceLabel}
                        </p>
                        <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                          {planDef.title}
                        </h2>
                        <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                          {planDef.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Track Switcher & Management Controls */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {id: 'anxiety', label: 'کاهش اضطراب'},
                          {id: 'mood', label: 'تقویت روحیه'},
                          {id: 'balance', label: 'تعادل و آرامش'},
                        ] as const
                      ).map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => handleStartPlanTrack(tr.id)}
                          className={`min-h-[32px] rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                            wellnessPlan.kind === tr.id
                              ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                              : 'border border-[#DFD6C7] dark:border-[#273A35] text-[#56605D] dark:text-[#9BA8A4]'
                          }`}
                        >
                          {tr.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="text-[#56605D] dark:text-[#9BA8A4]">
                          پیشرفت: {toPersianDigits(doneCount)} از ۷ روز
                        </span>
                        <span className="font-semibold text-[#155249] dark:text-[#7CC4B4]">
                          {toPersianDigits(pct)}٪
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EFEAE0] dark:bg-[#1E2E2B] overflow-hidden">
                        <div
                          style={{width: `${pct}%`}}
                          className="h-full bg-[#155249] dark:bg-[#7CC4B4] transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] border-t border-[#EFEAE0] dark:border-[#23332F]">
                      {planDef.days.map((item) => {
                        const checked = wellnessPlan.completedDays.includes(item.day);
                        return (
                          <div key={item.day} className="py-3.5 flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => handleTogglePlanDay(item.day)}
                              aria-label={`روز ${item.day}`}
                              className={`mt-0.5 h-5 w-5 shrink-0 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#155249] border-[#155249] dark:bg-[#7CC4B4] dark:border-[#7CC4B4] text-white dark:text-[#0C1412]'
                                  : 'border-[#D5C9B6] dark:border-[#2A3E39]'
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5" />}
                            </button>
                            <div className="flex-1 min-w-0 space-y-1">
                              <p
                                className={`text-sm font-semibold ${
                                  checked
                                    ? 'line-through text-[#6E7774] dark:text-[#889692]'
                                    : 'text-[#18211F] dark:text-[#F0ECE4]'
                                }`}
                              >
                                روز {toPersianDigits(item.day)}: {item.title}
                              </p>
                              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                                {item.task}
                              </p>
                              <button
                                type="button"
                                onClick={() => onQuickJump(item.targetTab, item.targetSubTab)}
                                className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
                              >
                                <span>{item.actionLabel}</span>
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EFEAE0] dark:border-[#23332F] text-xs">
                      <button
                        type="button"
                        onClick={() => onUpdateWellnessPlan({...wellnessPlan, completedDays: []})}
                        className="inline-flex items-center gap-1 text-[#56605D] dark:text-[#9BA8A4] hover:text-[#155249] dark:hover:text-[#7CC4B4] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>شروع دوباره</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateWellnessPlan(null)}
                        className="inline-flex items-center gap-1 text-[#94473A] dark:text-[#E59D90] hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>حذف برنامه</span>
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="sanctuary-panel-soft rounded-[28px] p-6 space-y-4">
                <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                  برنامه اختصاصی ۷ روزه
                </p>
                <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed">
                  می‌توانی بعد از تست، یا همین الان به‌صورت دستی، یکی از مسیرهای ۷ روزه را شروع کنی:
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      {id: 'anxiety', label: 'کاهش اضطراب'},
                      {id: 'mood', label: 'تقویت روحیه'},
                      {id: 'balance', label: 'تعادل و آرامش'},
                    ] as const
                  ).map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => handleStartPlanTrack(tr.id)}
                      className="min-h-[38px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-4 py-1.5 text-xs font-medium text-white dark:text-[#0C1412] cursor-pointer"
                    >
                      شروع {tr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                تاریخچه تست‌های من
              </h2>
              {screenings.length === 0 ? (
                <p className="text-sm text-[#56605D] dark:text-[#9BA8A4]">
                  هنوز خودارزیابی ثبت نکرده‌ای. نتایج سنجش اضطراب و افسردگی فقط روی دستگاه خودت برای دنبال کردن روند آرامشت ذخیره می‌شوند.
                </p>
              ) : (
                <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
                  {screenings.slice(0, 12).map((r) => {
                    const pct = Math.round((r.score / r.maxScore) * 100);
                    return (
                      <div key={r.id} className="py-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                            {r.type === 'GAD-7' ? 'سنجش اضطراب' : 'سنجش افسردگی'} · {r.severity}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="tabular-nums text-xs text-[#56605D] dark:text-[#9BA8A4]">
                              {toPersianDigits(r.score)} / {toPersianDigits(r.maxScore)} ·{' '}
                              {new Date(r.createdAt).toLocaleDateString('fa-IR', {month: 'short', day: 'numeric'})}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteScreening(r.id)}
                              className="min-h-[28px] min-w-[28px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                              aria-label="حذف نتیجه تست"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#E5EDE7] dark:bg-[#1E2C29] overflow-hidden">
                          <div
                            style={{width: `${pct}%`}}
                            className={`h-full ${
                              pct >= 50 ? 'bg-[#B36052] dark:bg-[#E59D90]' : 'bg-[#155249] dark:bg-[#7CC4B4]'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. PERSONAL DIARY, GRATITUDE JOURNAL, MIND DUMP, UNSENT LETTER & CBT */}
      {subTab === 'journal' && (
        <div className="space-y-12">
          {/* Persistent Personal Diary (دفتر خاطرات روزانه) */}
          <section id="section-diary" className="scroll-mt-24 sanctuary-card rounded-[28px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                  <BookOpenText className="h-4 w-4" />
                  <span>دفتر خاطرات خصوصی · ویرایش، جستجو و ذخیره محلی</span>
                </div>
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  دفتر خاطرات روزانه
                </h2>
              </div>
              <span className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                {toPersianDigits(diaryEntries.length)} یادداشت
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-3.5">
                <input
                  type="text"
                  value={diaryTitle}
                  onChange={(e) => setDiaryTitle(e.target.value)}
                  placeholder="عنوان کوتاه (مثلاً: یک غروب آرام...)"
                  className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE]/70 dark:bg-[#0F1816] px-4 text-sm"
                />

                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map((m) => {
                    const active = diaryMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDiaryMood(m.id)}
                        className={`min-h-[36px] rounded-full px-4 py-1 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                            : 'border border-[#DFD6C7] dark:border-[#273A35] text-[#4F5956] dark:text-[#B2BCB8]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <textarea
                  rows={5}
                  value={diaryBody}
                  onChange={(e) => setDiaryBody(e.target.value)}
                  placeholder="امروز چه گذشت؟ احساسات و فکرهایت را آزادانه اینجا بنویس..."
                  className="w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE]/70 dark:bg-[#0F1816] p-4 text-sm leading-relaxed"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveDiary}
                    disabled={!diaryBody.trim()}
                    className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
                  >
                    {editingDiaryId ? 'ذخیره تغییرات یادداشت' : 'ذخیره در دفتر خاطرات'}
                  </button>
                  {editingDiaryId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDiaryId(null);
                        setDiaryTitle('');
                        setDiaryBody('');
                      }}
                      className="min-h-[40px] rounded-full border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2 text-xs text-[#4F5956] dark:text-[#B2BCB8] cursor-pointer"
                    >
                      انصراف
                    </button>
                  )}
                  <VoiceDictateButton
                    compact={false}
                    label="نوشتن با صدا"
                    preferLocal={privacy.localOnlyMode}
                    onTranscript={(txt) => setDiaryBody((p) => (p ? `${p} ${txt}` : txt))}
                  />
                  {diarySaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
                      <Check className="h-4 w-4" />
                      ذخیره شد
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="relative">
                  <Search className="h-4 w-4 text-[#6E7774] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={diarySearch}
                    onChange={(e) => setDiarySearch(e.target.value)}
                    placeholder="جستجو در خاطرات قبلی..."
                    className="w-full min-h-[42px] rounded-xl border border-[#DFD6C7] dark:border-[#273A35] bg-[#F7F4EE]/60 dark:bg-[#0F1816] pr-10 pl-4 text-xs sm:text-sm"
                  />
                </div>

                {(() => {
                  const q = diarySearch.trim();
                  const filtered = q
                    ? diaryEntries.filter((d) => d.title.includes(q) || d.body.includes(q))
                    : diaryEntries;
                  if (filtered.length === 0) {
                    return (
                      <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-6">
                        {diaryEntries.length === 0
                          ? 'هنوز یادداشتی ثبت نکرده‌ای. اولین خط دفتر خاطراتت فقط روی همین دستگاه ذخیره می‌شود.'
                          : 'یادداشتی با این عبارت پیدا نشد.'}
                      </p>
                    );
                  }
                  return (
                    <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] max-h-[340px] overflow-y-auto pl-1">
                      {filtered.map((entry) => {
                        const meta = MOOD_OPTIONS.find((m) => m.id === entry.mood);
                        return (
                          <article key={entry.id} className="py-3.5 space-y-1.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] truncate">
                                  {entry.title}
                                </h3>
                                <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                                  {new Date(entry.createdAt).toLocaleDateString('fa-IR', {
                                    weekday: 'short',
                                    month: 'long',
                                    day: 'numeric',
                                  })}{' '}
                                  {meta ? `· ${meta.label}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditDiary(entry)}
                                  className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#155249] dark:text-[#7CC4B4] hover:bg-[#E2EFEA] dark:hover:bg-[#19302B] cursor-pointer"
                                  aria-label="ویرایش یادداشت"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteDiary(entry.id)}
                                  className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                                  aria-label="حذف یادداشت"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs sm:text-sm text-[#4F5956] dark:text-[#B2BCB8] leading-relaxed whitespace-pre-line">
                              {entry.body}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </section>

          {/* Gratitude / Shokrgzari with ceremonial candle toggle */}
          <section id="section-gratitude" className={`scroll-mt-24 rounded-3xl border p-6 sm:p-8 space-y-5 transition-colors ${
            candleLit
              ? 'border-[#C8B27B]/60 bg-[#FAF6EC] dark:bg-[#1F1C14]'
              : 'border-[#E5DDD0] dark:border-[#23332F] sanctuary-card'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  دفتر خاطرات قدردانی و شکرگزاری روزانه
                </h2>
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                  سه چیز کوچک که امروز بابتشان قدردان یا شکرگزار هستی
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCandleLit((v) => !v)}
                className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  candleLit
                    ? 'bg-[#9C7232] text-white'
                    : 'border border-[#D5C9B6] dark:border-[#2A3E39] text-[#4F5956] dark:text-[#B2BCB8]'
                }`}
              >
                <Flame className="h-4 w-4" />
                <span>{candleLit ? 'شمع آیین روشن است' : 'روشن کردن حال آیینی'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {val: good1, set: setGood1, ph: 'شکرگزاری اول...'},
                {val: good2, set: setGood2, ph: 'شکرگزاری دوم...'},
                {val: good3, set: setGood3, ph: 'شکرگزاری سوم...'},
              ].map((row, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={row.val}
                  onChange={(e) => row.set(e.target.value)}
                  placeholder={row.ph}
                  className="min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#FFFCF7]/90 dark:bg-[#101917] px-4 text-sm"
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSaveGoodThings}
                className="min-h-[42px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer"
              >
                ذخیره در دفتر شکرگزاری
              </button>
              {goodSaved && (
                <span className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
                  با آرامش ثبت شد
                </span>
              )}
            </div>

            {goodThings.length > 0 && (
              <div className="pt-4 border-t border-[#E4ECE6] dark:border-[#253531] grid grid-cols-1 md:grid-cols-2 gap-4">
                {goodThings.slice(0, 6).map((g) => (
                  <div key={g.id} className="space-y-1 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-[#6E7774] tabular-nums">
                        {new Date(g.createdAt).toLocaleDateString('fa-IR', {month: 'long', day: 'numeric'})}
                      </p>
                      <button
                        type="button"
                        onClick={() => onDeleteGoodThing(g.id)}
                        className="min-h-[26px] min-w-[26px] flex items-center justify-center rounded-md text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                        aria-label="حذف شکرگزاری"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <ul className="list-disc pr-4 space-y-0.5 text-[#394A46] dark:text-[#CBD9D5]">
                      {g.items.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Mind Dump + Unsent Letter */}
          <div id="section-dump" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                تخلیه ذهن ۳ دقیقه‌ای
              </h2>
              <textarea
                rows={6}
                value={dumpText}
                onChange={(e) => {
                  setDumpText(e.target.value);
                  setDumpedMessage('');
                }}
                placeholder="هر چه روی دلت سنگینی می‌کند بنویس تا بعد از رها کردن محو شود..."
                className={`w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-4 text-sm leading-relaxed ${
                  dissolving ? 'animate-dissolve' : ''
                }`}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDissolveDump}
                  disabled={!dumpText.trim() || dissolving}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>دور بریز و رها کن</span>
                </button>
                <VoiceDictateButton
                  compact={false}
                  label="تخلیه با صدا"
                  preferLocal={privacy.localOnlyMode}
                  onTranscript={(txt) => setDumpText((p) => (p ? `${p} ${txt}` : txt))}
                />
                {dumpedMessage && <span className="text-xs text-[#155249] dark:text-[#7CC4B4]">{dumpedMessage}</span>}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                نامه که نمی‌فرستم
              </h2>
              <input
                type="text"
                value={letterTo}
                onChange={(e) => {
                  setLetterTo(e.target.value);
                  setLetterReleased(false);
                }}
                placeholder="خطاب به (اختیاری)..."
                className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 text-sm"
              />
              <textarea
                rows={4}
                value={letterBody}
                onChange={(e) => {
                  setLetterBody(e.target.value);
                  setLetterReleased(false);
                }}
                placeholder="حرف‌های ناگفته..."
                className="w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-4 text-sm"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleReleaseLetter}
                  disabled={!letterBody.trim()}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-6 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-40"
                >
                  <span>نفرست — گفته شد</span>
                </button>
                {letterReleased && <span className="text-xs text-[#155249] dark:text-[#7CC4B4]">گفته شد و رها شد.</span>}
              </div>
            </div>
          </div>

          {/* CBT Reframer */}
          <div id="section-cbt" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#E5DDD0] dark:border-[#23332F] pt-10">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                بازنگری افکار نگران‌کننده
              </h2>
              <div className="flex flex-wrap gap-2">
                {CBT_PRESETS.map((preset) => (
                  <button
                    key={preset.context}
                    type="button"
                    onClick={() => {
                      setCbtContext(preset.context);
                      setCbtThought(preset.thought);
                    }}
                    className="min-h-[36px] rounded-lg border border-[#DFD6C7] dark:border-[#273A35] px-3 py-1.5 text-xs text-[#4F5956] dark:text-[#B2BCB8] cursor-pointer"
                  >
                    نمونه: {preset.context}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={cbtContext}
                onChange={(e) => setCbtContext(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 text-sm"
              />
              <textarea
                rows={3}
                value={cbtThought}
                onChange={(e) => setCbtThought(e.target.value)}
                placeholder="فکر اضطراب‌آور..."
                className="w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-4 text-sm"
              />
              {cbtSafety && <SafetyBanner compact />}
              {cbtError && <p className="text-xs text-[#94473A] dark:text-[#E59D90]">{cbtError}</p>}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleRunCbt()}
                  disabled={!cbtThought.trim() || cbtLoading}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{cbtLoading ? 'در حال بازنگری...' : 'بازنگری فکر'}</span>
                </button>
                <VoiceDictateButton
                  compact={false}
                  label="گفتن با صدا"
                  preferLocal={privacy.localOnlyMode}
                  onTranscript={(txt) => setCbtThought((p) => (p ? `${p} ${txt}` : txt))}
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {cbtDraft && (
                <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                      الگوی احتمالی: {cbtDraft.pattern}
                    </span>
                    <SpeakButton text={`${cbtDraft.balancedThought}. ${cbtDraft.controlStep}`} label="شنیدن" />
                  </div>
                  <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">{cbtDraft.evidenceCheck}</p>
                  <p className="text-sm font-semibold text-[#155249] dark:text-[#7CC4B4] leading-relaxed">
                    {cbtDraft.balancedThought}
                  </p>
                  <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">قدم کوچک: {cbtDraft.controlStep}</p>
                </div>
              )}

              {cbtEntries.length > 0 && (
                <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] border-t border-[#E5DDD0] dark:border-[#23332F]">
                  {cbtEntries.slice(0, 6).map((e) => (
                    <div key={e.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-[11px] text-[#6E7774]">{e.context} · {e.pattern}</p>
                        <p className="text-sm text-[#18211F] dark:text-[#F0ECE4]">{e.balancedThought}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCbt(e.id)}
                        className="min-h-[28px] min-w-[28px] flex items-center justify-center rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer shrink-0"
                        aria-label="حذف بازنگری فکر"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
