import {useEffect, useState} from 'react';
import type {LucideIcon} from 'lucide-react';
import {
  Activity,
  Anchor,
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpen,
  BookOpenText,
  Brain,
  Check,
  CloudRain,
  Compass,
  Feather,
  Flame,
  GraduationCap,
  Heart,
  HeartHandshake,
  LifeBuoy,
  Lightbulb,
  MessageCircleHeart,
  Moon,
  Package,
  ScrollText,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  Sun,
  Trash2,
  UserCheck,
  Users,
  Wind,
} from 'lucide-react';
import {
  ASSET_IMAGES,
  DAILY_CALM_CARDS,
  MOOD_OPTIONS,
  SEVEN_DAY_PLANS,
} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {CompanionPetState, MoodEntry, MoodId, NavTab, SevenDayPlanState} from '../types';

interface HeroOverviewProps {
  onNavigate: (tab: NavTab) => void;
  onQuickJump: (tab: NavTab, subTab?: string) => void;
  onStartNightMode: () => void;
  onOpenSos: (view?: 'sos' | 'winddown') => void;
  onMidnightWake: () => void;
  petState: CompanionPetState;
  unreadNoticesCount: number;
  latestMood: MoodEntry | undefined;
  onQuickMood?: (mood: MoodId) => void;
  breathingSessions: number;
  wellnessPlan: SevenDayPlanState | null;
  counts: {
    moods: number;
    sleep: number;
    diary: number;
    gratitude: number;
    screenings: number;
    cbt: number;
  };
  localOnlyMode: boolean;
  onOpenPrivacy: () => void;
  aliveState: {pressedToday: boolean; count: number};
  onPressAlive: () => void;
  quickCardIndex: number;
  onNextCalmCard: () => void;
}

interface IconTileItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: LucideIcon;
  tintClass: string;
  onClick: () => void;
}

function getGreeting(): {eyebrow: string; headline: string} {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {eyebrow: 'صبح بخیر', headline: 'امروزت را با یک نفس آرام شروع کن'};
  }
  if (hour >= 12 && hour < 17) {
    return {eyebrow: 'عصر آرام', headline: 'یک مکث کوتاه برای خودت وسط روز'};
  }
  if (hour >= 17 && hour < 22) {
    return {eyebrow: 'غروب بخیر', headline: 'بار امروز را آرام پایین بگذار'};
  }
  return {eyebrow: 'شب آرام', headline: 'اگر بیداری، اینجا آرام‌تر کنارت هستیم'};
}

const TONE_PINE =
  'bg-[#E2EFEA] text-[#155249] dark:bg-[#19302B] dark:text-[#7CC4B4]';
const TONE_GOLD =
  'bg-[#F5ECD9] text-[#8C6429] dark:bg-[#2C2418] dark:text-[#D9BA7C]';
const TONE_CLAY =
  'bg-[#F7E9E5] text-[#94473A] dark:bg-[#32201C] dark:text-[#E59D90]';
const TONE_SLATE =
  'bg-[#EAEFED] text-[#355054] dark:bg-[#1C2A2C] dark:text-[#9AC0C5]';
const TONE_SAND =
  'bg-[#EFEAE0] text-[#5B5242] dark:bg-[#26231C] dark:text-[#CDC2AC]';

export function HeroOverview({
  onNavigate,
  onQuickJump,
  onStartNightMode,
  onOpenSos,
  onMidnightWake,
  petState,
  unreadNoticesCount,
  latestMood,
  onQuickMood,
  breathingSessions,
  wellnessPlan,
  counts,
  localOnlyMode,
  onOpenPrivacy,
  aliveState,
  onPressAlive,
  quickCardIndex,
  onNextCalmCard,
}: HeroOverviewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [justLoggedMood, setJustLoggedMood] = useState<MoodId | null>(null);
  const [cardVisible, setCardVisible] = useState(true);

  const greeting = getGreeting();
  const calmCard = DAILY_CALM_CARDS[quickCardIndex % DAILY_CALM_CARDS.length];
  const moodMeta = latestMood
    ? MOOD_OPTIONS.find((m) => m.id === latestMood.mood)
    : undefined;

  useEffect(() => {
    setCardVisible(false);
    const id = setTimeout(() => setCardVisible(true), 60);
    return () => clearTimeout(id);
  }, [quickCardIndex]);

  const handleInstantMood = (mood: MoodId) => {
    onQuickMood?.(mood);
    setJustLoggedMood(mood);
    window.setTimeout(() => setJustLoggedMood(null), 2400);
  };

  const calmTiles: IconTileItem[] = [
    {
      id: 'sos',
      label: 'آرامش فوری',
      sublabel: 'یک ضربه · ۹۰ ثانیه',
      icon: LifeBuoy,
      tintClass: TONE_CLAY,
      onClick: () => onOpenSos('sos'),
    },
    {
      id: 'midnight',
      label: 'بیداری شبانه',
      sublabel: 'تاریک و باران',
      icon: Moon,
      tintClass: TONE_SLATE,
      onClick: onMidnightWake,
    },
    {
      id: 'winddown',
      label: 'رها کردن روز',
      sublabel: '۳ دقیقه قبل خواب',
      icon: Sun,
      tintClass: TONE_GOLD,
      onClick: () => onOpenSos('winddown'),
    },
    {
      id: 'breath',
      label: 'تمرین نفس',
      sublabel: `${toPersianDigits(breathingSessions)} جلسه`,
      icon: Wind,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('breathe', 'breath'),
    },
    {
      id: 'sound',
      label: 'صدای آرامش',
      sublabel: 'باران، بازار، سماور',
      icon: CloudRain,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('breathe', 'sound'),
    },
    {
      id: 'calmbox',
      label: 'جعبه آرامش',
      sublabel: 'پناهگاه فوری',
      icon: Package,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('breathe', 'calmbox'),
    },
    {
      id: 'grounding',
      label: 'زمین‌گیری',
      sublabel: 'تمرین ۵-۴-۳-۲-۱',
      icon: Anchor,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('breathe', 'grounding'),
    },
    {
      id: 'coping',
      label: 'کارت مقابله',
      sublabel: 'جملات شخصی',
      icon: ShieldCheck,
      tintClass: TONE_SAND,
      onClick: () => onQuickJump('breathe', 'grounding:cards'),
    },
    {
      id: 'night',
      label: 'گفتگوی نیمه‌شب',
      sublabel: 'ساعت ۳ صبح',
      icon: MessageCircleHeart,
      tintClass: TONE_SLATE,
      onClick: onStartNightMode,
    },
    {
      id: 'stories',
      label: 'داستان خواب',
      sublabel: 'قصه‌های صوتی فارسی',
      icon: BookOpen,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('library', 'stories'),
    },
  ];

  const trackingTiles: IconTileItem[] = [
    {
      id: 'mood',
      label: 'ثبت حال',
      sublabel: moodMeta ? moodMeta.label : `${toPersianDigits(counts.moods)} ثبت`,
      icon: SmilePlus,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('journal', 'dashboard'),
    },
    {
      id: 'report',
      label: 'گزارش هفتگی',
      sublabel: 'نمودار و عوامل',
      icon: BarChart3,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('journal', 'dashboard:report'),
    },
    {
      id: 'diary',
      label: 'دفتر خاطرات',
      sublabel: `${toPersianDigits(counts.diary)} یادداشت`,
      icon: BookOpenText,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('journal', 'journal:diary'),
    },
    {
      id: 'gratitude',
      label: 'شکرگزاری',
      sublabel: 'سه خوبی امروز',
      icon: Flame,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('journal', 'journal:gratitude'),
    },
    {
      id: 'sleep',
      label: 'ثبت خواب',
      sublabel: `${toPersianDigits(counts.sleep)} شب`,
      icon: Moon,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('journal', 'sleep'),
    },
    {
      id: 'cbt',
      label: 'بازنگری افکار',
      sublabel: `${toPersianDigits(counts.cbt)} برگه`,
      icon: Brain,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('journal', 'journal:cbt'),
    },
    {
      id: 'anxiety',
      label: 'تست اضطراب',
      sublabel: 'با برنامه ۷ روزه',
      icon: Activity,
      tintClass: TONE_CLAY,
      onClick: () => onQuickJump('journal', 'tests:anxiety'),
    },
    {
      id: 'depression',
      label: 'تست افسردگی',
      sublabel: 'با برنامه ۷ روزه',
      icon: HeartHandshake,
      tintClass: TONE_CLAY,
      onClick: () => onQuickJump('journal', 'tests:mood'),
    },
    {
      id: 'dump',
      label: 'تخلیه ذهن',
      sublabel: 'بنویس و رها کن',
      icon: Trash2,
      tintClass: TONE_SAND,
      onClick: () => onQuickJump('journal', 'journal:dump'),
    },
    {
      id: 'plan',
      label: 'برنامه ۷ روزه',
      sublabel: wellnessPlan
        ? `${toPersianDigits(wellnessPlan.completedDays.length)} از ۷ روز`
        : 'شروع برنامه',
      icon: Sun,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('journal', 'tests:plan'),
    },
  ];

  const guideTiles: IconTileItem[] = [
    {
      id: 'companion',
      label: 'همراه هوشمند',
      sublabel: 'گفتگو با حافظه',
      icon: MessageCircleHeart,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('companion', 'chat'),
    },
    {
      id: 'tellme',
      label: 'به من بگو',
      sublabel: 'پاسخ سریع',
      icon: Lightbulb,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('companion', 'tellme'),
    },
    {
      id: 'taarof',
      label: 'تعارف‌سنج',
      sublabel: 'مرزهای سالم',
      icon: Compass,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('culture', 'taarof'),
    },
    {
      id: 'hafez',
      label: 'فال حافظ',
      sublabel: 'تفسیر آرامشی',
      icon: BookOpen,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('culture', 'hafez'),
    },
    {
      id: 'estekhareh',
      label: 'استخاره',
      sublabel: 'سبک آوینی',
      icon: ScrollText,
      tintClass: TONE_SAND,
      onClick: () => onQuickJump('culture', 'estekhareh'),
    },
    {
      id: 'affirmations',
      label: 'جملات مثبت',
      sublabel: 'انرژی روزانه',
      icon: Sparkles,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('culture', 'affirmations'),
    },
    {
      id: 'tips',
      label: 'دانستنی‌ها',
      sublabel: 'ترفند آرامش',
      icon: Lightbulb,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('culture', 'tips'),
    },
    {
      id: 'konkoor',
      label: 'آرامش کنکور',
      sublabel: 'برنامه ۷ روزه',
      icon: GraduationCap,
      tintClass: TONE_CLAY,
      onClick: () => onQuickJump('special', 'konkoor'),
    },
    {
      id: 'senior',
      label: 'سالمندان',
      sublabel: 'خط درشت و صوتی',
      icon: Heart,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('special', 'senior'),
    },
    {
      id: 'courses',
      label: 'دوره‌های مدیتیشن',
      sublabel: '۷ تا ۲۱ روزه',
      icon: GraduationCap,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('library', 'courses'),
    },
    {
      id: 'discovery',
      label: 'آزمون خودشناسی',
      sublabel: 'دلبستگی، عزت‌نفس',
      icon: Compass,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('library', 'discovery'),
    },
    {
      id: 'experts',
      label: 'روان‌شناسان',
      sublabel: 'معرفی و یادآور نوبت',
      icon: UserCheck,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('library', 'experts'),
    },
    {
      id: 'relationships',
      label: 'روابط و خانواده',
      sublabel: 'راهنما و پرسش‌ها',
      icon: HeartHandshake,
      tintClass: TONE_CLAY,
      onClick: () => onQuickJump('library', 'relationships'),
    },
    {
      id: 'pet',
      label: 'گنجشک نَفَس',
      sublabel: `سری ${toPersianDigits(petState.streakDays)} روزه`,
      icon: Feather,
      tintClass: TONE_GOLD,
      onClick: () => onQuickJump('library', 'pet'),
    },
    {
      id: 'notices',
      label: 'پیام‌ها و یادآور',
      sublabel:
        unreadNoticesCount > 0
          ? `${toPersianDigits(unreadNoticesCount)} پیام تازه`
          : 'تنظیم یادآور صبح',
      icon: Bell,
      tintClass: TONE_SLATE,
      onClick: () => onQuickJump('library', 'notices'),
    },
    {
      id: 'family',
      label: 'حلقه خانواده',
      sublabel: 'حال عزیزان',
      icon: Users,
      tintClass: TONE_PINE,
      onClick: () => onQuickJump('special', 'family'),
    },
  ];

  const renderTileGroup = (title: string, subtitle: string, items: IconTileItem[]) => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="font-poetic text-xl sm:text-2xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
          {title}
        </h2>
        <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="group sanctuary-card min-h-[118px] rounded-[24px] p-4 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-[#155249] dark:hover:border-[#7CC4B4]"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${item.tintClass}`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
              </span>
              <span className="space-y-0.5">
                <span className="block text-[13px] sm:text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] leading-snug">
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className="block text-[11px] text-[#6E7774] dark:text-[#8E9B97] tabular-nums leading-tight">
                    {item.sublabel}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-9 sm:space-y-11 animate-soft-fade">
      {/* 1. COMPACT SERENE HANA-STYLE GREETING + INSTANT MOOD CHECK-IN */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#174E46] via-[#123E38] to-[#0D2925] text-[#FFFCF7] shadow-[0_20px_48px_-26px_rgba(21,55,49,0.5)]">
        {!heroImgFailed && (
          <img
            src={ASSET_IMAGES.sanctuaryArch}
            alt="معماری آرام ایرانی"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-28 mix-blend-luminosity"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#0E2B26]/92 via-[#113630]/82 to-[#0E2B26]/65"
        />

        <div className="relative z-10 p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-[#E5CF9F]">
              {greeting.eyebrow} · {localOnlyMode ? 'حالت محلی' : 'بدون تبلیغات و ثبت‌نام'}
            </p>
            <h1 className="font-poetic text-2xl sm:text-4xl font-bold leading-snug text-[#FFFCF7]">
              {greeting.headline}
            </h1>
            <p className="text-xs sm:text-sm text-[#DDEAE6]/85">
              {justLoggedMood
                ? 'حالت ثبت شد — ممنون که حواست به خودت هست.'
                : moodMeta
                  ? `آخرین حال ثبت‌شده: ${moodMeta.label} · برای دسترسی سریع، یکی از آیکون‌های پایین را انتخاب کن.`
                  : 'با یک ضربه حالت را ثبت کن و هر بخش را از فهرست آیکون‌ها باز کن.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0">
            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              {MOOD_OPTIONS.map((m) => {
                const isSelected = latestMood?.mood === m.id;
                const isJust = justLoggedMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleInstantMood(m.id)}
                    className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      isJust || isSelected
                        ? 'bg-[#7CC4B4] text-[#0C1917] font-semibold'
                        : 'bg-white/12 text-[#FFFCF7] hover:bg-white/22 border border-white/18'
                    }`}
                  >
                    {isJust && <Check className="h-3.5 w-3.5" />}
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('companion')}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF7] px-4 py-1.5 text-xs font-semibold text-[#155249] hover:bg-[#F1EAD9] transition-colors cursor-pointer"
              >
                <span>گفتگو با همراه</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onQuickJump('breathe', 'breath')}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/8 px-4 py-1.5 text-xs font-medium text-[#FFFCF7] hover:bg-white/16 transition-colors cursor-pointer"
              >
                <Wind className="h-3.5 w-3.5" />
                <span>تنفس سریع</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSos('sos')}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#E5CF9F]/45 bg-[#D9BA7C]/20 px-4 py-1.5 text-xs font-semibold text-[#F4E1B5] hover:bg-[#D9BA7C]/30 transition-colors cursor-pointer"
              >
                <LifeBuoy className="h-3.5 w-3.5" />
                <span>آرامش فوری</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Personalized Right-Now Suggestion */}
      {(() => {
        const hour = new Date().getHours();
        const mood = latestMood?.mood;
        const suggestion =
          mood === 'anxious'
            ? {
                kicker: 'پیشنهاد همین الان برای تو',
                title: 'ذهنت کمی شلوغه؛ ۹۰ ثانیه نفس آرام بگیر',
                desc: 'با ریتم کوتاه آرامش فوری، ضربان قلب و تنش بدن آهسته‌تر می‌شود.',
                cta: 'شروع آرامش فوری',
                icon: Wind,
                action: () => onOpenSos('sos'),
              }
            : mood === 'tired' || hour >= 22 || hour < 5
              ? {
                  kicker: 'پیشنهاد همین الان برای تو',
                  title: 'یک داستان شبانه آرام برای راحت‌تر خوابیدن',
                  desc: 'متن نرم همراه صدای باران، کمک می‌کند امشب سبک‌تر به خواب بروی.',
                  cta: 'داستان‌های خواب',
                  icon: Moon,
                  action: () => onQuickJump('library', 'stories'),
                }
              : mood === 'numb'
                ? {
                    kicker: 'پیشنهاد همین الان برای تو',
                    title: 'کمی بیشتر با حال و الگوی درونت آشنا شو',
                    desc: 'یک آزمون کوتاه خودشناسی (دلبستگی، عزت‌نفس یا خستگی کار) بردار.',
                    cta: 'رفتن به خودشناسی',
                    icon: Compass,
                    action: () => onQuickJump('library', 'discovery'),
                  }
                : mood === 'calm'
                  ? {
                      kicker: 'پیشنهاد همین الان برای تو',
                      title: 'حالت خوبه؛ زمان خوبی برای ساختن یک عادت ماندگاره',
                      desc: 'یکی از مسیرهای ۷، ۱۴ یا ۲۱ روزه اعتمادبه‌نفس، خواب یا روابط را ببین.',
                      cta: 'مشاهده دوره‌ها',
                      icon: GraduationCap,
                      action: () => onQuickJump('library', 'courses'),
                    }
                  : hour >= 5 && hour < 12
                    ? {
                        kicker: 'پیشنهاد همین الان برای تو',
                        title: 'روزت را با یک نفس آرام و شروع سبک آغاز کن',
                        desc: 'دو دقیقه تنفس منظم، تمرکز و حال خوب صبحگاه را بیشتر می‌کند.',
                        cta: 'تمرین تنفس',
                        icon: Sparkles,
                        action: () => onQuickJump('breathe', 'breath'),
                      }
                    : {
                        kicker: 'پیشنهاد همین الان برای تو',
                        title: 'یک گفتگوی کوتاه یا نگاهی به راهنمای روابط',
                        desc: 'اگر موضوعی فکرت را درگیر کرده، همین الان با همراه صمیمی درد دل کن.',
                        cta: 'گفتگو با همراه',
                        icon: MessageCircleHeart,
                        action: () => onNavigate('companion'),
                      };
        const Icon = suggestion.icon;
        return (
          <section className="sanctuary-panel-soft rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#E2EFEA] dark:bg-[#19302B] text-[#155249] dark:text-[#7CC4B4] flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                  {suggestion.kicker}
                </p>
                <p className="font-poetic text-base sm:text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                  {suggestion.title}
                </p>
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{suggestion.desc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={suggestion.action}
              className="shrink-0 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-5 py-2 text-xs font-semibold text-[#FFFCF7] dark:text-[#0C1412] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span>{suggestion.cta}</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </section>
        );
      })()}

      {/* Active 7-Day Plan Resume Banner */}
      {wellnessPlan && (() => {
        const def = SEVEN_DAY_PLANS[wellnessPlan.kind];
        const done = wellnessPlan.completedDays.length;
        const pct = Math.round((done / 7) * 100);
        return (
          <button
            type="button"
            onClick={() => onQuickJump('journal', 'tests:plan')}
            className="w-full sanctuary-panel-soft rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-right cursor-pointer hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors"
          >
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                ادامه برنامه فعال · {def.title}
              </p>
              <div className="h-2 w-full max-w-md rounded-full bg-[#DFD6C7] dark:bg-[#23332F] overflow-hidden">
                <div
                  style={{width: `${pct}%`}}
                  className="h-full bg-[#155249] dark:bg-[#7CC4B4] transition-all duration-300"
                />
              </div>
            </div>
            <div className="inline-flex items-center gap-3 shrink-0">
              <span className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                {toPersianDigits(done)} از ۷ روز ({toPersianDigits(pct)}٪)
              </span>
              <ArrowLeft className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
            </div>
          </button>
        );
      })()}

      {/* 2. ICON-BASED MODULE GRIDS (Hana Layout) */}
      {renderTileGroup('آرامش و تمرین‌های فوری', 'برای کاهش سریع اضطراب و استراحت ذهن', calmTiles)}
      {renderTileGroup('حال، خواب و خودنگاری', 'ثبت روزانه، نمودار هفتگی، تست و مدیریت یادداشت‌ها', trackingTiles)}
      {renderTileGroup('همراه، آیین و خانواده', 'هوش مصنوعی، فرهنگ ایرانی و حمایت از نسل‌ها', guideTiles)}

      {/* 3. QUIET BOTTOM RITUAL & MANAGEMENT STRIP */}
      <section className="sanctuary-panel-soft rounded-[24px] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
            کارت آرامش امروز · {calmCard.tag}
          </p>
          <p
            className={`text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] leading-relaxed transition-opacity duration-200 ${
              cardVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {calmCard.title}
          </p>
          <button
            type="button"
            onClick={onNextCalmCard}
            className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
          >
            یادآوری بعدی ←
          </button>
        </div>

        <div className="md:border-x md:border-[#D9CFBE] dark:md:border-[#2A3D38] md:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">آیین کوچک حضور</p>
            <p className="text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] tabular-nums">
              {toPersianDigits(aliveState.count)} همراه امروز
            </p>
          </div>
          <button
            type="button"
            onClick={onPressAlive}
            className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              aliveState.pressedToday
                ? 'bg-[#E2EFEA] dark:bg-[#19302B] text-[#155249] dark:text-[#7CC4B4]'
                : 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
            }`}
          >
            {aliveState.pressedToday ? <Check className="h-3.5 w-3.5" /> : <Heart className="h-3.5 w-3.5" />}
            <span>{aliveState.pressedToday ? 'امروز حاضرم' : 'امروز زنده‌ام'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">مدیریت داده‌ها و پشتیبان</p>
            <p className="text-xs font-medium text-[#18211F] dark:text-[#F0ECE4]">
              ذخیره، بازیابی یا پاک‌سازی
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="sanctuary-card min-h-[40px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:border-[#155249] dark:hover:border-[#7CC4B4] cursor-pointer shrink-0"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>مدیریت</span>
          </button>
        </div>
      </section>
    </div>
  );
}
