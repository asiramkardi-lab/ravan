import {useEffect, useState} from 'react';
import {
  Check,
  CloudRain,
  Package,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  ASSET_IMAGES,
  BREATHING_PRESETS,
  COPING_CARDS,
  CRISIS_HOTLINES,
  GROUNDING_STEPS,
  POSITIVE_AFFIRMATIONS,
  SOUND_PRESET_MIXES,
  SOUND_TRACKS,
} from '../data/persianContent';
import {ambientAudio} from '../lib/audioEngine';
import {toPersianDigits} from '../lib/storage';
import type {CustomCopingCard, SoundTrack} from '../types';
import {SpeakButton} from './VoiceControls';

interface BreatheAndSoundViewProps {
  onCompleteSession: () => void;
  totalSessions: number;
  volumes: Record<SoundTrack['id'], number>;
  onVolumeChange: (id: SoundTrack['id'], val: number) => void;
  onApplyMix: (mix: Record<SoundTrack['id'], number>) => void;
  sleepMinutesLeft: number | null;
  onSetSleepTimer: (minutes: number | null) => void;
  onStopAllSounds: () => void;
  customCards: CustomCopingCard[];
  onAddCustomCard: (card: CustomCopingCard) => void;
  onDeleteCustomCard: (id: string) => void;
  initialSubTab?: 'breath' | 'sound' | 'calmbox' | 'grounding';
}

const CALM_BOX_CHECKLIST = [
  'یک لیوان آب خنک یا چای گرم دستت بگیر',
  'شانه‌هایت را آرام پایین بینداز و فک را شل کن',
  'پرده را کمی کنار بزن و به یک نقطه دور نگاه کن',
  'اعلان‌های گوشی را برای ۱۵ دقیقه روی سکوت بگذار',
];

export function BreatheAndSoundView({
  onCompleteSession,
  totalSessions,
  volumes,
  onVolumeChange,
  onApplyMix,
  sleepMinutesLeft,
  onSetSleepTimer,
  onStopAllSounds,
  customCards,
  onAddCustomCard,
  onDeleteCustomCard,
  initialSubTab = 'breath',
}: BreatheAndSoundViewProps) {
  const [presetId, setPresetId] = useState(BREATHING_PRESETS[0].id);
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATHING_PRESETS[0].phases[0].seconds);
  const [cycle, setCycle] = useState(1);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [completedBanner, setCompletedBanner] = useState(false);

  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [activeSubTab, setActiveSubTab] = useState<'breath' | 'sound' | 'calmbox' | 'grounding'>(
    initialSubTab
  );

  // Grounding & Coping Cards state
  const [groundingValues, setGroundingValues] = useState<string[]>(['', '', '', '', '']);
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>({});
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardCategory, setNewCardCategory] = useState('یادآوری شخصی');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardPrompt, setNewCardPrompt] = useState('');
  const [newCardStep, setNewCardStep] = useState('');

  // Calm Box state
  const [calmChecked, setCalmChecked] = useState<Record<number, boolean>>({});
  const [calmAffirmIdx, setCalmAffirmIdx] = useState(0);
  const [calmImgFailed, setCalmImgFailed] = useState(false);

  const preset = BREATHING_PRESETS.find((p) => p.id === presetId) || BREATHING_PRESETS[0];
  const currentPhase = preset.phases[phaseIdx] || preset.phases[0];
  const calmAffirm = POSITIVE_AFFIRMATIONS[calmAffirmIdx % POSITIVE_AFFIRMATIONS.length];

  // Reset pacer when preset changes
  useEffect(() => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(preset.phases[0].seconds);
    setCycle(1);
    setCompletedBanner(false);
  }, [presetId, preset.phases]);

  // Breathing timer tick
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextPhase = phaseIdx + 1;
        if (nextPhase < preset.phases.length) {
          setPhaseIdx(nextPhase);
          if (chimeEnabled) {
            const pLabel = preset.phases[nextPhase].label;
            ambientAudio.playBreathChime(
              pLabel.includes('بازدم')
                ? 'exhale'
                : pLabel.includes('مکث') || pLabel.includes('نگه')
                  ? 'hold'
                  : 'inhale'
            );
          }
          return preset.phases[nextPhase].seconds;
        }
        if (cycle < preset.defaultCycles) {
          setCycle((c) => c + 1);
          setPhaseIdx(0);
          if (chimeEnabled) ambientAudio.playBreathChime('inhale');
          return preset.phases[0].seconds;
        }
        setRunning(false);
        setCompletedBanner(true);
        onCompleteSession();
        return preset.phases[0].seconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phaseIdx, cycle, preset, chimeEnabled, onCompleteSession]);

  const handleToggleRun = () => {
    if (!running) {
      setCompletedBanner(false);
      if (chimeEnabled) ambientAudio.playBreathChime('inhale');
    }
    setRunning((r) => !r);
  };

  const handleQuickStartBreath = () => {
    setPresetId('4-7-8');
    setActiveSubTab('breath');
    setCompletedBanner(false);
    setRunning(true);
    if (chimeEnabled) ambientAudio.playBreathChime('inhale');
  };

  const handleSaveCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim() || !newCardPrompt.trim()) return;
    onAddCustomCard({
      id: `cc-${Date.now()}`,
      category: newCardCategory.trim() || 'یادآوری شخصی',
      title: newCardTitle.trim(),
      prompt: newCardPrompt.trim(),
      step: newCardStep.trim() || 'یک نفس آرام بکش و به خودت مهربان باش.',
    });
    setNewCardTitle('');
    setNewCardPrompt('');
    setNewCardStep('');
    setShowAddCard(false);
  };

  const anySoundPlaying = Object.values(volumes).some((v) => v > 0.01);
  const allCopingCards = [
    ...customCards.map((c) => ({...c, isCustom: true})),
    ...COPING_CARDS.map((c) => ({...c, isCustom: false})),
  ];

  // Scale factor for breathing circle (compositor-only transform)
  const isInhale = currentPhase.label.includes('دم') && !currentPhase.label.includes('بازدم');
  const isHoldHigh = currentPhase.label.includes('نگه') || currentPhase.label.includes('مکث بالا');
  const circleScale = running ? (isInhale || isHoldHigh ? 1.24 : 0.86) : 1;

  return (
    <div className="space-y-10 animate-soft-fade">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
            مجموع تمرین‌های ثبت‌شده: {toPersianDigits(totalSessions)} جلسه
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            تنفس، صدای آرامش و جعبه آرامش
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631] self-start">
          {(
            [
              {id: 'breath', label: 'تمرین نفس'},
              {id: 'sound', label: 'صدای آرامش'},
              {id: 'calmbox', label: 'جعبه آرامش'},
              {id: 'grounding', label: 'کارت‌های مقابله'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                  : 'text-[#56605D] dark:text-[#9BA8A4] hover:text-[#18211F] dark:hover:text-[#F0ECE4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. BREATHING PACER */}
      {activeSubTab === 'breath' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card px-6 py-12 sm:py-16 space-y-8">
            <div className="relative flex h-60 w-60 items-center justify-center">
              <div
                aria-hidden="true"
                style={{
                  transform: `scale(${circleScale})`,
                  transition: `transform ${running ? currentPhase.seconds : 0.6}s cubic-bezier(0.37, 0, 0.63, 1)`,
                }}
                className="absolute inset-4 rounded-full bg-[#E2EFEA]/85 dark:bg-[#1A322C]/90"
              />
              <div
                aria-hidden="true"
                style={{
                  transform: `scale(${running ? (isInhale || isHoldHigh ? 1.12 : 0.92) : 1})`,
                  transition: `transform ${running ? currentPhase.seconds : 0.6}s cubic-bezier(0.37, 0, 0.63, 1)`,
                }}
                className="absolute inset-10 rounded-full border border-[#155249]/30 dark:border-[#7CC4B4]/35"
              />
              <div className="relative z-10 text-center space-y-1">
                <p className="text-4xl font-bold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                  {toPersianDigits(secondsLeft)}
                </p>
                <p className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                  {completedBanner ? 'آفرین، تمام شد' : currentPhase.label}
                </p>
              </div>
            </div>

            <div className="text-center space-y-1 max-w-sm">
              <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">
                {completedBanner
                  ? 'چند لحظه در همین حس سبکی بمان. این جلسه روی دستگاهت ثبت شد.'
                  : currentPhase.instruction}
              </p>
              <p className="text-xs text-[#6E7774] dark:text-[#889692] tabular-nums">
                چرخه {toPersianDigits(cycle)} از {toPersianDigits(preset.defaultCycles)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleToggleRun}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-7 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] hover:bg-[#0F3E37] cursor-pointer"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{running ? 'توقف موقت' : 'شروع تمرین'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setPhaseIdx(0);
                  setCycle(1);
                  setSecondsLeft(preset.phases[0].seconds);
                  setCompletedBanner(false);
                }}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2.5 text-sm text-[#4F5956] dark:text-[#A6B1AD] hover:bg-[#EFEAE0] dark:hover:bg-[#1C2C28] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>از نو</span>
              </button>

              <button
                type="button"
                onClick={() => setChimeEnabled((v) => !v)}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2.5 text-xs font-medium text-[#4F5956] dark:text-[#A6B1AD] hover:bg-[#EFEAE0] dark:hover:bg-[#1C2C28] cursor-pointer"
              >
                {chimeEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                <span>{chimeEnabled ? 'زنگ آرام روشن' : 'بی‌صدا'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
            {BREATHING_PRESETS.map((item) => {
              const active = item.id === presetId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPresetId(item.id)}
                  className={`w-full text-right py-5 px-3 transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'bg-[#E2EFEA]/55 dark:bg-[#182E29]/60'
                      : 'hover:bg-[#EFEAE0]/50 dark:hover:bg-[#14201E]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                      {item.title}
                    </span>
                    <span className="text-xs text-[#155249] dark:text-[#7CC4B4]">
                      {item.contextTag}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                    {item.subtitle}
                  </p>
                  <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                    {toPersianDigits(item.defaultCycles)} چرخه ·{' '}
                    {item.phases
                      .map((p) => `${p.label} ${toPersianDigits(p.seconds)} ثانیه`)
                      .join(' — ')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. PRO SOUNDSCAPES MIXER */}
      {activeSubTab === 'sound' && (
        <div className="space-y-8">
          {/* Preset Mixes & Sleep Timer */}
          <div className="flex flex-col gap-5 pb-5 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-[#4F5956] dark:text-[#B2BCB8]">
                <Timer className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
                <span>
                  {sleepMinutesLeft !== null
                    ? `خاموشی خودکار تا ${toPersianDigits(sleepMinutesLeft)} دقیقه دیگر`
                    : 'میکسر چندلایه صداهای بومی — پخش در تمام صفحات حفظ می‌شود'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[10, 20, 30, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSetSleepTimer(sleepMinutesLeft === m ? null : m)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                      sleepMinutesLeft === m
                        ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                        : 'border border-[#D5C9B6] dark:border-[#2A3E39] text-[#4F5956] dark:text-[#A6B1AD]'
                    }`}
                  >
                    {toPersianDigits(m)} دقیقه
                  </button>
                ))}
                {anySoundPlaying && (
                  <button
                    type="button"
                    onClick={onStopAllSounds}
                    className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                  >
                    توقف همه
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#6E7774] dark:text-[#889692] pl-1">ترکیب آماده:</span>
              {SOUND_PRESET_MIXES.map((mixPreset) => (
                <button
                  key={mixPreset.id}
                  type="button"
                  onClick={() => onApplyMix(mixPreset.mix)}
                  className="min-h-[36px] rounded-xl border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card px-3.5 py-1.5 text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] hover:border-[#155249] dark:hover:border-[#7CC4B4] cursor-pointer transition-colors"
                >
                  {mixPreset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SOUND_TRACKS.map((track) => {
              const vol = volumes[track.id] || 0;
              const active = vol > 0.01;
              return (
                <div
                  key={track.id}
                  className={`rounded-3xl overflow-hidden border sanctuary-card flex flex-col transition-colors ${
                    active
                      ? 'border-[#155249] dark:border-[#7CC4B4]'
                      : 'border-[#E5DDD0] dark:border-[#23332F]'
                  }`}
                >
                  {track.image ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#E7DFD2] to-[#D2C7B5] dark:from-[#192825] dark:to-[#13201D]">
                      {!failedImgs[track.id] && (
                        <img
                          src={track.image}
                          alt={track.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImgs((prev) => ({...prev, [track.id]: true}))
                          }
                          className="h-full w-full object-cover"
                        />
                      )}
                      {active && (
                        <div className="absolute inset-0 bg-[#0E1917]/20 flex items-end justify-start p-3.5">
                          <span className="inline-flex items-end gap-0.5 h-4" aria-hidden="true">
                            <span className="w-1 h-2 bg-[#FFFCF7]/90 rounded-sm motion-safe:animate-pulse" />
                            <span className="w-1 h-4 bg-[#FFFCF7] rounded-sm motion-safe:animate-pulse" />
                            <span className="w-1 h-3 bg-[#FFFCF7]/90 rounded-sm motion-safe:animate-pulse" />
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative aspect-[4/3] w-full flex flex-col justify-end p-6 bg-gradient-to-br from-[#EFEAE0] via-[#E5DDD0] to-[#D9CFBE] dark:from-[#182623] dark:via-[#19302B] dark:to-[#111D1B]">
                      <p className="font-poetic text-3xl text-[#155249] dark:text-[#7CC4B4]">
                        {track.title}
                      </p>
                      {active && (
                        <span
                          className="mt-2 inline-flex items-end gap-0.5 h-4"
                          aria-hidden="true"
                        >
                          <span className="w-1 h-2 bg-[#155249] dark:bg-[#7CC4B4] rounded-sm motion-safe:animate-pulse" />
                          <span className="w-1 h-4 bg-[#155249] dark:bg-[#7CC4B4] rounded-sm motion-safe:animate-pulse" />
                          <span className="w-1 h-3 bg-[#155249] dark:bg-[#7CC4B4] rounded-sm motion-safe:animate-pulse" />
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                          {track.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onVolumeChange(track.id, active ? 0 : 0.45)}
                          className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#155249] dark:bg-[#7CC4B4] text-white dark:text-[#0C1412]'
                              : 'bg-[#EFEAE0] dark:bg-[#1A2926] text-[#4F5956] dark:text-[#A6B1AD]'
                          }`}
                          aria-label={active ? `قطع ${track.title}` : `پخش ${track.title}`}
                        >
                          {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{track.subtitle}</p>
                      <p className="text-[11px] text-[#6E7774] dark:text-[#889692]">
                        {track.accentNote}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={vol}
                        onChange={(e) => onVolumeChange(track.id, Number(e.target.value))}
                        className="calm-slider flex-1"
                        aria-label={`بلندی صدای ${track.title}`}
                      />
                      <span className="w-9 text-left text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                        {toPersianDigits(Math.round(vol * 100))}٪
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. CALM BOX (جعبه آرامش) */}
      {activeSubTab === 'calmbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden bg-gradient-to-br from-[#E7DFD2] to-[#D4C9B8] dark:from-[#192825] dark:to-[#13201D]">
              {!calmImgFailed && (
                <img
                  src={ASSET_IMAGES.calmBox}
                  alt="فضای آرامش‌بخش جعبه آرامش"
                  referrerPolicy="no-referrer"
                  onError={() => setCalmImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs text-[#155249] dark:text-[#7CC4B4]">
                <Package className="h-4 w-4" />
                <span>ابزار نجات در لحظات فشار شدید</span>
              </div>
              <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                جعبه آرامش فوری
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                هر وقت اضطراب یا شلوغی ذهن ناگهان بالا رفت، بدون فکر کردن فقط یکی از این قدم‌های آماده را اجرا کن.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onVolumeChange('rain', volumes.rain > 0.01 ? 0 : 0.55)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-5 py-2.5 text-xs sm:text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer"
              >
                <CloudRain className="h-4 w-4" />
                <span>{volumes.rain > 0.01 ? 'قطع باران تهران' : 'پخش فوری باران تهران'}</span>
              </button>
              <button
                type="button"
                onClick={handleQuickStartBreath}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#18211F] dark:text-[#F0ECE4] cursor-pointer"
              >
                <Wind className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
                <span>تنفس فوری ۴-۷-۸</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            {/* Random Positive Affirmation */}
            <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                  جمله آرامش‌بخش لحظه · {calmAffirm.category}
                </p>
                <div className="flex items-center gap-2">
                  <SpeakButton text={calmAffirm.text} label="خوانش" />
                  <button
                    type="button"
                    onClick={() => setCalmAffirmIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1 text-xs text-[#155249] dark:text-[#7CC4B4] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>جمله بعدی</span>
                  </button>
                </div>
              </div>
              <p className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8] leading-[1.8]">
                «{calmAffirm.text}»
              </p>
            </div>

            {/* Sensory Checklist */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                چک‌لیست ۲ دقیقه‌ای بازگشت به بدن
              </h3>
              <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
                {CALM_BOX_CHECKLIST.map((item, idx) => {
                  const checked = Boolean(calmChecked[idx]);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setCalmChecked((prev) => ({...prev, [idx]: !prev[idx]}))
                      }
                      className="w-full py-3.5 flex items-center gap-3 text-right cursor-pointer"
                    >
                      <span
                        className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#155249] border-[#155249] dark:bg-[#7CC4B4] dark:border-[#7CC4B4] text-white dark:text-[#0C1412]'
                            : 'border-[#D5C9B6] dark:border-[#2C403B]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span
                        className={`text-sm ${
                          checked
                            ? 'line-through text-[#6E7774] dark:text-[#889692]'
                            : 'text-[#18211F] dark:text-[#F0ECE4]'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Crisis Support Row */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-[#56605D] dark:text-[#9BA8A4]">
                اگر فشار بیشتر از توان الانت است، تنها نیستی:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#E5DDD0] dark:border-[#23332F] pt-4">
                {CRISIS_HOTLINES.map((h) => (
                  <div key={h.number} className="space-y-0.5">
                    <p className="text-lg font-bold text-[#94473A] dark:text-[#E59D90] tabular-nums">
                      {h.number}
                    </p>
                    <p className="text-xs font-medium text-[#18211F] dark:text-[#F0ECE4]">
                      {h.title}
                    </p>
                    <p className="text-[11px] text-[#6E7774] dark:text-[#889692]">{h.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. GROUNDING 5-4-3-2-1 + INTERACTIVE COPING CARDS */}
      {activeSubTab === 'grounding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-1">
              <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                زمین‌گیری ۵-۴-۳-۲-۱
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                وقتی خبر بد شنیده‌ای یا اضطراب بالا رفته، همین الان به بدنت برگرد.
              </p>
            </div>

            <div className="space-y-4">
              {GROUNDING_STEPS.map((step, i) => {
                const filled = groundingValues[i].trim().length > 0;
                return (
                  <div key={step.count} className="space-y-1.5">
                    <label className="flex items-center justify-between text-sm font-medium text-[#18211F] dark:text-[#F0ECE4]">
                      <span className="tabular-nums">
                        {toPersianDigits(step.count)} {step.label}
                      </span>
                      {filled && (
                        <Check className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
                      )}
                    </label>
                    <input
                      type="text"
                      value={groundingValues[i]}
                      onChange={(e) => {
                        const next = [...groundingValues];
                        next[i] = e.target.value;
                        setGroundingValues(next);
                      }}
                      placeholder={step.placeholder}
                      className="w-full min-h-[44px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-4 py-2 text-sm text-[#18211F] dark:text-[#F0ECE4] placeholder:text-[#7A8F8A]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
                  کارت‌های مقابله
                </h2>
                <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                  روی هر کارت بزن تا قدم عملی آن باز شود؛ کارت‌های شخصی خودت را هم اضافه کن.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCard((v) => !v)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 py-1.5 text-xs font-medium text-[#155249] dark:text-[#7CC4B4] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showAddCard ? 'بستن فرم' : 'کارت شخصی جدید'}</span>
              </button>
            </div>

            {showAddCard && (
              <form
                onSubmit={handleSaveCustomCard}
                className="rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newCardTitle}
                    onChange={(e) => setNewCardTitle(e.target.value)}
                    placeholder="عنوان (مثلاً قبل از جلسه مهم)"
                    className="min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={newCardCategory}
                    onChange={(e) => setNewCardCategory(e.target.value)}
                    placeholder="دسته‌بندی"
                    className="min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-3 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newCardPrompt}
                  onChange={(e) => setNewCardPrompt(e.target.value)}
                  placeholder="جمله‌ای که در آن لحظه آرام‌ترت می‌کند..."
                  className="w-full rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] p-3 text-sm"
                />
                <input
                  type="text"
                  value={newCardStep}
                  onChange={(e) => setNewCardStep(e.target.value)}
                  placeholder="یک قدم عملی کوچک (اختیاری)"
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] px-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={!newCardTitle.trim() || !newCardPrompt.trim()}
                  className="min-h-[40px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-5 text-xs font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
                >
                  ذخیره کارت
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {allCopingCards.map((card) => {
                const flipped = Boolean(revealedCards[card.id]);
                return (
                  <div
                    key={card.id}
                    className="rounded-2xl border border-[#E5DDD0] dark:border-[#23332F] sanctuary-card p-5 flex flex-col justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedCards((prev) => ({...prev, [card.id]: !prev[card.id]}))
                      }
                      className="text-right space-y-2 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                          {card.category}
                        </span>
                        <span className="text-[11px] text-[#155249] dark:text-[#7CC4B4]">
                          {flipped ? 'برگشت' : 'نمایش قدم عملی'}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                        {card.title}
                      </h3>
                      {!flipped ? (
                        <p className="text-sm text-[#394A46] dark:text-[#CBD9D5] leading-relaxed">
                          «{card.prompt}»
                        </p>
                      ) : (
                        <p className="text-sm text-[#155249] dark:text-[#7CC4B4] leading-relaxed font-medium">
                          قدم کوچک: {card.step}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFEAE0] dark:border-[#23332F]">
                      <SpeakButton
                        text={`${card.title}. ${card.prompt}. ${card.step}`}
                        label="شنیدن"
                      />
                      {card.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomCard(card.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#94473A] dark:text-[#E59D90] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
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
