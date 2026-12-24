import {useEffect, useRef, useState} from 'react';
import {BreatheAndSoundView} from './components/BreatheAndSoundView';
import {CompanionView} from './components/CompanionView';
import {CultureAndRitualView} from './components/CultureAndRitualView';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroOverview} from './components/HeroOverview';
import {JournalAndMoodView} from './components/JournalAndMoodView';
import {MiniSoundBar} from './components/MiniSoundBar';
import {PrivacyCenterModal} from './components/PrivacyCenterModal';
import {ProfileAndAdminView} from './components/ProfileAndAdminView';
import {SanctuaryLibraryView, type LibrarySubTab} from './components/SanctuaryLibraryView';
import {SosCalmModal} from './components/SosCalmModal';
import {SpecialModesView} from './components/SpecialModesView';
import {APP_NOTICES} from './data/persianContent';
import {ambientAudio} from './lib/audioEngine';
import {
  DEFAULT_BREATHING,
  DEFAULT_KONKOOR,
  DEFAULT_PET_STATE,
  DEFAULT_PRIVACY,
  DEFAULT_REMINDERS,
  STORAGE_KEYS,
  getAliveStatus,
  getTodayIsoDate,
  loadAffirmFavs,
  loadBookings,
  loadBreathingStats,
  loadCbtEntries,
  loadChatHistory,
  loadCourseProgress,
  loadCustomCopingCards,
  loadDiaryEntries,
  loadEstekharehHistory,
  loadFamilyMoods,
  loadGoodThings,
  loadKonkoor,
  loadMoods,
  loadPetState,
  loadPrivacy,
  loadReadNotices,
  loadReminders,
  loadSavedTips,
  loadScreenings,
  loadSelfDiscoveryResults,
  loadSleepLogs,
  loadVoiceMemories,
  loadWellnessPlan,
  markAliveToday,
  saveAffirmFavs,
  saveBookings,
  saveBreathingStats,
  saveCbtEntries,
  saveChatHistory,
  saveCourseProgress,
  saveCustomCopingCards,
  saveDiaryEntries,
  saveEstekharehHistory,
  saveFamilyMoods,
  saveGoodThings,
  saveKonkoor,
  saveMoods,
  savePetState,
  savePrivacy,
  saveReadNotices,
  saveReminders,
  saveSavedTips,
  saveScreenings,
  saveSelfDiscoveryResults,
  saveSleepLogs,
  saveVoiceMemories,
  saveWellnessPlan,
} from './lib/storage';
import type {
  BookingRequest,
  BreathingStats,
  CbtEntry,
  ChatMessage,
  CompanionMode,
  CompanionPetState,
  CustomCopingCard,
  DiaryEntry,
  EstekharehEntry,
  FamilyMoodMember,
  GoodThingEntry,
  KonkoorProgress,
  MoodEntry,
  MoodId,
  NavTab,
  PrivacySettings,
  ReminderSettings,
  ScreeningRecord,
  SelfDiscoveryResult,
  SevenDayPlanState,
  SleepEntry,
  SoundTrack,
  VoiceMemoryItem,
} from './types';

function readInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === '"dark"' || saved === 'dark') return true;
    if (saved === '"light"' || saved === 'light') return false;
    const hour = new Date().getHours();
    return hour >= 2 && hour < 5;
  } catch {
    return false;
  }
}

const ZERO_VOLUMES: Record<SoundTrack['id'], number> = {
  rain: 0,
  sea: 0,
  forest: 0,
  fire: 0,
  samovar: 0,
  bazaar: 0,
  desert: 0,
  metro: 0,
};

function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [deepLink, setDeepLink] = useState<{tab: NavTab; subTab?: string; nonce: number}>({
    tab: 'overview',
    nonce: 0,
  });
  const [isDark, setIsDark] = useState<boolean>(readInitialDark);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosView, setSosView] = useState<'sos' | 'winddown'>('sos');
  const [dismissedReminder, setDismissedReminder] = useState(false);

  const [moods, setMoods] = useState<MoodEntry[]>(loadMoods);
  const [sleepLogs, setSleepLogs] = useState<SleepEntry[]>(loadSleepLogs);
  const [screenings, setScreenings] = useState<ScreeningRecord[]>(loadScreenings);
  const [goodThings, setGoodThings] = useState<GoodThingEntry[]>(loadGoodThings);
  const [cbtEntries, setCbtEntries] = useState<CbtEntry[]>(loadCbtEntries);
  const [messages, setMessages] = useState<ChatMessage[]>(loadChatHistory);
  const [familyMoods, setFamilyMoods] = useState<FamilyMoodMember[]>(loadFamilyMoods);
  const [privacy, setPrivacy] = useState<PrivacySettings>(loadPrivacy);
  const [konkoor, setKonkoor] = useState<KonkoorProgress>(loadKonkoor);
  const [breathing, setBreathing] = useState<BreathingStats>(loadBreathingStats);
  const [memories, setMemories] = useState<VoiceMemoryItem[]>(loadVoiceMemories);
  const [estekharehHistory, setEstekharehHistory] =
    useState<EstekharehEntry[]>(loadEstekharehHistory);
  const [affirmFavs, setAffirmFavs] = useState<string[]>(loadAffirmFavs);
  const [customCards, setCustomCards] = useState<CustomCopingCard[]>(loadCustomCopingCards);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(loadDiaryEntries);
  const [wellnessPlan, setWellnessPlan] = useState<SevenDayPlanState | null>(loadWellnessPlan);
  const [savedTips, setSavedTips] = useState<string[]>(loadSavedTips);
  const [petState, setPetState] = useState<CompanionPetState>(loadPetState);
  const [courseProgress, setCourseProgress] = useState<Record<string, number[]>>(loadCourseProgress);
  const [reminders, setReminders] = useState<ReminderSettings>(loadReminders);
  const [readNotices, setReadNotices] = useState<string[]>(loadReadNotices);
  const [selfDiscoveryResults, setSelfDiscoveryResults] = useState<SelfDiscoveryResult[]>(
    loadSelfDiscoveryResults,
  );
  const [bookings, setBookings] = useState<BookingRequest[]>(loadBookings);
  const [aliveState, setAliveState] = useState(getAliveStatus);

  // Lifted ambient sound state so MiniSoundBar persists across all routes
  const [soundVolumes, setSoundVolumes] =
    useState<Record<SoundTrack['id'], number>>(ZERO_VOLUMES);
  const [sleepMinutesLeft, setSleepMinutesLeft] = useState<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);

  const [companionMode, setCompanionMode] = useState<CompanionMode>(() => {
    const hour = new Date().getHours();
    return hour >= 2 && hour < 5 ? 'night-3am' : 'default';
  });
  const [quickCardIndex, setQuickCardIndex] = useState(() => new Date().getDate() % 6);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Global ambient sound sleep timer
  useEffect(() => {
    if (sleepMinutesLeft === null) return;
    if (sleepMinutesLeft <= 0) {
      ambientAudio.stopAll();
      setSoundVolumes(ZERO_VOLUMES);
      setSleepMinutesLeft(null);
      return;
    }
    sleepTimerRef.current = window.setTimeout(() => {
      setSleepMinutesLeft((m) => (m !== null ? m - 1 : null));
    }, 60_000);
    return () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    };
  }, [sleepMinutesLeft]);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleQuickJump = (tab: NavTab, subTab?: string) => {
    setDeepLink((prev) => ({tab, subTab, nonce: prev.nonce + 1}));
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleChangeCompanionMode = (nextMode: CompanionMode) => {
    setCompanionMode(nextMode);
    if (nextMode === 'night-3am') {
      setIsDark(true);
    }
  };

  const handleStartNightMode = () => {
    setCompanionMode('night-3am');
    setIsDark(true);
    handleQuickJump('companion', 'chat');
  };

  const handleVolumeChange = (id: SoundTrack['id'], val: number) => {
    setSoundVolumes((prev) => ({...prev, [id]: val}));
    ambientAudio.setTrackVolume(id, val);
  };

  const handleApplyMix = (mix: Record<SoundTrack['id'], number>) => {
    setSoundVolumes(mix);
    (Object.keys(mix) as SoundTrack['id'][]).forEach((trackId) => {
      ambientAudio.setTrackVolume(trackId, mix[trackId]);
    });
  };

  const handleStopAllSounds = () => {
    ambientAudio.stopAll();
    setSoundVolumes(ZERO_VOLUMES);
    setSleepMinutesLeft(null);
  };

  const awardPetXp = (points: number) => {
    const today = getTodayIsoDate();
    const yesterday = getYesterdayIsoDate();
    setPetState((prev) => {
      let streakDays = prev.streakDays;
      let missedDate = prev.missedDate;
      if (prev.lastActiveDate !== today) {
        if (prev.lastActiveDate === yesterday) {
          streakDays = prev.streakDays + 1;
          missedDate = '';
        } else if (!prev.lastActiveDate) {
          streakDays = 1;
          missedDate = '';
        } else {
          missedDate = yesterday;
          streakDays = Math.max(1, prev.streakDays);
        }
      }
      const next: CompanionPetState = {
        ...prev,
        points: prev.points + points,
        streakDays,
        lastActiveDate: today,
        missedDate,
        seasonalActions: prev.seasonalActions + 1,
      };
      savePetState(next);
      return next;
    });
  };

  const handleOpenSos = (view: 'sos' | 'winddown' = 'sos') => {
    setSosView(view);
    setSosOpen(true);
  };

  const handleMidnightWake = () => {
    setIsDark(true);
    setCompanionMode('night-3am');
    handleVolumeChange('rain', 0.55);
    setSleepMinutesLeft(30);
    setSosView('sos');
    setSosOpen(true);
  };

  const handlePlayStorySound = (trackId: SoundTrack['id']) => {
    handleVolumeChange(trackId, 0.45);
    setSleepMinutesLeft(30);
  };

  const handleUpdatePet = (next: CompanionPetState) => {
    setPetState(next);
    savePetState(next);
  };

  const handleToggleCourseDay = (courseId: string, day: number) => {
    const current = courseProgress[courseId] || [];
    const exists = current.includes(day);
    const updatedDays = exists ? current.filter((d) => d !== day) : [...current, day].sort((a, b) => a - b);
    const nextMap = {...courseProgress, [courseId]: updatedDays};
    setCourseProgress(nextMap);
    saveCourseProgress(nextMap);
    if (!exists) awardPetXp(12);
  };

  const handleUpdateReminders = (next: ReminderSettings) => {
    setReminders(next);
    saveReminders(next);
  };

  const handleMarkNoticeRead = (id: string) => {
    if (readNotices.includes(id)) return;
    const next = [...readNotices, id];
    setReadNotices(next);
    saveReadNotices(next);
  };

  const handleMarkAllNoticesRead = () => {
    const allIds = APP_NOTICES.map((n) => n.id);
    setReadNotices(allIds);
    saveReadNotices(allIds);
  };

  const handleAddMood = (entry: MoodEntry) => {
    const next = [entry, ...moods];
    setMoods(next);
    saveMoods(next);
    awardPetXp(10);
  };

  const handleDeleteMood = (id: string) => {
    const next = moods.filter((m) => m.id !== id);
    setMoods(next);
    saveMoods(next);
  };

  const handleQuickMoodFromSenior = (mood: MoodId) => {
    handleAddMood({
      id: `m-${Date.now()}`,
      mood,
      createdAt: new Date().toISOString(),
    });
  };

  const handleAddSleep = (entry: SleepEntry) => {
    const next = [entry, ...sleepLogs];
    setSleepLogs(next);
    saveSleepLogs(next);
    awardPetXp(10);
  };

  const handleDeleteSleep = (id: string) => {
    const next = sleepLogs.filter((s) => s.id !== id);
    setSleepLogs(next);
    saveSleepLogs(next);
  };

  const handleAddScreening = (record: ScreeningRecord) => {
    const next = [record, ...screenings];
    setScreenings(next);
    saveScreenings(next);
  };

  const handleDeleteScreening = (id: string) => {
    const next = screenings.filter((r) => r.id !== id);
    setScreenings(next);
    saveScreenings(next);
  };

  const handleAddGoodThings = (entry: GoodThingEntry) => {
    const next = [entry, ...goodThings];
    setGoodThings(next);
    saveGoodThings(next);
    awardPetXp(10);
  };

  const handleDeleteGoodThing = (id: string) => {
    const next = goodThings.filter((g) => g.id !== id);
    setGoodThings(next);
    saveGoodThings(next);
  };

  const handleAddCbt = (entry: CbtEntry) => {
    const next = [entry, ...cbtEntries];
    setCbtEntries(next);
    saveCbtEntries(next);
    awardPetXp(15);
  };

  const handleDeleteCbt = (id: string) => {
    const next = cbtEntries.filter((c) => c.id !== id);
    setCbtEntries(next);
    saveCbtEntries(next);
  };

  const handleChangeMessages = (next: ChatMessage[]) => {
    setMessages(next);
    saveChatHistory(next);
  };

  const handleUpdatePrivacy = (next: PrivacySettings) => {
    setPrivacy(next);
    savePrivacy(next);
  };

  const handleUpdateKonkoor = (next: KonkoorProgress) => {
    setKonkoor(next);
    saveKonkoor(next);
  };

  const handleUpdateFamilyMoods = (next: FamilyMoodMember[]) => {
    setFamilyMoods(next);
    saveFamilyMoods(next);
  };

  const handleUpdateMemories = (next: VoiceMemoryItem[]): boolean => {
    const ok = saveVoiceMemories(next);
    if (ok) setMemories(next);
    return ok;
  };

  const handleAddEstekhareh = (entry: EstekharehEntry) => {
    const next = [entry, ...estekharehHistory];
    setEstekharehHistory(next);
    saveEstekharehHistory(next);
  };

  const handleDeleteEstekhareh = (id: string) => {
    const next = estekharehHistory.filter((h) => h.id !== id);
    setEstekharehHistory(next);
    saveEstekharehHistory(next);
  };

  const handleClearEstekharehHistory = () => {
    setEstekharehHistory([]);
    saveEstekharehHistory([]);
  };

  const handleToggleAffirmFav = (id: string) => {
    const next = affirmFavs.includes(id)
      ? affirmFavs.filter((x) => x !== id)
      : [id, ...affirmFavs];
    setAffirmFavs(next);
    saveAffirmFavs(next);
  };

  const handleAddCustomCard = (card: CustomCopingCard) => {
    const next = [card, ...customCards];
    setCustomCards(next);
    saveCustomCopingCards(next);
  };

  const handleDeleteCustomCard = (id: string) => {
    const next = customCards.filter((c) => c.id !== id);
    setCustomCards(next);
    saveCustomCopingCards(next);
  };

  const handleAddDiary = (entry: DiaryEntry) => {
    const next = [entry, ...diaryEntries];
    setDiaryEntries(next);
    saveDiaryEntries(next);
    awardPetXp(10);
  };

  const handleUpdateDiary = (updated: DiaryEntry) => {
    const next = diaryEntries.map((d) => (d.id === updated.id ? updated : d));
    setDiaryEntries(next);
    saveDiaryEntries(next);
  };

  const handleDeleteDiary = (id: string) => {
    const next = diaryEntries.filter((d) => d.id !== id);
    setDiaryEntries(next);
    saveDiaryEntries(next);
  };

  const handleUpdateWellnessPlan = (plan: SevenDayPlanState | null) => {
    setWellnessPlan(plan);
    saveWellnessPlan(plan);
  };

  const handleToggleSavedTip = (id: string) => {
    const next = savedTips.includes(id) ? savedTips.filter((x) => x !== id) : [id, ...savedTips];
    setSavedTips(next);
    saveSavedTips(next);
  };

  const handleCompleteBreathing = () => {
    const next: BreathingStats = {
      totalSessions: breathing.totalSessions + 1,
      lastSessionDate: new Date().toISOString(),
    };
    setBreathing(next);
    saveBreathingStats(next);
    awardPetXp(12);
  };

  const handlePressAlive = () => {
    setAliveState(markAliveToday());
    awardPetXp(5);
  };

  const handleSaveSelfDiscovery = (result: SelfDiscoveryResult) => {
    const next = [result, ...selfDiscoveryResults];
    setSelfDiscoveryResults(next);
    saveSelfDiscoveryResults(next);
    awardPetXp(15);
  };

  const handleDeleteSelfDiscovery = (id: string) => {
    const next = selfDiscoveryResults.filter((r) => r.id !== id);
    setSelfDiscoveryResults(next);
    saveSelfDiscoveryResults(next);
  };

  const handleAddBooking = (booking: BookingRequest) => {
    const next = [booking, ...bookings];
    setBookings(next);
    saveBookings(next);
    awardPetXp(5);
  };

  const handleDeleteBooking = (id: string) => {
    const next = bookings.filter((b) => b.id !== id);
    setBookings(next);
    saveBookings(next);
  };

  const handleDataRestored = () => {
    setMoods(loadMoods());
    setSleepLogs(loadSleepLogs());
    setScreenings(loadScreenings());
    setGoodThings(loadGoodThings());
    setCbtEntries(loadCbtEntries());
    setMessages(loadChatHistory());
    setFamilyMoods(loadFamilyMoods());
    setPrivacy(loadPrivacy());
    setKonkoor(loadKonkoor());
    setBreathing(loadBreathingStats());
    setMemories(loadVoiceMemories());
    setEstekharehHistory(loadEstekharehHistory());
    setAffirmFavs(loadAffirmFavs());
    setCustomCards(loadCustomCopingCards());
    setDiaryEntries(loadDiaryEntries());
    setWellnessPlan(loadWellnessPlan());
    setSavedTips(loadSavedTips());
    setPetState(loadPetState());
    setCourseProgress(loadCourseProgress());
    setReminders(loadReminders());
    setReadNotices(loadReadNotices());
    setSelfDiscoveryResults(loadSelfDiscoveryResults());
    setBookings(loadBookings());
    setAliveState(getAliveStatus());
  };

  const handleDataCleared = () => {
    setMoods([]);
    setSleepLogs([]);
    setScreenings([]);
    setGoodThings([]);
    setCbtEntries([]);
    setMessages([]);
    setFamilyMoods([
      {id: 'm1', role: 'من', mood: 'calm', updatedAt: new Date().toISOString()},
    ]);
    setPrivacy(DEFAULT_PRIVACY);
    setKonkoor(DEFAULT_KONKOOR);
    setBreathing(DEFAULT_BREATHING);
    setMemories([]);
    setEstekharehHistory([]);
    setAffirmFavs([]);
    setCustomCards([]);
    setDiaryEntries([]);
    setWellnessPlan(null);
    setSavedTips([]);
    setPetState(DEFAULT_PET_STATE);
    setCourseProgress({});
    setReminders(DEFAULT_REMINDERS);
    setReadNotices([]);
    setSelfDiscoveryResults([]);
    setBookings([]);
    setAliveState(getAliveStatus());
    handleStopAllSounds();
  };

  const anySoundPlaying = Object.values(soundVolumes).some((v) => v > 0.01);
  const unreadNoticesCount = APP_NOTICES.filter((n) => !readNotices.includes(n.id)).length;

  const shouldShowBreathReminder = (() => {
    if (dismissedReminder || !reminders.breathEnabled) return false;
    if (!reminders.lastBreathAckAt) return true;
    const elapsedHours = (Date.now() - new Date(reminders.lastBreathAckAt).getTime()) / 3_600_000;
    return elapsedHours >= reminders.breathIntervalHours;
  })();

  const shouldShowMorningReminder = (() => {
    if (dismissedReminder || shouldShowBreathReminder || !reminders.morningEnabled) return false;
    const hour = new Date().getHours();
    const targetHour = Number(reminders.morningTime.split(':')[0] || 8);
    return hour >= targetHour && hour <= targetHour + 2 && petState.lastActiveDate !== getTodayIsoDate();
  })();

  const handleAckReminder = () => {
    setDismissedReminder(true);
    if (reminders.breathEnabled) {
      handleUpdateReminders({...reminders, lastBreathAckAt: new Date().toISOString()});
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#18211F] dark:bg-[#0C1412] dark:text-[#F0ECE4] transition-colors duration-300">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <main
        className={`flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 ${
          anySoundPlaying ? 'pb-36 md:pb-28' : 'pb-24 md:pb-12'
        }`}
      >
        {(shouldShowBreathReminder || shouldShowMorningReminder) && (
          <div className="mb-5 sanctuary-panel-soft rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#18211F] dark:text-[#F0ECE4]">
              {shouldShowMorningReminder
                ? 'صبح بخیر — یک نفس آرام بکش و اگر دوست داشتی حال امروزت را ثبت کن.'
                : 'یادآور ملایم: یک مکث ۱۰ ثانیه‌ای بین کارها و یک بازدم بلند برای خودت.'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  handleAckReminder();
                  handleOpenSos('sos');
                }}
                className="min-h-[34px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-3.5 text-xs font-semibold text-[#FFFCF7] dark:text-[#0C1412] cursor-pointer"
              >
                یک نفس کوتاه
              </button>
              <button
                type="button"
                onClick={handleAckReminder}
                className="min-h-[34px] rounded-full border border-[#CFC5B4] dark:border-[#2C403A] px-3 text-xs text-[#56605D] dark:text-[#9BA8A4] cursor-pointer"
              >
                فعلاً نه
              </button>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <HeroOverview
            onNavigate={handleSelectTab}
            onQuickJump={handleQuickJump}
            onStartNightMode={handleStartNightMode}
            onOpenSos={handleOpenSos}
            onMidnightWake={handleMidnightWake}
            petState={petState}
            unreadNoticesCount={unreadNoticesCount}
            latestMood={moods[0]}
            onQuickMood={handleQuickMoodFromSenior}
            breathingSessions={breathing.totalSessions}
            wellnessPlan={wellnessPlan}
            counts={{
              moods: moods.length,
              sleep: sleepLogs.length,
              diary: diaryEntries.length,
              gratitude: goodThings.length,
              screenings: screenings.length,
              cbt: cbtEntries.length,
            }}
            localOnlyMode={privacy.localOnlyMode}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            aliveState={aliveState}
            onPressAlive={handlePressAlive}
            quickCardIndex={quickCardIndex}
            onNextCalmCard={() => setQuickCardIndex((i) => i + 1)}
          />
        )}

        {activeTab === 'companion' && (
          <CompanionView
            key={`companion-${deepLink.tab === 'companion' ? deepLink.nonce : 0}`}
            messages={messages}
            onChangeMessages={handleChangeMessages}
            moods={moods}
            privacy={privacy}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            mode={companionMode}
            onChangeMode={handleChangeCompanionMode}
            onGoToBreathe={() => handleQuickJump('breathe', 'breath')}
            initialSubTab={
              deepLink.tab === 'companion' && deepLink.subTab === 'tellme' ? 'tellme' : 'chat'
            }
          />
        )}

        {activeTab === 'breathe' && (
          <BreatheAndSoundView
            key={`breathe-${deepLink.tab === 'breathe' ? deepLink.nonce : 0}`}
            onCompleteSession={handleCompleteBreathing}
            totalSessions={breathing.totalSessions}
            volumes={soundVolumes}
            onVolumeChange={handleVolumeChange}
            onApplyMix={handleApplyMix}
            sleepMinutesLeft={sleepMinutesLeft}
            onSetSleepTimer={setSleepMinutesLeft}
            onStopAllSounds={handleStopAllSounds}
            customCards={customCards}
            onAddCustomCard={handleAddCustomCard}
            onDeleteCustomCard={handleDeleteCustomCard}
            initialSubTab={(() => {
              if (deepLink.tab !== 'breathe' || !deepLink.subTab) return 'breath';
              const base = deepLink.subTab.split(':')[0];
              return base === 'breath' ||
                base === 'sound' ||
                base === 'calmbox' ||
                base === 'grounding'
                ? base
                : 'breath';
            })()}
          />
        )}

        {activeTab === 'journal' && (() => {
          const rawSub = deepLink.tab === 'journal' ? deepLink.subTab || '' : '';
          const [base, anchor] = rawSub.split(':');
          const subTab =
            base === 'dashboard' || base === 'sleep' || base === 'tests' || base === 'journal'
              ? base
              : 'dashboard';
          const testType = anchor === 'mood' ? 'PHQ-9' : 'GAD-7';
          const scrollAnchor =
            anchor === 'report' ||
            anchor === 'plan' ||
            anchor === 'diary' ||
            anchor === 'gratitude' ||
            anchor === 'dump' ||
            anchor === 'cbt'
              ? anchor
              : undefined;
          return (
            <JournalAndMoodView
              key={`journal-${deepLink.tab === 'journal' ? deepLink.nonce : 0}`}
              moods={moods}
              onAddMood={handleAddMood}
              onDeleteMood={handleDeleteMood}
              sleepLogs={sleepLogs}
              onAddSleep={handleAddSleep}
              onDeleteSleep={handleDeleteSleep}
              screenings={screenings}
              onAddScreening={handleAddScreening}
              onDeleteScreening={handleDeleteScreening}
              goodThings={goodThings}
              onAddGoodThings={handleAddGoodThings}
              onDeleteGoodThing={handleDeleteGoodThing}
              diaryEntries={diaryEntries}
              onAddDiary={handleAddDiary}
              onUpdateDiary={handleUpdateDiary}
              onDeleteDiary={handleDeleteDiary}
              wellnessPlan={wellnessPlan}
              onUpdateWellnessPlan={handleUpdateWellnessPlan}
              onQuickJump={handleQuickJump}
              cbtEntries={cbtEntries}
              onAddCbt={handleAddCbt}
              onDeleteCbt={handleDeleteCbt}
              breathing={breathing}
              privacy={privacy}
              initialSubTab={subTab}
              initialTestType={testType}
              initialAnchor={scrollAnchor}
            />
          );
        })()}

        {activeTab === 'culture' && (
          <CultureAndRitualView
            key={`culture-${deepLink.tab === 'culture' ? deepLink.nonce : 0}`}
            privacy={privacy}
            estekharehHistory={estekharehHistory}
            onAddEstekhareh={handleAddEstekhareh}
            onDeleteEstekhareh={handleDeleteEstekhareh}
            onClearEstekharehHistory={handleClearEstekharehHistory}
            affirmFavs={affirmFavs}
            onToggleAffirmFav={handleToggleAffirmFav}
            savedTips={savedTips}
            onToggleSavedTip={handleToggleSavedTip}
            initialSubTab={
              deepLink.tab === 'culture' &&
              (deepLink.subTab === 'taarof' ||
                deepLink.subTab === 'hafez' ||
                deepLink.subTab === 'estekhareh' ||
                deepLink.subTab === 'affirmations' ||
                deepLink.subTab === 'tips')
                ? deepLink.subTab
                : 'taarof'
            }
          />
        )}

        {activeTab === 'special' && (
          <SpecialModesView
            key={`special-${deepLink.tab === 'special' ? deepLink.nonce : 0}`}
            konkoor={konkoor}
            onUpdateKonkoor={handleUpdateKonkoor}
            familyMoods={familyMoods}
            onUpdateFamilyMoods={handleUpdateFamilyMoods}
            memories={memories}
            onUpdateMemories={handleUpdateMemories}
            privacy={privacy}
            onUpdatePrivacy={handleUpdatePrivacy}
            onQuickMoodFromSenior={handleQuickMoodFromSenior}
            initialSubTab={
              deepLink.tab === 'special' &&
              (deepLink.subTab === 'senior' ||
                deepLink.subTab === 'konkoor' ||
                deepLink.subTab === 'family')
                ? deepLink.subTab
                : 'senior'
            }
          />
        )}

        {activeTab === 'library' && (
          <SanctuaryLibraryView
            key={`library-${deepLink.tab === 'library' ? deepLink.nonce : 0}`}
            initialSubTab={(() => {
              const sub = deepLink.tab === 'library' ? deepLink.subTab : undefined;
              const allowed: LibrarySubTab[] = [
                'stories',
                'courses',
                'discovery',
                'experts',
                'relationships',
                'pet',
                'notices',
              ];
              return allowed.includes(sub as LibrarySubTab) ? (sub as LibrarySubTab) : 'stories';
            })()}
            petState={petState}
            onUpdatePet={handleUpdatePet}
            onAwardXp={awardPetXp}
            courseProgress={courseProgress}
            onToggleCourseDay={handleToggleCourseDay}
            reminders={reminders}
            onUpdateReminders={handleUpdateReminders}
            readNotices={readNotices}
            onMarkNoticeRead={handleMarkNoticeRead}
            onMarkAllNoticesRead={handleMarkAllNoticesRead}
            onPlayStorySound={handlePlayStorySound}
            selfDiscoveryResults={selfDiscoveryResults}
            onSaveSelfDiscovery={handleSaveSelfDiscovery}
            onDeleteSelfDiscovery={handleDeleteSelfDiscovery}
            bookings={bookings}
            onAddBooking={handleAddBooking}
            onDeleteBooking={handleDeleteBooking}
          />
        )}

        {activeTab === 'admin' && <ProfileAndAdminView />}
      </main>

      <Footer
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        localOnlyMode={privacy.localOnlyMode}
      />

      <MiniSoundBar
        volumes={soundVolumes}
        sleepMinutesLeft={sleepMinutesLeft}
        onStopAll={handleStopAllSounds}
        onOpenMixer={() => handleQuickJump('breathe', 'sound')}
      />

      <PrivacyCenterModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        privacy={privacy}
        onUpdatePrivacy={handleUpdatePrivacy}
        onDataCleared={handleDataCleared}
        onDataRestored={handleDataRestored}
      />

      <SosCalmModal
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        onMidnightWake={handleMidnightWake}
        onCompleteCalm={() => awardPetXp(15)}
        initialView={sosView}
      />
    </div>
  );
}
