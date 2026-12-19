import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  BookOpenText,
  Check,
  CloudRain,
  Heart,
  Moon,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import {ASSET_IMAGES, DAILY_CALM_CARDS, MOOD_OPTIONS} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {MoodEntry, MoodId, NavTab} from '../types';

interface HeroOverviewProps {
  onNavigate: (tab: NavTab) => void;
  onQuickJump: (tab: NavTab, subTab?: string) => void;
  onStartNightMode: () => void;
  latestMood: MoodEntry | undefined;
  onQuickMood?: (mood: MoodId) => void;
  breathingSessions: number;
  localOnlyMode: boolean;
  onOpenPrivacy: () => void;
  aliveState: {pressedToday: boolean; count: number};
  onPressAlive: () => void;
  quickCardIndex: number;
  onNextCalmCard: () => void;
}

function getPersianGreeting(): {eyebrow: string; title: string} {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      eyebrow: 'صبح بخیر · آغاز آرام روز',
      title: 'نفس عمیقی بکش، امروز قرار نیست همه چیز را یک‌جا حل کنی',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      eyebrow: 'عصر آرام · مکث میانه روز',
      title: 'لحظه‌ای از شلوغی بیرون بیا؛ اینجا جای سکوت و شنیده شدن است',
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      eyebrow: 'غروب دلنشین · سبک شدن ذهن',
      title: 'بار امروز را آرام پایین بگذار؛ من برای شنیدن کنارت هستم',
    };
  }
  return {
    eyebrow: 'شب بخیر · پناهگاه بی‌خوابی',
    title: 'اگر نیمه‌شب دلت سنگین یا بیدار است، اینجا آرام‌تر صحبت می‌کنیم',
  };
}

export function HeroOverview({
  onNavigate,
  onQuickJump,
  onStartNightMode,
  latestMood,
  onQuickMood,
  breathingSessions,
  localOnlyMode,
  onOpenPrivacy,
  aliveState,
  onPressAlive,
  quickCardIndex,
  onNextCalmCard,
}: HeroOverviewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [teaImgFailed, setTeaImgFailed] = useState(false);
  const [hafezImgFailed, setHafezImgFailed] = useState(false);
  const [rainImgFailed, setRainImgFailed] = useState(false);
  const [cardVisible, setCardVisible] = useState(true);
  const [justLoggedMood, setJustLoggedMood] = useState<MoodId | null>(null);

  const greeting = getPersianGreeting();
  const calmCard = DAILY_CALM_CARDS[quickCardIndex % DAILY_CALM_CARDS.length];
  const moodMeta = latestMood ? MOOD_OPTIONS.find((m) => m.id === latestMood.mood) : undefined;

  useEffect(() => {
    setCardVisible(false);
    const id = setTimeout(() => setCardVisible(true), 60);
    return () => clearTimeout(id);
  }, [quickCardIndex]);

  const handleInstantMood = (mood: MoodId) => {
    onQuickMood?.(mood);
    setJustLoggedMood(mood);
    window.setTimeout(() => setJustLoggedMood(null), 2600);
  };

  return (
    <div className="space-y-10 sm:space-y-14 animate-soft-fade">
      {/* 1. CINEMATIC PERSIAN COURTYARD ARCH HERO */}
      <section className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] min-h-[470px] sm:min-h-[540px] flex flex-col justify-between bg-gradient-to-br from-[#23433D] via-[#1B3530] to-[#0E1E1B] shadow-[0_24px_60px_-28px_rgba(21,55,49,0.45)]">
        {!heroImgFailed && (
          <img
            src={ASSET_IMAGES.sanctuaryArch}
            alt="طاق آرام معماری ایرانی رو به حوض فیروزه‌ای و درختان زیتون"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="animate-gentle-zoom absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Measured warm-pine gradient scrim for crystal-clear RTL contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#0C1917]/88 via-[#0C1917]/60 to-[#0C1917]/22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0C1917]/86 via-transparent to-[#0C1917]/25"
        />

        {/* Hero Copy */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-14 max-w-3xl space-y-5 sm:space-y-6">
          <p className="text-xs sm:text-[13px] font-medium text-[#E8D5AE] tracking-wide">
            {greeting.eyebrow}
          </p>

          <h1 className="font-poetic text-[1.95rem] sm:text-5xl lg:text-[3.35rem] font-bold leading-[1.34] text-[#FFFCF7]">
            {greeting.title}
          </h1>

          <p className="text-sm sm:text-base lg:text-[17px] text-[#EDE9E0]/90 leading-[1.9] max-w-xl">
            همراه فارسی‌زبان آرامش با حافظه، بدون ثبت‌نام و بدون تبلیغات — از صدای باران تهران و تمرین تنفس تا تعارف‌سنج، فال حافظ و پناهگاه ساعت ۳ صبح.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="min-h-[50px] inline-flex items-center gap-2.5 rounded-full bg-[#FFFCF7] px-7 py-3 text-sm sm:text-[15px] font-semibold text-[#155249] hover:bg-[#F3EDE0] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.45)]"
            >
              <span>شروع گفتگوی آرام</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onQuickJump('breathe', 'breath')}
              className="min-h-[50px] inline-flex items-center gap-2 rounded-full border border-[#FFFCF7]/40 bg-[#0F2420]/45 backdrop-blur-md px-6 py-3 text-sm sm:text-[15px] font-medium text-[#FFFCF7] hover:bg-[#FFFCF7]/18 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Wind className="h-4 w-4 text-[#B7E3D8]" />
              <span>تنفس ۶۰ ثانیه</span>
            </button>
          </div>
        </div>

        {/* Embedded 1-Tap Instant Mood Check-In Bar */}
        <div className="relative z-10 border-t border-white/15 bg-[#0E1E1B]/62 backdrop-blur-xl px-5 sm:px-10 lg:px-14 py-4 sm:py-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#FFFCF7]">
                همین الان چه حالی داری؟
              </p>
              <p className="text-xs text-[#E4DFD4]/80">
                {justLoggedMood
                  ? 'ثبت شد — ممنون که با خودت صادق بودی'
                  : moodMeta
                  ? `آخرین حال ثبت‌شده: ${moodMeta.label}`
                  : 'با یک ضربه ثبت کن تا نَفَس الگوی هفته را بسازد'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              {MOOD_OPTIONS.map((m) => {
                const isSelected = latestMood?.mood === m.id;
                const isJust = justLoggedMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleInstantMood(m.id)}
                    className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isJust || isSelected
                        ? 'bg-[#7CC4B4] text-[#0C1917] font-semibold'
                        : 'bg-white/12 text-[#FFFCF7] hover:bg-white/22 border border-white/15'
                    }`}
                  >
                    {isJust && <Check className="h-3.5 w-3.5" />}
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRIC ARCHITECTURAL BENTO SHOWCASE */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
              فضاهای اصلی نَفَس
            </p>
            <h2 className="mt-1 font-poetic text-2xl sm:text-[2rem] font-bold text-[#18211F] dark:text-[#F0ECE4]">
              امروز دلت کدام آرامش را می‌خواهد؟
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
            هر فضا دقیقاً برای یک لحظه از زندگی ساخته شده است
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
          {/* Tile A — Wide photographic card: Journal, Sleep & Weekly Report */}
          <button
            type="button"
            onClick={() => onQuickJump('journal', 'dashboard')}
            className="group md:col-span-7 relative overflow-hidden rounded-[28px] min-h-[290px] sm:min-h-[320px] text-right sanctuary-card flex flex-col justify-end cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
          >
            {!teaImgFailed ? (
              <img
                src={ASSET_IMAGES.morningTeaJournal}
                alt="فنجان چای ایرانی و دفترچه یادداشت روزانه در نور صبح"
                referrerPolicy="no-referrer"
                onError={() => setTeaImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#EDE4D3] to-[#D8CBB3] dark:from-[#232018] dark:to-[#181610]" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#161B1A]/90 via-[#161B1A]/38 to-transparent"
            />
            <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-md text-[#FFFCF7]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#E8D5AE]">
                  <BookOpenText className="h-3.5 w-3.5" />
                  <span>حال و دفترچه · گزارش هفتگی</span>
                </span>
                <h3 className="font-poetic text-2xl sm:text-[1.75rem] font-bold leading-snug">
                  ثبت خواب، قدردانی و بازنگری افکار نگران‌کننده
                </h3>
                <p className="text-xs sm:text-sm text-[#EDE9E0]/85 leading-relaxed tabular-nums">
                  {toPersianDigits(breathingSessions)} جلسه تنفس ثبت شده · {moodMeta ? `حال اخیر: ${moodMeta.label}` : 'آماده اولین یادداشت تو'}
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFCF7] text-[#155249] transition-transform duration-200 group-hover:-translate-x-1">
                <ArrowLeft className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* Tile B — Deep Pine-Teal atmospheric card: 3 AM Sanctuary */}
          <div className="md:col-span-5 rounded-[28px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] bg-gradient-to-br from-[#154A42] via-[#103832] to-[#0B2521] text-[#FFFCF7] shadow-[0_22px_50px_-24px_rgba(16,56,50,0.55)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#C7E6DE]/85">
                <span className="inline-flex items-center gap-1.5">
                  <Moon className="h-4 w-4 text-[#D9BA7C]" />
                  <span>همراه شب‌های بی‌خوابی</span>
                </span>
                <span>۳ تا ۵ صبح</span>
              </div>

              <h3 className="font-poetic text-2xl sm:text-[1.7rem] font-bold leading-snug">
                گاهی فقط می‌خواهی کسی بدون قضاوت و نصیحت گوش دهد
              </h3>

              <p className="text-sm text-[#DCEAE6]/85 leading-[1.85]">
                حالت شبانه با پاسخ‌های کوتاه‌تر، نور ملایم‌تر و گزینه «فقط گوش بده» کنار توست.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-6">
              <button
                type="button"
                onClick={onStartNightMode}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#D9BA7C] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#13201D] hover:bg-[#E5C98E] transition-colors cursor-pointer"
              >
                <span>ورود به حالت شبانه</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onQuickJump('companion', 'tellme')}
                className="min-h-[44px] rounded-full border border-white/25 bg-white/8 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#FFFCF7] hover:bg-white/16 transition-colors cursor-pointer"
              >
                به من بگو
              </button>
            </div>
          </div>

          {/* Tile C — Photo card: Hafez, Estekhareh & Affirmations */}
          <button
            type="button"
            onClick={() => onQuickJump('culture', 'hafez')}
            className="group md:col-span-5 relative overflow-hidden rounded-[28px] min-h-[260px] text-right sanctuary-card flex flex-col justify-end cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
          >
            {!hafezImgFailed ? (
              <img
                src={ASSET_IMAGES.hafezStill}
                alt="دیوان حافظ در نور گرم و آرام"
                referrerPolicy="no-referrer"
                onError={() => setHafezImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#3A3022] to-[#1D1811]" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#17120D]/90 via-[#17120D]/42 to-transparent"
            />
            <div className="relative z-10 p-6 sm:p-7 space-y-2 text-[#FFFCF7]">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#E8D5AE]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>آیین و فرهنگ ایرانی</span>
              </span>
              <h3 className="font-poetic text-2xl font-bold leading-snug">
                فال حافظ، استخاره و تعارف‌سنج
              </h3>
              <p className="text-xs sm:text-sm text-[#EDE9E0]/85 leading-relaxed">
                تفسیر خودشناسی بدون پیش‌گویی و سه پاسخ مؤدبانه برای مرزهای روزمره.
              </p>
            </div>
          </button>

          {/* Tile D — Wide photo card: Soundscapes & Calm Box */}
          <button
            type="button"
            onClick={() => onQuickJump('breathe', 'sound')}
            className="group md:col-span-7 relative overflow-hidden rounded-[28px] min-h-[260px] text-right sanctuary-card flex flex-col justify-end cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
          >
            {!rainImgFailed ? (
              <img
                src={ASSET_IMAGES.tehranRain}
                alt="باران آرام روی شیشه پنجره در غروب تهران"
                referrerPolicy="no-referrer"
                onError={() => setRainImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#23353A] to-[#131E21]" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0F1B1D]/90 via-[#0F1B1D]/38 to-transparent"
            />
            <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-md text-[#FFFCF7]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#C7E6DE]">
                  <CloudRain className="h-3.5 w-3.5" />
                  <span>صدای طبیعت و آرامش</span>
                </span>
                <h3 className="font-poetic text-2xl sm:text-[1.75rem] font-bold leading-snug">
                  باران تهران، قل‌قل سماور و سکوت کویر مرنجاب
                </h3>
                <p className="text-xs sm:text-sm text-[#EDE9E0]/85 leading-relaxed">
                  ترکیب دلخواه صداها با تایمر خواب خودکار و پخش مداوم در تمام صفحات.
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFCF7] text-[#155249] transition-transform duration-200 group-hover:-translate-x-1">
                <ArrowLeft className="h-4 w-4" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. QUIET SAND-STONE RITUAL BAND */}
      <section className="sanctuary-panel-soft rounded-[28px] p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Today's Calm Card */}
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
              یادآوری امروز · {calmCard.tag}
            </p>
            <div
              className={`space-y-2 transition-opacity duration-200 ${
                cardVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <h3 className="font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F0ECE4] leading-snug">
                {calmCard.title}
              </h3>
              <p className="text-sm text-[#56605D] dark:text-[#A8B4B0] leading-relaxed">
                {calmCard.line}
              </p>
            </div>
            <button
              type="button"
              onClick={onNextCalmCard}
              className="pt-1 text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
            >
              نمایش یادآوری بعدی ←
            </button>
          </div>

          {/* Hairline Divider */}
          <div className="hidden lg:flex justify-center lg:col-span-1">
            <div className="h-24 w-px bg-[#D9CFBE] dark:bg-[#2A3D38]" />
          </div>

          {/* Alive Presence Ritual */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-medium text-[#56605D] dark:text-[#9BA8A4]">
              آیین کوچک حضور
            </p>
            <p className="text-sm font-medium text-[#18211F] dark:text-[#F0ECE4] leading-relaxed tabular-nums">
              امروز {toPersianDigits(aliveState.count)} نفر این نشان آرامش را روشن کرده‌اند.
            </p>
            <button
              type="button"
              onClick={onPressAlive}
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                aliveState.pressedToday
                  ? 'bg-[#E2EFEA] dark:bg-[#1A332D] text-[#155249] dark:text-[#7CC4B4]'
                  : 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] hover:bg-[#0F3E37] dark:hover:bg-[#93D0C2]'
              }`}
            >
              {aliveState.pressedToday ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>حاضرم — تنها نیستی</span>
                </>
              ) : (
                <>
                  <Heart className="h-4 w-4" />
                  <span>امروز زنده‌ام</span>
                </>
              )}
            </button>
          </div>

          {/* Privacy Assurance */}
          <div className="lg:col-span-3 lg:border-r lg:border-[#D9CFBE] dark:lg:border-[#2A3D38] lg:pr-7 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[#155249] dark:text-[#7CC4B4]">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                {localOnlyMode ? 'کاملاً روی دستگاه تو' : 'بدون حساب و ردیاب'}
              </span>
            </div>
            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
              همه یادداشت‌ها و حال‌هایت خصوصی می‌ماند و هر لحظه می‌توانی پاکشان کنی.
            </p>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
            >
              مدیریت حریم خصوصی ←
            </button>
          </div>
        </div>
      </section>

      {/* 4. CLEAN HAIRLINE TOOL INDEX (All tools, 1-click, zero box clutter) */}
      <section className="space-y-5 px-1">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#56605D] dark:text-[#9BA8A4]">
              فهرست کامل ابزارها
            </p>
            <h2 className="mt-1 font-poetic text-2xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
              هر آنچه برای مراقبت روزمره نیاز داری
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-[#E5DDD0] dark:border-[#23332F]">
          {(
            [
              {label: 'سنجش اضطراب و افسردگی', desc: 'ارزیابی ساده و محرمانه روند روحیه', tab: 'journal' as NavTab, sub: 'tests'},
              {label: 'ثبت خواب و نمودار کیفیت', desc: 'دیدن ارتباط خواب شبانه با حال روز بعد', tab: 'journal' as NavTab, sub: 'sleep'},
              {label: 'جعبه آرامش فوری', desc: 'پناهگاه یک‌ضربه‌ای برای لحظات آشفتگی', tab: 'breathe' as NavTab, sub: 'calmbox'},
              {label: 'کارت‌های مقابله شخصی', desc: 'جملات و گام‌های آرام‌کننده خودت', tab: 'breathe' as NavTab, sub: 'grounding'},
              {label: 'استخاره به سبک آوینی', desc: 'با آیه، ترجمه، نیت و تاریخچه کامل', tab: 'culture' as NavTab, sub: 'estekhareh'},
              {label: 'جملات مثبت و دلگرمی', desc: 'ذخیره جمله‌های محبوب روزمره', tab: 'culture' as NavTab, sub: 'affirmations'},
              {label: 'تعارف‌سنج روابط ایرانی', desc: 'ساخت پاسخ‌های مؤدبانه بدون عذاب وجدان', tab: 'culture' as NavTab, sub: 'taarof'},
              {label: 'پشتیبانی کنکور و امتحانات', desc: 'برنامه ۷ روزه آرام‌سازی قبل از آزمون', tab: 'special' as NavTab, sub: undefined},
              {label: 'حالت سالمندان و خانواده', desc: 'خط درشت، صوتی و آلبوم خاطرات خانوادگی', tab: 'special' as NavTab, sub: undefined},
            ] as const
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onQuickJump(item.tab, item.sub)}
              className="group text-right py-5 sm:pl-6 border-b border-[#E5DDD0] dark:border-[#23332F] hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm sm:text-[15px] font-semibold text-[#18211F] dark:text-[#F0ECE4] group-hover:text-[#155249] dark:group-hover:text-[#7CC4B4] transition-colors truncate">
                  {item.label}
                </p>
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] truncate">
                  {item.desc}
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 text-[#8B938F] group-hover:text-[#155249] dark:group-hover:text-[#7CC4B4] group-hover:-translate-x-1 transition-all shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
