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
import {SpecialModesView} from './components/SpecialModesView';
import {ambientAudio} from './lib/audioEngine';
import {
  DEFAULT_BREATHING,
  DEFAULT_KONKOOR,
  DEFAULT_PRIVACY,
  STORAGE_KEYS,
  getAliveStatus,
  loadAffirmFavs,
  loadBreathingStats,
  loadCbtEntries,
  loadChatHistory,
  loadCustomCopingCards,
  loadDiaryEntries,
  loadEstekharehHistory,
  loadFamilyMoods,
  loadGoodThings,
  loadKonkoor,
  loadMoods,
  loadPrivacy,
  loadSavedTips,
  loadScreenings,
  loadSleepLogs,
  loadVoiceMemories,
  loadWellnessPlan,
  markAliveToday,
  saveAffirmFavs,
  saveBreathingStats,
  saveCbtEntries,
  saveChatHistory,
  saveCustomCopingCards,
  saveDiaryEntries,
  saveEstekharehHistory,
  saveFamilyMoods,
  saveGoodThings,
  saveKonkoor,
  saveMoods,
  savePrivacy,
  saveSavedTips,
  saveScreenings,
  saveSleepLogs,
  saveVoiceMemories,
  saveWellnessPlan,
} from './lib/storage';
import type {
  BreathingStats,
  CbtEntry,
  ChatMessage,
  CompanionMode,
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
  ScreeningRecord,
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
  desert: 0,
  metro: 0,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [deepLink, setDeepLink] = useState<{tab: NavTab; subTab?: string; nonce: number}>({
    tab: 'overview',
    nonce: 0,
  });
  const [isDark, setIsDark] = useState<boolean>(readInitialDark);
  const [privacyOpen, setPrivacyOpen] = useState(false);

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

  const handleAddMood = (entry: MoodEntry) => {
    const next = [entry, ...moods];
    setMoods(next);
    saveMoods(next);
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
  };

  const handlePressAlive = () => {
    setAliveState(markAliveToday());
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
    setAliveState(getAliveStatus());
    handleStopAllSounds();
  };

  const anySoundPlaying = Object.values(soundVolumes).some((v) => v > 0.01);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#18211F] dark:bg-[#0C1412] dark:text-[#F0ECE4] transition-colors duration-300">
      <Header activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main
        className={`flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 ${
          anySoundPlaying ? 'pb-36 md:pb-28' : 'pb-24 md:pb-12'
        }`}
      >
        {activeTab === 'overview' && (
          <HeroOverview
            onNavigate={handleSelectTab}
            onQuickJump={handleQuickJump}
            onStartNightMode={handleStartNightMode}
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
    </div>
  );
}
