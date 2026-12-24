import {useMemo, useState} from 'react';
import {
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  CloudRain,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  HeartHandshake,
  Lock,
  Moon,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import {
  APP_NOTICES,
  GUIDED_COURSES,
  PET_ACCESSORIES,
  PET_STAGES,
  SLEEP_STORIES,
  SOUND_TRACKS,
} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {
  BookingRequest,
  CompanionPetState,
  ReminderSettings,
  SelfDiscoveryResult,
  SoundTrack,
} from '../types';
import {
  ExpertsPanel,
  RelationshipsAndQaPanel,
  SelfDiscoveryPanel,
} from './SelfDiscoveryAndExpertsPanels';
import {SpeakButton} from './VoiceControls';

export type LibrarySubTab =
  | 'stories'
  | 'courses'
  | 'discovery'
  | 'experts'
  | 'relationships'
  | 'pet'
  | 'notices';

interface SanctuaryLibraryViewProps {
  initialSubTab?: LibrarySubTab;
  petState: CompanionPetState;
  onUpdatePet: (next: CompanionPetState) => void;
  onAwardXp: (points: number) => void;
  courseProgress: Record<string, number[]>;
  onToggleCourseDay: (courseId: string, day: number) => void;
  reminders: ReminderSettings;
  onUpdateReminders: (next: ReminderSettings) => void;
  readNotices: string[];
  onMarkNoticeRead: (id: string) => void;
  onMarkAllNoticesRead: () => void;
  onPlayStorySound: (trackId: SoundTrack['id']) => void;
  selfDiscoveryResults: SelfDiscoveryResult[];
  onSaveSelfDiscovery: (result: SelfDiscoveryResult) => void;
  onDeleteSelfDiscovery: (id: string) => void;
  bookings: BookingRequest[];
  onAddBooking: (booking: BookingRequest) => void;
  onDeleteBooking: (id: string) => void;
}

function getPersianSeasonalEvent(): {title: string; subtitle: string; goal: number} {
  const month = new Date().getMonth(); // 0-11
  if (month === 11 || month === 0 || month === 1) {
    return {
      title: 'رویداد فصلی: شب‌های گرم زمستان',
      subtitle: '۷ تمرین کوچک تنفس، خواب یا ثبت حال برای روشن نگه داشتن چراغ آرامش',
      goal: 7,
    };
  }
  if (month >= 2 && month <= 4) {
    return {
      title: 'رویداد فصلی: شکوفه‌های بهار و شروعی تازه',
      subtitle: '۷ لحظه حضور در طبیعت یا نوشتن سه خوبی برای تازه‌کردن ذهن',
      goal: 7,
    };
  }
  if (month >= 5 && month <= 7) {
    return {
      title: 'رویداد فصلی: سکوت خنک غروب تابستان',
      subtitle: '۷ وقفه کوتاه روزانه دور از گرمای شتاب و خبرهای تند',
      goal: 7,
    };
  }
  return {
    title: 'رویداد فصلی: پاییز و آیین چای عصر',
    subtitle: '۷ یادداشت آرام، داستان شبانه یا تنفس ملایم برای همراهی با تغییر فصل',
    goal: 7,
  };
}

function NafasSparrowArt({accessory, stage}: {accessory: string; stage: number}) {
  const scale = stage === 1 ? 0.9 : stage === 2 ? 0.96 : 1.03;
  return (
    <svg
      viewBox="0 0 240 190"
      className="w-full max-w-[260px] h-auto select-none"
      role="img"
      aria-label="تصویر همراه مجازی گنجشک نَفَس"
    >
      {/* Warm architectural courtyard halo */}
      <circle cx="120" cy="96" r="70" fill="currentColor" className="text-[#E6EFEA] dark:text-[#1B302B]" />
      <circle
        cx="120"
        cy="96"
        r="56"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="4 5"
        className="text-[#9C7232]/40 dark:text-[#D9BA7C]/35"
      />

      {/* Lantern accessory hanging from upper right */}
      {accessory === 'lantern' && (
        <g>
          <line x1="176" y1="30" x2="176" y2="66" stroke="#9C7232" strokeWidth="1.5" />
          <ellipse cx="176" cy="78" rx="14" ry="16" fill="#F2D18A" fillOpacity="0.28" />
          <rect x="168" y="66" width="16" height="20" rx="5" fill="#D9A85B" stroke="#7E5720" strokeWidth="1.5" />
          <rect x="171" y="70" width="10" height="12" rx="3" fill="#FFF3CF" />
          <path d="M167 66 L176 59 L185 66 Z" fill="#7E5720" />
        </g>
      )}

      {/* Pomegranate branch */}
      <path
        d="M28 136 Q105 120 208 132"
        fill="none"
        stroke="#6B4F37"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M66 130 Q52 114 44 112"
        fill="none"
        stroke="#6B4F37"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <ellipse cx="52" cy="112" rx="11" ry="5.5" transform="rotate(-24 52 112)" fill="#4D7E69" />
      <ellipse cx="176" cy="128" rx="12" ry="5.5" transform="rotate(14 176 128)" fill="#4D7E69" />

      {/* Pomegranate accessory on branch */}
      {accessory === 'pomegranate' && (
        <g>
          <circle cx="176" cy="144" r="11" fill="#A9473A" />
          <path d="M172 133 L174 129 L176 132 L178 129 L180 133" fill="none" stroke="#852E24" strokeWidth="2" strokeLinecap="round" />
          <circle cx="173" cy="141" r="2.2" fill="#E39789" fillOpacity="0.55" />
        </g>
      )}

      {/* Sparrow body */}
      <g transform={`translate(120 100) scale(${scale}) translate(-120 -100)`}>
        {/* Legs */}
        <path d="M110 116 L108 127 M124 116 L126 127" stroke="#7A5B40" strokeWidth="3" strokeLinecap="round" />
        {/* Tail */}
        <path d="M88 96 L58 84 L66 104 L88 107 Z" fill="#1E524A" />
        {/* Main rounded body */}
        <ellipse cx="116" cy="96" rx="34" ry="26" fill="#235F55" />
        {/* Warm cream belly */}
        <path
          d="M98 100 Q116 124 143 102 Q132 119 108 117 Q96 113 98 100 Z"
          fill="#F4EADF"
        />
        {/* Wing */}
        <path
          d="M92 92 Q112 78 129 94 Q112 110 92 99 Z"
          fill="#18423B"
        />
        <path
          d="M97 95 Q111 88 122 96"
          fill="none"
          stroke="#7CC4B4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Head */}
        <circle cx="141" cy="76" r="19" fill="#235F55" />
        {/* Soft cheek */}
        <circle cx="145" cy="81" r="5" fill="#DF9C86" fillOpacity="0.45" />
        {/* Eye */}
        <circle cx="147" cy="72" r="3" fill="#101C19" />
        <circle cx="148.2" cy="71" r="1" fill="#FFFCF7" />
        {/* Beak */}
        <path d="M158 73 L171 77 L158 82 Z" fill="#D9A85B" />

        {/* Olive leaf crown accessory */}
        {accessory === 'leaf' && (
          <g transform="translate(133 56)">
            <ellipse cx="0" cy="0" rx="10" ry="4.5" transform="rotate(-28)" fill="#7CC4B4" />
            <ellipse cx="11" cy="-2" rx="9" ry="4" transform="rotate(22 11 -2)" fill="#5AA08F" />
          </g>
        )}

        {/* Cozy scarf accessory */}
        {accessory === 'scarf' && (
          <g>
            <path
              d="M124 89 Q140 97 154 88"
              fill="none"
              stroke="#C9735B"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path d="M128 91 L120 110 L130 112 L134 93 Z" fill="#B25A43" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function SanctuaryLibraryView({
  initialSubTab = 'stories',
  petState,
  onUpdatePet,
  onAwardXp,
  courseProgress,
  onToggleCourseDay,
  reminders,
  onUpdateReminders,
  readNotices,
  onMarkNoticeRead,
  onMarkAllNoticesRead,
  onPlayStorySound,
  selfDiscoveryResults,
  onSaveSelfDiscovery,
  onDeleteSelfDiscovery,
  bookings,
  onAddBooking,
  onDeleteBooking,
}: SanctuaryLibraryViewProps) {
  const [subTab, setSubTab] = useState<LibrarySubTab>(initialSubTab);
  const [activeStoryId, setActiveStoryId] = useState(SLEEP_STORIES[0].id);
  const [activeCourseId, setActiveCourseId] = useState(GUIDED_COURSES[0].id);
  const [statusMessage, setStatusMessage] = useState('');

  const activeStory = useMemo(
    () => SLEEP_STORIES.find((s) => s.id === activeStoryId) || SLEEP_STORIES[0],
    [activeStoryId],
  );
  const activeCourse = useMemo(
    () => GUIDED_COURSES.find((c) => c.id === activeCourseId) || GUIDED_COURSES[0],
    [activeCourseId],
  );

  const stageInfo = useMemo(() => {
    let current = PET_STAGES[0];
    for (const s of PET_STAGES) {
      if (petState.points >= s.minPoints) current = s;
    }
    return current;
  }, [petState.points]);

  const nextStage = useMemo(
    () => PET_STAGES.find((s) => s.minPoints > petState.points) || null,
    [petState.points],
  );

  const seasonal = getPersianSeasonalEvent();
  const unreadCount = APP_NOTICES.filter((n) => !readNotices.includes(n.id)).length;

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 2800);
  };

  const handleAccessoryAction = (id: string, cost: number) => {
    const unlocked = petState.unlockedAccessories.includes(id);
    if (unlocked) {
      onUpdatePet({...petState, equippedAccessory: id});
      notify('تزئین گنجشک نَفَس عوض شد.');
      return;
    }
    if (petState.points < cost) {
      notify(`برای باز کردن این مورد به ${toPersianDigits(cost)} امتیاز نیاز است.`);
      return;
    }
    onUpdatePet({
      ...petState,
      points: petState.points - cost,
      unlockedAccessories: [...petState.unlockedAccessories, id],
      equippedAccessory: id,
    });
    notify('باز شد و برای گنجشک نَفَس قرار گرفت.');
  };

  const handleRepairStreak = () => {
    if (!petState.missedDate) return;
    onUpdatePet({
      ...petState,
      streakDays: Math.max(1, petState.streakDays + 1),
      missedDate: '',
      repairsUsedThisMonth: petState.repairsUsedThisMonth + 1,
    });
    notify('سری پیوسته‌ات با مهربانی ترمیم شد.');
  };

  const handleRequestBrowserNotify = async () => {
    try {
      if (typeof Notification === 'undefined') {
        notify('مرورگر فعلی از اعلان سیستمی پشتیبانی نمی‌کند؛ یادآور درون برنامه فعال می‌ماند.');
        return;
      }
      const perm = await Notification.requestPermission();
      onUpdateReminders({...reminders, browserPermission: perm});
      if (perm === 'granted') {
        notify('اعلان ملایم مرورگر فعال شد.');
      } else {
        notify('اعلان مرورگر بسته است؛ یادآور آرام داخل خود نَفَس نمایش داده می‌شود.');
      }
    } catch {
      notify('یادآور آرام داخل خود نَفَس فعال است.');
    }
  };

  const tabs: Array<{id: LibrarySubTab; label: string; icon: typeof Moon}> = [
    {id: 'stories', label: 'داستان‌های خواب', icon: Moon},
    {id: 'courses', label: 'دوره‌ها (۷ تا ۲۱ روز)', icon: GraduationCap},
    {id: 'discovery', label: 'خودشناسی', icon: Compass},
    {id: 'experts', label: 'روان‌شناسان', icon: UserCheck},
    {id: 'relationships', label: 'روابط و خانواده', icon: HeartHandshake},
    {id: 'pet', label: 'گنجشک نَفَس', icon: Heart},
    {
      id: 'notices',
      label: unreadCount > 0 ? `پیام‌ها (${toPersianDigits(unreadCount)})` : 'پیام‌ها و یادآور',
      icon: Bell,
    },
  ];

  return (
    <div className="space-y-7 animate-soft-fade">
      {/* Header */}
      <section className="space-y-2">
        <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
          کتابخانه، خودشناسی و همراهی روزانه
        </p>
        <h1 className="font-poetic text-2xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
          مسیرهای آرامش، خودشناسی و گفتگو با متخصص
        </h1>
        <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] max-w-2xl">
          همه تمرین‌ها، آزمون‌ها و راهنماها ساده، آرام و مناسب زندگی روزمره هستند و فقط روی دستگاه خودت ذخیره می‌شوند.
        </p>
      </section>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[42px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] font-semibold'
                  : 'sanctuary-card text-[#47524F] dark:text-[#BCC8C4] hover:border-[#155249] dark:hover:border-[#7CC4B4]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div className="sanctuary-panel-soft rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium text-[#155249] dark:text-[#7CC4B4]">
          {statusMessage}
        </div>
      )}

      {/* 1. SLEEP STORIES */}
      {subTab === 'stories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            {SLEEP_STORIES.map((story) => {
              const active = story.id === activeStory.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStoryId(story.id)}
                  className={`w-full rounded-[22px] p-4 text-right transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                      : 'sanctuary-card hover:border-[#155249] dark:hover:border-[#7CC4B4]'
                  }`}
                >
                  <p className="text-sm font-semibold">{story.title}</p>
                  <p
                    className={`text-xs leading-relaxed ${
                      active ? 'text-[#DCEAE6] dark:text-[#15312C]' : 'text-[#5C6663] dark:text-[#9BA8A4]'
                    }`}
                  >
                    {story.subtitle}
                  </p>
                  <p
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#E7D3A3] dark:text-[#1D3E38]' : 'text-[#9C7232] dark:text-[#D9BA7C]'
                    }`}
                  >
                    {story.durationLabel}
                  </p>
                </button>
              );
            })}
          </div>

          <article className="lg:col-span-8 sanctuary-card rounded-[28px] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-[#E5DDD0] dark:border-[#23332F] pb-5">
              <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                داستان خواب فارسی · {activeStory.durationLabel}
              </p>
              <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                {activeStory.title}
              </h2>
              <p className="text-sm text-[#56605D] dark:text-[#9BA8A4]">{activeStory.subtitle}</p>
            </div>

            <div className="space-y-4 text-[15px] sm:text-base leading-[2.05] text-[#283230] dark:text-[#E5E2DC]">
              {activeStory.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5DDD0] dark:border-[#23332F] flex flex-wrap items-center gap-3">
              <SpeakButton
                text={`${activeStory.title}. ${activeStory.paragraphs.join(' ')}`}
                label="شنیدن داستان با صدا"
                className="min-h-[42px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] !text-[#FFFCF7] dark:!text-[#0C1412] hover:!bg-[#0F3E37] dark:hover:!bg-[#93D0C2] px-5"
              />
              <button
                type="button"
                onClick={() => {
                  onPlayStorySound(activeStory.recommendedSound);
                  onAwardXp(8);
                  const trackLabel =
                    SOUND_TRACKS.find((t) => t.id === activeStory.recommendedSound)?.title || 'صدای آرامش';
                  notify(`«${trackLabel}» با تایمر ۳۰ دقیقه روشن شد.`);
                }}
                className="sanctuary-panel-soft min-h-[42px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#155249] dark:text-[#7CC4B4] hover:border-[#155249] dark:hover:border-[#7CC4B4] cursor-pointer"
              >
                <CloudRain className="h-4 w-4" />
                <span>همراه با صدای آرامش (۳۰ دقیقه)</span>
              </button>
            </div>
          </article>
        </div>
      )}

      {/* 2. GUIDED MEDITATION COURSES */}
      {subTab === 'courses' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {GUIDED_COURSES.map((course) => {
              const done = (courseProgress[course.id] || []).length;
              const total = course.days.length;
              const pct = Math.round((done / total) * 100);
              const active = course.id === activeCourse.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setActiveCourseId(course.id)}
                  className={`rounded-[24px] p-5 text-right space-y-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                      : 'sanctuary-card hover:border-[#155249] dark:hover:border-[#7CC4B4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <BookOpen className="h-5 w-5 shrink-0 opacity-85" />
                    <span className="text-[11px] font-medium tabular-nums">
                      {toPersianDigits(done)} از {toPersianDigits(total)} روز
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-poetic text-lg font-bold">{course.title}</h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        active ? 'text-[#DCEAE6] dark:text-[#15312C]' : 'text-[#5C6663] dark:text-[#9BA8A4]'
                      }`}
                    >
                      {course.subtitle}
                    </p>
                  </div>
                  <div
                    className={`h-1.5 w-full rounded-full overflow-hidden ${
                      active ? 'bg-white/25 dark:bg-black/20' : 'bg-[#E5DDD0] dark:bg-[#23332F]'
                    }`}
                  >
                    <div
                      style={{width: `${pct}%`}}
                      className={`h-full transition-all duration-300 ${
                        active ? 'bg-[#E5CF9F] dark:bg-[#0C1412]' : 'bg-[#155249] dark:bg-[#7CC4B4]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <section className="sanctuary-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DDD0] dark:border-[#23332F] pb-4">
              <h2 className="font-poetic text-xl sm:text-2xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                {activeCourse.title}
              </h2>
              <span className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">{activeCourse.durationLabel}</span>
            </div>

            <div className="divide-y divide-[#EDE6D8] dark:divide-[#21302C]">
              {activeCourse.days.map((d) => {
                const completedDays = courseProgress[activeCourse.id] || [];
                const done = completedDays.includes(d.day);
                return (
                  <div key={d.day} className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleCourseDay(activeCourse.id, d.day)}
                        aria-label={done ? 'لغو تکمیل روز' : 'علامت زدن تکمیل روز'}
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                          done
                            ? 'border-[#155249] bg-[#155249] dark:border-[#7CC4B4] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                            : 'border-[#C9BFA9] dark:border-[#344A44] hover:border-[#155249]'
                        }`}
                      >
                        {done && <Check className="h-4 w-4" />}
                      </button>
                      <div className="space-y-1 min-w-0">
                        <p
                          className={`text-sm font-semibold ${
                            done
                              ? 'text-[#155249] dark:text-[#7CC4B4]'
                              : 'text-[#18211F] dark:text-[#F0ECE4]'
                          }`}
                        >
                          روز {toPersianDigits(d.day)} · {d.title}
                        </p>
                        <p className="text-xs sm:text-[13px] text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                          {d.practice}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#6E7774] dark:text-[#8E9B97] tabular-nums whitespace-nowrap shrink-0">
                      {toPersianDigits(d.durationMin)} دقیقه
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* 3. COMPANION PET — گنجشک نَفَس */}
      {subTab === 'pet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 sanctuary-card rounded-[28px] p-6 sm:p-7 flex flex-col items-center text-center gap-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                مرحله {toPersianDigits(stageInfo.stage)} · {stageInfo.title}
              </p>
              <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                {petState.name}
              </h2>
            </div>

            <NafasSparrowArt accessory={petState.equippedAccessory} stage={stageInfo.stage} />

            <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed max-w-xs">
              {stageInfo.subtitle}
            </p>

            {/* Stats grid */}
            <div className="w-full grid grid-cols-2 gap-3 pt-2">
              <div className="sanctuary-panel-soft rounded-2xl p-3.5 space-y-1">
                <p className="text-[11px] text-[#6E7774] dark:text-[#8E9B97] inline-flex items-center gap-1 justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-[#9C7232] dark:text-[#D9BA7C]" />
                  <span>امتیاز آرامش</span>
                </p>
                <p className="font-poetic text-2xl font-bold tabular-nums text-[#155249] dark:text-[#7CC4B4]">
                  {toPersianDigits(petState.points)}
                </p>
              </div>
              <div className="sanctuary-panel-soft rounded-2xl p-3.5 space-y-1">
                <p className="text-[11px] text-[#6E7774] dark:text-[#8E9B97] inline-flex items-center gap-1 justify-center">
                  <Flame className="h-3.5 w-3.5 text-[#94473A] dark:text-[#E59D90]" />
                  <span>سری پیوسته</span>
                </p>
                <p className="font-poetic text-2xl font-bold tabular-nums text-[#155249] dark:text-[#7CC4B4]">
                  {toPersianDigits(petState.streakDays)} روز
                </p>
              </div>
            </div>

            {nextStage && (
              <div className="w-full space-y-1.5 text-right">
                <div className="flex items-center justify-between text-[11px] text-[#6E7774] dark:text-[#8E9B97]">
                  <span>تا «{nextStage.title}»</span>
                  <span className="tabular-nums">
                    {toPersianDigits(petState.points)} / {toPersianDigits(nextStage.minPoints)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E5DDD0] dark:bg-[#23332F] overflow-hidden">
                  <div
                    style={{width: `${Math.min(100, Math.round((petState.points / nextStage.minPoints) * 100))}%`}}
                    className="h-full bg-[#155249] dark:bg-[#7CC4B4] transition-all duration-300"
                  />
                </div>
              </div>
            )}

            {/* Streak repair button when missedDate exists */}
            {petState.missedDate && (
              <button
                type="button"
                onClick={handleRepairStreak}
                className="w-full min-h-[42px] rounded-full bg-[#9C7232] dark:bg-[#D9BA7C] text-[#FFFCF7] dark:text-[#1A160E] text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              >
                تعمیر سری دیروز (بدون سرزنش)
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onAwardXp(5);
                notify('یک نفس آرام با گنجشک نَفَس (+۵ امتیاز).');
              }}
              className="w-full min-h-[42px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] text-xs sm:text-sm font-semibold cursor-pointer hover:bg-[#0F3E37] dark:hover:bg-[#93D0C2] transition-colors"
            >
              نوازش و یک نفس کوتاه (+۵ امتیاز)
            </button>
          </section>

          <div className="lg:col-span-7 space-y-6">
            {/* Seasonal Persian event */}
            <section className="sanctuary-panel-soft rounded-[28px] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#9C7232] dark:text-[#D9BA7C] inline-flex items-center gap-1.5">
                    <Sun className="h-3.5 w-3.5" />
                    <span>رویداد فصلی آرام</span>
                  </p>
                  <h3 className="font-poetic text-xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                    {seasonal.title}
                  </h3>
                </div>
                <span className="text-sm font-bold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                  {toPersianDigits(Math.min(seasonal.goal, petState.seasonalActions))} از {toPersianDigits(seasonal.goal)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                {seasonal.subtitle}
              </p>
              <div className="h-2.5 w-full rounded-full bg-[#DED5C5] dark:bg-[#23332F] overflow-hidden">
                <div
                  style={{width: `${Math.min(100, Math.round((petState.seasonalActions / seasonal.goal) * 100))}%`}}
                  className="h-full bg-[#9C7232] dark:bg-[#D9BA7C] transition-all duration-300"
                />
              </div>
            </section>

            {/* Cozy accessories shop */}
            <section className="sanctuary-card rounded-[28px] p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-poetic text-xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                  لوازم کوچک و دلگرم‌کننده
                </h3>
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                  با هر ثبت حال، تنفس، خواب یا یادداشت روزانه امتیاز آرامش می‌گیری و می‌توانی تزئین‌های تازه باز کنی.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PET_ACCESSORIES.map((acc) => {
                  const unlocked = petState.unlockedAccessories.includes(acc.id);
                  const equipped = petState.equippedAccessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleAccessoryAction(acc.id, acc.cost)}
                      className={`rounded-2xl border p-4 text-right flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        equipped
                          ? 'border-[#155249] dark:border-[#7CC4B4] bg-[#E2EFEA] dark:bg-[#19302B]'
                          : 'border-[#E5DDD0] dark:border-[#23332F] hover:border-[#155249] dark:hover:border-[#7CC4B4]'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                          {acc.label}
                        </p>
                        <p className="text-[11px] text-[#5C6663] dark:text-[#9BA8A4]">{acc.desc}</p>
                      </div>
                      <span className="text-xs font-semibold shrink-0 tabular-nums text-[#155249] dark:text-[#7CC4B4] inline-flex items-center gap-1">
                        {equipped ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>انتخاب‌شده</span>
                          </>
                        ) : unlocked ? (
                          <span>استفاده</span>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 text-[#9C7232] dark:text-[#D9BA7C]" />
                            <span className="text-[#9C7232] dark:text-[#D9BA7C]">
                              {toPersianDigits(acc.cost)}
                            </span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 4. NOTICES & REMINDERS */}
      {subTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 sanctuary-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DDD0] dark:border-[#23332F] pb-4">
              <div>
                <h2 className="font-poetic text-xl sm:text-2xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                  پیام‌های نَفَس
                </h2>
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                  اطلاعیه‌ها، نکته‌های تازه و یادداشت‌های آرامش‌بخش تیم
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllNoticesRead}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full border border-[#D9CFBE] dark:border-[#2A3D38] px-3.5 text-xs font-medium text-[#155249] dark:text-[#7CC4B4] cursor-pointer hover:bg-[#E2EFEA] dark:hover:bg-[#19302B]"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>همه خوانده شد</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {APP_NOTICES.map((notice) => {
                const isRead = readNotices.includes(notice.id);
                return (
                  <article
                    key={notice.id}
                    className={`rounded-2xl border p-4 space-y-2 transition-colors ${
                      isRead
                        ? 'border-[#ECE5D9] dark:border-[#202F2B] opacity-80'
                        : 'border-[#155249]/40 dark:border-[#7CC4B4]/40 bg-[#F2F7F5] dark:bg-[#152622]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-[#9C7232] dark:text-[#D9BA7C]">
                        {notice.category} · {notice.dateLabel}
                      </span>
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => onMarkNoticeRead(notice.id)}
                          className="font-semibold text-[#155249] dark:text-[#7CC4B4] hover:underline cursor-pointer"
                        >
                          خواندم
                        </button>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#18211F] dark:text-[#F0ECE4]">
                      {notice.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#4E5956] dark:text-[#A9B7B3] leading-relaxed">
                      {notice.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-5 sanctuary-panel-soft rounded-[28px] p-5 sm:p-7 space-y-5 h-fit">
            <div className="space-y-1">
              <h2 className="font-poetic text-xl font-bold text-[#18211F] dark:text-[#F0ECE4]">
                یادآور صبحگاهی و تنفس ملایم
              </h2>
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                یادآورها نرم و بدون مزاحمت هستند و فقط داخل دستگاه خودت ذخیره می‌شوند.
              </p>
            </div>

            <div className="space-y-4">
              {/* Morning reminder */}
              <div className="sanctuary-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                      یادآور صبحگاهی
                    </p>
                    <p className="text-[11px] text-[#5C6663] dark:text-[#9BA8A4]">
                      یک سلام آرام و ثبت حال اول صبح
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReminders({...reminders, morningEnabled: !reminders.morningEnabled})
                    }
                    className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold cursor-pointer ${
                      reminders.morningEnabled
                        ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                        : 'bg-[#E9E2D5] dark:bg-[#23332F] text-[#4D5754] dark:text-[#A4B2AE]'
                    }`}
                  >
                    {reminders.morningEnabled ? 'روشن' : 'خاموش'}
                  </button>
                </div>
                {reminders.morningEnabled && (
                  <label className="flex items-center justify-between gap-3 text-xs text-[#56605D] dark:text-[#9BA8A4]">
                    <span>ساعت یادآور</span>
                    <input
                      type="time"
                      value={reminders.morningTime}
                      onChange={(e) =>
                        onUpdateReminders({...reminders, morningTime: e.target.value})
                      }
                      className="rounded-xl border border-[#D9CFBE] dark:border-[#2A3D38] bg-transparent px-3 py-1.5 text-sm text-[#18211F] dark:text-[#F0ECE4] tabular-nums"
                    />
                  </label>
                )}
              </div>

              {/* Gentle breathing reminder */}
              <div className="sanctuary-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                      یادآور تنفس میانه روز
                    </p>
                    <p className="text-[11px] text-[#5C6663] dark:text-[#9BA8A4]">
                      یک مکث ۱۰ ثانیه‌ای بین کارها
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReminders({...reminders, breathEnabled: !reminders.breathEnabled})
                    }
                    className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold cursor-pointer ${
                      reminders.breathEnabled
                        ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                        : 'bg-[#E9E2D5] dark:bg-[#23332F] text-[#4D5754] dark:text-[#A4B2AE]'
                    }`}
                  >
                    {reminders.breathEnabled ? 'روشن' : 'خاموش'}
                  </button>
                </div>
                {reminders.breathEnabled && (
                  <label className="flex items-center justify-between gap-3 text-xs text-[#56605D] dark:text-[#9BA8A4]">
                    <span>فاصله زمانی</span>
                    <select
                      value={reminders.breathIntervalHours}
                      onChange={(e) =>
                        onUpdateReminders({
                          ...reminders,
                          breathIntervalHours: Number(e.target.value),
                        })
                      }
                      className="rounded-xl border border-[#D9CFBE] dark:border-[#2A3D38] bg-[#FFFCF7] dark:bg-[#131E1C] px-3 py-1.5 text-xs text-[#18211F] dark:text-[#F0ECE4]"
                    >
                      <option value={2}>هر ۲ ساعت</option>
                      <option value={3}>هر ۳ ساعت</option>
                      <option value={4}>هر ۴ ساعت</option>
                      <option value={6}>هر ۶ ساعت</option>
                    </select>
                  </label>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleRequestBrowserNotify()}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full border border-[#155249] dark:border-[#7CC4B4] text-[#155249] dark:text-[#7CC4B4] text-xs font-semibold hover:bg-[#E2EFEA] dark:hover:bg-[#19302B] transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span>
                  {reminders.browserPermission === 'granted'
                    ? 'اعلان مرورگر فعال است'
                    : 'اجازه اعلان ملایم مرورگر'}
                </span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* 5. SELF-DISCOVERY QUIZZES */}
      {subTab === 'discovery' && (
        <SelfDiscoveryPanel
          results={selfDiscoveryResults}
          onSaveResult={(record) => {
            onSaveSelfDiscovery(record);
            notify('نتیجه خودشناسی روی دستگاه خودت ذخیره شد.');
          }}
          onDeleteResult={onDeleteSelfDiscovery}
        />
      )}

      {/* 6. PSYCHOLOGISTS & DEMO BOOKINGS */}
      {subTab === 'experts' && (
        <ExpertsPanel
          bookings={bookings}
          onAddBooking={(booking) => {
            onAddBooking(booking);
            notify('یادآور درخواست نوبت (نمونه نمایشی) روی دستگاه ذخیره شد.');
          }}
          onDeleteBooking={onDeleteBooking}
        />
      )}

      {/* 7. RELATIONSHIPS, FAMILY & ANONYMOUS Q&A */}
      {subTab === 'relationships' && <RelationshipsAndQaPanel />}
    </div>
  );
}
