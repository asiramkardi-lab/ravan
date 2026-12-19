import {useEffect, useMemo, useState} from 'react';
import {Check, CloudRain, Moon, Pause, Phone, Play, RotateCcw, Wind, X} from 'lucide-react';
import {CRISIS_HOTLINES, SOS_FEELINGS, WIND_DOWN_STEPS} from '../data/persianContent';
import {ambientAudio} from '../lib/audioEngine';
import {toPersianDigits} from '../lib/storage';

interface SosCalmModalProps {
  open: boolean;
  onClose: () => void;
  onMidnightWake: () => void;
  onCompleteCalm?: () => void;
  initialView?: 'sos' | 'winddown';
}

const TOTAL_SECONDS = 90;
const CYCLE_SECONDS = 10; // 4s inhale, 6s exhale

export function SosCalmModal({
  open,
  onClose,
  onMidnightWake,
  onCompleteCalm,
  initialView = 'sos',
}: SosCalmModalProps) {
  const [selectedFeelingId, setSelectedFeelingId] = useState<string>(SOS_FEELINGS[0].id);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [view, setView] = useState<'sos' | 'winddown'>(initialView);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [finishedBanner, setFinishedBanner] = useState(false);

  useEffect(() => {
    if (open) {
      setView(initialView);
      setFinishedBanner(false);
    } else {
      setRunning(false);
      setElapsed(0);
    }
  }, [open, initialView]);

  useEffect(() => {
    if (!open || !running) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= TOTAL_SECONDS) {
          setRunning(false);
          setFinishedBanner(true);
          onCompleteCalm?.();
          return TOTAL_SECONDS;
        }
        const phaseSecond = next % CYCLE_SECONDS;
        if (soundEnabled) {
          if (phaseSecond === 0) ambientAudio.playBreathChime('inhale');
          if (phaseSecond === 4) ambientAudio.playBreathChime('exhale');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, running, soundEnabled, onCompleteCalm]);

  const feeling = useMemo(
    () => SOS_FEELINGS.find((f) => f.id === selectedFeelingId) || SOS_FEELINGS[0],
    [selectedFeelingId],
  );

  if (!open) return null;

  const remaining = Math.max(0, TOTAL_SECONDS - elapsed);
  const cyclePos = elapsed % CYCLE_SECONDS;
  const isInhale = cyclePos < 4;
  const phaseRemaining = isInhale ? 4 - cyclePos : 10 - cyclePos;
  const circleScale = running ? (isInhale ? 'scale-110' : 'scale-90') : 'scale-100';

  const handleToggleRun = () => {
    if (elapsed >= TOTAL_SECONDS) {
      setElapsed(0);
      setFinishedBanner(false);
    }
    const nextRun = !running;
    setRunning(nextRun);
    if (nextRun && soundEnabled && elapsed % CYCLE_SECONDS === 0) {
      ambientAudio.playBreathChime('inhale');
    }
  };

  const handleReset = () => {
    setRunning(false);
    setElapsed(0);
    setFinishedBanner(false);
  };

  const handleToggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const allWindDownDone = checkedSteps.length === WIND_DOWN_STEPS.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="آرامش فوری"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#08100E]/75 backdrop-blur-md animate-soft-fade"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[28px] border border-[#233934] bg-[#101C19] text-[#F2EEE6] shadow-2xl p-5 sm:p-8 space-y-6">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#D9BA7C]">پناهگاه یک‌ضربه · همین الان</p>
            <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#FFFCF7]">
              {view === 'sos' ? 'اینجا در امنیتی، آرام نفس بکش' : 'سه دقیقه رها کردن امروز'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن صفحه آرامش فوری"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#DCE7E3] hover:bg-white/15 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/6 border border-white/10">
          <button
            type="button"
            onClick={() => setView('sos')}
            className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              view === 'sos'
                ? 'bg-[#7CC4B4] text-[#0C1917] font-semibold'
                : 'text-[#C6D5D0] hover:text-white'
            }`}
          >
            آرامش فوری (۹۰ ثانیه)
          </button>
          <button
            type="button"
            onClick={() => setView('winddown')}
            className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              view === 'winddown'
                ? 'bg-[#7CC4B4] text-[#0C1917] font-semibold'
                : 'text-[#C6D5D0] hover:text-white'
            }`}
          >
            رها کردن روز (۳ دقیقه)
          </button>
        </div>

        {view === 'sos' ? (
          <div className="space-y-6">
            {/* Feeling selector */}
            <div className="space-y-2.5">
              <p className="text-xs text-[#AFC2BC]">الان کدام حس نزدیک‌تر است؟</p>
              <div className="flex flex-wrap gap-2">
                {SOS_FEELINGS.map((item) => {
                  const active = item.id === selectedFeelingId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedFeelingId(item.id)}
                      className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D9BA7C] text-[#1A160E] font-semibold'
                          : 'bg-white/8 text-[#DCE7E3] border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="rounded-2xl bg-white/6 border border-white/10 p-4 text-sm leading-relaxed text-[#E7F0ED]">
                {feeling.reassurance}
              </p>
            </div>

            {/* 90-second breathing circle */}
            <div className="flex flex-col items-center justify-center gap-5 py-4">
              <div
                className={`relative flex h-44 w-44 sm:h-48 sm:w-48 items-center justify-center rounded-full border border-[#7CC4B4]/45 bg-[#1B3933]/85 transition-transform duration-[4000ms] ease-in-out ${circleScale}`}
              >
                <div className="text-center space-y-1 px-4">
                  <p className="text-xs text-[#A8C9C0]">
                    {finishedBanner ? 'تمام شد' : running ? (isInhale ? 'دم آرام از بینی' : 'بازدم بلند و رها') : 'آماده شروع'}
                  </p>
                  <p className="font-poetic text-3xl sm:text-4xl font-bold tabular-nums text-[#FFFCF7]">
                    {toPersianDigits(running ? phaseRemaining : remaining)}
                  </p>
                  <p className="text-[11px] text-[#9BB7AF] tabular-nums">
                    {running
                      ? `${toPersianDigits(remaining)} ثانیه مانده`
                      : `${toPersianDigits(TOTAL_SECONDS)} ثانیه آرام‌سازی`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleRun}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#7CC4B4] px-6 py-2 text-sm font-semibold text-[#0C1917] hover:bg-[#96D4C6] transition-colors cursor-pointer"
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{running ? 'مکث' : elapsed > 0 && elapsed < TOTAL_SECONDS ? 'ادامه' : 'شروع تنفس ۹۰ ثانیه‌ای'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="شروع دوباره"
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-4 py-2 text-xs font-medium text-[#E5ECE9] hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>از نو</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-4 py-2 text-xs font-medium text-[#E5ECE9] hover:bg-white/15 cursor-pointer"
                >
                  <Wind className="h-4 w-4" />
                  <span>{soundEnabled ? 'زنگ ملایم روشن' : 'زنگ خاموش'}</span>
                </button>
              </div>
              {finishedBanner && (
                <p className="text-xs text-[#9CD8CA] text-center">
                  آفرین؛ ۹۰ ثانیه همراه خودت بودی. اگر نیاز است یک دور دیگر هم انجام بده.
                </p>
              )}
            </div>

            {/* Midnight wake-up trigger */}
            <div className="rounded-2xl border border-[#2C4741] bg-[#152824] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#FFFCF7] flex items-center gap-2">
                  <Moon className="h-4 w-4 text-[#D9BA7C]" />
                  <span>بیداری نیمه‌شب؟</span>
                </p>
                <p className="text-xs text-[#B3C5BF]">
                  حالت تاریک، صدای باران تهران و تایمر خواب ۳۰ دقیقه‌ای را با یک ضربه روشن کن.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onMidnightWake();
                  setRunning(true);
                }}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D9BA7C] px-4 py-2 text-xs font-semibold text-[#1B170F] hover:bg-[#E5CA92] cursor-pointer shrink-0"
              >
                <CloudRain className="h-4 w-4" />
                <span>باران و شب آرام</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#C7D7D2] leading-relaxed">
              قبل از خواب یا پایان یک روز شلوغ، این سه قدم کوتاه را آرام تیک بزن:
            </p>
            <div className="space-y-3">
              {WIND_DOWN_STEPS.map((step) => {
                const done = checkedSteps.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleToggleStep(step.id)}
                    className={`w-full rounded-2xl border p-4 text-right flex items-start gap-3 transition-colors cursor-pointer ${
                      done
                        ? 'border-[#7CC4B4] bg-[#1A352F]'
                        : 'border-white/12 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? 'border-[#7CC4B4] bg-[#7CC4B4] text-[#0C1917]'
                          : 'border-white/30 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="space-y-1">
                      <span className="block text-sm font-semibold text-[#FFFCF7]">{step.title}</span>
                      <span className="block text-xs text-[#BDD0CA] leading-relaxed">{step.detail}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {allWindDownDone && (
              <div className="rounded-2xl bg-[#1A352F] border border-[#7CC4B4]/50 p-4 text-center space-y-2">
                <p className="text-sm font-semibold text-[#9CD8CA]">
                  امروز را با مهربانی بستی. شب آرامی داشته باشی.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onCompleteCalm?.();
                    onMidnightWake();
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-[#7CC4B4] px-4 py-1.5 text-xs font-semibold text-[#0C1917] cursor-pointer"
                >
                  <CloudRain className="h-3.5 w-3.5" />
                  <span>روشن کردن صدای باران (۳۰ دقیقه)</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quiet crisis hotline footer */}
        <div className="pt-4 border-t border-white/12 space-y-2">
          <p className="text-xs text-[#A5B8B2] flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#D9BA7C]" />
            <span>اگر احساس می‌کنی تنها ماندن سخت است، همین الان با یک انسان واقعی صحبت کن:</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CRISIS_HOTLINES.map((h) => (
              <div
                key={h.number}
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center justify-between gap-2"
              >
                <span className="text-[11px] text-[#D3E0DC] leading-snug">{h.title}</span>
                <span className="text-sm font-bold text-[#D9BA7C] tabular-nums shrink-0">{h.number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
