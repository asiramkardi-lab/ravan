import type {
  BookingRequest,
  BreathingStats,
  CbtEntry,
  ChatMessage,
  CompanionPetState,
  CustomCopingCard,
  DiaryEntry,
  EstekharehEntry,
  FamilyMoodMember,
  GoodThingEntry,
  KonkoorProgress,
  MoodEntry,
  PrivacySettings,
  ReminderSettings,
  ScreeningRecord,
  SelfDiscoveryResult,
  SevenDayPlanState,
  SleepEntry,
  VoiceMemoryItem,
} from '../types';

export const STORAGE_KEYS = {
  moods: 'nafas_moods_v1',
  sleep: 'nafas_sleep_v1',
  screenings: 'nafas_screenings_v1',
  goodThings: 'nafas_good_things_v1',
  cbt: 'nafas_cbt_v1',
  chat: 'nafas_chat_v1',
  family: 'nafas_family_v1',
  privacy: 'nafas_privacy_v1',
  konkoor: 'nafas_konkoor_v1',
  breathing: 'nafas_breathing_v1',
  aliveDate: 'nafas_alive_date_v1',
  aliveCount: 'nafas_alive_count_v1',
  memories: 'nafas_voice_memories_v1',
  estekhareh: 'nafas_estekhareh_v1',
  affirmFavs: 'nafas_affirm_favs_v1',
  customCards: 'nafas_custom_coping_v1',
  diary: 'nafas_diary_v1',
  wellnessPlan: 'nafas_hana_plan_v1',
  savedTips: 'nafas_saved_tips_v1',
  petState: 'nafas_pet_v1',
  courseProgress: 'nafas_courses_v1',
  reminders: 'nafas_reminders_v1',
  readNotices: 'nafas_read_notices_v1',
  selfDiscovery: 'nafas_self_discovery_v1',
  bookings: 'nafas_bookings_v1',
  theme: 'nafas_theme_v1',
} as const;

export const STORAGE_LABELS: Record<string, string> = {
  [STORAGE_KEYS.moods]: 'ثبت‌های حال روزانه',
  [STORAGE_KEYS.sleep]: 'ثبت‌های خواب',
  [STORAGE_KEYS.screenings]: 'تاریخچه سنجش اضطراب و روحیه',
  [STORAGE_KEYS.goodThings]: 'دفتر قدردانی و شکرگزاری',
  [STORAGE_KEYS.diary]: 'دفتر خاطرات شخصی',
  [STORAGE_KEYS.wellnessPlan]: 'برنامه ۷ روزه اختصاصی',
  [STORAGE_KEYS.savedTips]: 'دانستنی‌های ذخیره‌شده',
  [STORAGE_KEYS.petState]: 'همراه مجازی و سری پیوسته',
  [STORAGE_KEYS.courseProgress]: 'پیشرفت دوره‌های مدیتیشن',
  [STORAGE_KEYS.reminders]: 'تنظیمات یادآور صبحگاهی و تنفس',
  [STORAGE_KEYS.readNotices]: 'پیام‌های خوانده‌شده نَفَس',
  [STORAGE_KEYS.selfDiscovery]: 'نتایج آزمون‌های خودشناسی',
  [STORAGE_KEYS.bookings]: 'درخواست‌های نوبت مشاوره',
  [STORAGE_KEYS.cbt]: 'برگه‌های بازنگری افکار',
  [STORAGE_KEYS.chat]: 'تاریخچه گفتگو با همراه',
  [STORAGE_KEYS.family]: 'حلقه خانواده محلی',
  [STORAGE_KEYS.privacy]: 'تنظیمات حریم خصوصی و یادآور دارو',
  [STORAGE_KEYS.konkoor]: 'پیشرفت برنامه ۷ روزه کنکور',
  [STORAGE_KEYS.breathing]: 'تعداد جلسات تنفس',
  [STORAGE_KEYS.aliveDate]: 'نشان «امروز زنده‌ام»',
  [STORAGE_KEYS.aliveCount]: 'شمارنده روزانه محلی',
  [STORAGE_KEYS.memories]: 'آلبوم خاطرات صوتی سالمندان',
  [STORAGE_KEYS.estekhareh]: 'تاریخچه استخاره',
  [STORAGE_KEYS.affirmFavs]: 'جملات مثبت ذخیره‌شده',
  [STORAGE_KEYS.customCards]: 'کارت‌های مقابله شخصی',
  [STORAGE_KEYS.theme]: 'ترجیح رنگ روز / شب',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

function safeReadArray<T>(key: string, fallback: T[] = []): T[] {
  const val = safeRead<unknown>(key, fallback);
  if (!Array.isArray(val)) return fallback;
  return val.filter((item) => item !== null && item !== undefined) as T[];
}

function safeReadObject<T extends object>(key: string, fallback: T): T {
  const val = safeRead<unknown>(key, null);
  if (!val || typeof val !== 'object' || Array.isArray(val)) return fallback;
  return {...fallback, ...(val as Partial<T>)};
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const DEFAULT_PRIVACY: PrivacySettings = {
  localOnlyMode: false,
  shareMoodMemory: true,
  medicationReminderText: 'داروی صبح و یک لیوان آب',
  medicationReminderTime: '۰۸:۳۰',
  medicationTakenDate: '',
};

export const DEFAULT_KONKOOR: KonkoorProgress = {
  completedDays: [],
  lastGad7Score: null,
  lastGad7Date: null,
};

export const DEFAULT_BREATHING: BreathingStats = {
  totalSessions: 0,
  lastSessionDate: null,
};

export const DEFAULT_PET_STATE: CompanionPetState = {
  name: 'گنجشک نَفَس',
  points: 0,
  streakDays: 0,
  lastActiveDate: '',
  missedDate: '',
  repairsUsedThisMonth: 0,
  equippedAccessory: 'none',
  unlockedAccessories: ['none'],
  seasonalActions: 0,
};

export const DEFAULT_REMINDERS: ReminderSettings = {
  morningEnabled: false,
  morningTime: '08:00',
  breathEnabled: false,
  breathIntervalHours: 3,
  lastBreathAckAt: '',
  browserPermission: 'default',
};

export const loadMoods = (): MoodEntry[] => safeReadArray<MoodEntry>(STORAGE_KEYS.moods);
export const saveMoods = (items: MoodEntry[]) => safeWrite(STORAGE_KEYS.moods, items.slice(0, 180));

export const loadSleepLogs = (): SleepEntry[] => safeReadArray<SleepEntry>(STORAGE_KEYS.sleep);
export const saveSleepLogs = (items: SleepEntry[]) => safeWrite(STORAGE_KEYS.sleep, items.slice(0, 120));

export const loadScreenings = (): ScreeningRecord[] => safeReadArray<ScreeningRecord>(STORAGE_KEYS.screenings);
export const saveScreenings = (items: ScreeningRecord[]) => safeWrite(STORAGE_KEYS.screenings, items.slice(0, 60));

export const loadGoodThings = (): GoodThingEntry[] => safeReadArray<GoodThingEntry>(STORAGE_KEYS.goodThings);
export const saveGoodThings = (items: GoodThingEntry[]) => safeWrite(STORAGE_KEYS.goodThings, items.slice(0, 120));

export const loadCbtEntries = (): CbtEntry[] => safeReadArray<CbtEntry>(STORAGE_KEYS.cbt);
export const saveCbtEntries = (items: CbtEntry[]) => safeWrite(STORAGE_KEYS.cbt, items.slice(0, 80));

export const loadChatHistory = (): ChatMessage[] => safeReadArray<ChatMessage>(STORAGE_KEYS.chat);
export const saveChatHistory = (items: ChatMessage[]) => safeWrite(STORAGE_KEYS.chat, items.slice(-60));

export const loadFamilyMoods = (): FamilyMoodMember[] => {
  const list = safeReadArray<FamilyMoodMember>(STORAGE_KEYS.family);
  return list.length > 0
    ? list
    : [{id: 'm1', role: 'من', mood: 'calm', updatedAt: new Date().toISOString()}];
};
export const saveFamilyMoods = (items: FamilyMoodMember[]) => safeWrite(STORAGE_KEYS.family, items);

export const loadPrivacy = (): PrivacySettings => {
  const merged = safeReadObject<PrivacySettings>(STORAGE_KEYS.privacy, DEFAULT_PRIVACY);
  return {
    localOnlyMode: Boolean(merged.localOnlyMode),
    shareMoodMemory: merged.shareMoodMemory !== false,
    medicationReminderText:
      typeof merged.medicationReminderText === 'string'
        ? merged.medicationReminderText
        : DEFAULT_PRIVACY.medicationReminderText,
    medicationReminderTime:
      typeof merged.medicationReminderTime === 'string'
        ? merged.medicationReminderTime
        : DEFAULT_PRIVACY.medicationReminderTime,
    medicationTakenDate:
      typeof merged.medicationTakenDate === 'string' ? merged.medicationTakenDate : '',
  };
};
export const savePrivacy = (settings: PrivacySettings) => safeWrite(STORAGE_KEYS.privacy, settings);

export const loadKonkoor = (): KonkoorProgress => {
  const merged = safeReadObject<KonkoorProgress>(STORAGE_KEYS.konkoor, DEFAULT_KONKOOR);
  return {
    completedDays: Array.isArray(merged.completedDays)
      ? merged.completedDays.filter((n) => typeof n === 'number')
      : [],
    lastGad7Score: typeof merged.lastGad7Score === 'number' ? merged.lastGad7Score : null,
    lastGad7Date: typeof merged.lastGad7Date === 'string' ? merged.lastGad7Date : null,
  };
};
export const saveKonkoor = (progress: KonkoorProgress) => safeWrite(STORAGE_KEYS.konkoor, progress);

export const loadBreathingStats = (): BreathingStats => {
  const merged = safeReadObject<BreathingStats>(STORAGE_KEYS.breathing, DEFAULT_BREATHING);
  return {
    totalSessions:
      typeof merged.totalSessions === 'number' && Number.isFinite(merged.totalSessions)
        ? merged.totalSessions
        : 0,
    lastSessionDate: typeof merged.lastSessionDate === 'string' ? merged.lastSessionDate : null,
  };
};
export const saveBreathingStats = (stats: BreathingStats) => safeWrite(STORAGE_KEYS.breathing, stats);

export const loadVoiceMemories = (): VoiceMemoryItem[] => safeReadArray<VoiceMemoryItem>(STORAGE_KEYS.memories);
export const saveVoiceMemories = (items: VoiceMemoryItem[]): boolean =>
  safeWrite(STORAGE_KEYS.memories, items.slice(0, 12));

export const loadEstekharehHistory = (): EstekharehEntry[] =>
  safeReadArray<EstekharehEntry>(STORAGE_KEYS.estekhareh);
export const saveEstekharehHistory = (items: EstekharehEntry[]) =>
  safeWrite(STORAGE_KEYS.estekhareh, items.slice(0, 40));

export const loadAffirmFavs = (): string[] =>
  safeReadArray<string>(STORAGE_KEYS.affirmFavs).filter((id) => typeof id === 'string');
export const saveAffirmFavs = (ids: string[]) => safeWrite(STORAGE_KEYS.affirmFavs, ids);

export const loadCustomCopingCards = (): CustomCopingCard[] =>
  safeReadArray<CustomCopingCard>(STORAGE_KEYS.customCards);
export const saveCustomCopingCards = (items: CustomCopingCard[]) =>
  safeWrite(STORAGE_KEYS.customCards, items.slice(0, 30));

export const loadDiaryEntries = (): DiaryEntry[] =>
  safeReadArray<DiaryEntry>(STORAGE_KEYS.diary);
export const saveDiaryEntries = (items: DiaryEntry[]) =>
  safeWrite(STORAGE_KEYS.diary, items.slice(0, 200));

export const loadSavedTips = (): string[] =>
  safeReadArray<string>(STORAGE_KEYS.savedTips).filter((id) => typeof id === 'string');
export const saveSavedTips = (ids: string[]) => safeWrite(STORAGE_KEYS.savedTips, ids);

export const loadWellnessPlan = (): SevenDayPlanState | null => {
  const val = safeRead<unknown>(STORAGE_KEYS.wellnessPlan, null);
  if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
  const obj = val as Partial<SevenDayPlanState>;
  if (obj.kind !== 'balance' && obj.kind !== 'anxiety' && obj.kind !== 'mood') return null;
  return {
    kind: obj.kind,
    sourceLabel: typeof obj.sourceLabel === 'string' ? obj.sourceLabel : 'سنجش سلامت روان',
    severity: typeof obj.severity === 'string' ? obj.severity : 'متعادل',
    score: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0,
    maxScore: typeof obj.maxScore === 'number' && Number.isFinite(obj.maxScore) ? obj.maxScore : 21,
    startedAt: typeof obj.startedAt === 'string' ? obj.startedAt : new Date().toISOString(),
    completedDays: Array.isArray(obj.completedDays)
      ? obj.completedDays.filter((n) => typeof n === 'number')
      : [],
  };
};
export const saveWellnessPlan = (plan: SevenDayPlanState | null) => {
  try {
    if (!plan) localStorage.removeItem(STORAGE_KEYS.wellnessPlan);
    else localStorage.setItem(STORAGE_KEYS.wellnessPlan, JSON.stringify(plan));
  } catch {
    // ignore storage errors
  }
};

export const loadPetState = (): CompanionPetState => {
  const merged = safeReadObject<CompanionPetState>(STORAGE_KEYS.petState, DEFAULT_PET_STATE);
  return {
    ...DEFAULT_PET_STATE,
    ...merged,
    points: typeof merged.points === 'number' && Number.isFinite(merged.points) ? merged.points : 0,
    streakDays:
      typeof merged.streakDays === 'number' && Number.isFinite(merged.streakDays)
        ? merged.streakDays
        : 0,
    unlockedAccessories: Array.isArray(merged.unlockedAccessories)
      ? merged.unlockedAccessories.filter((x) => typeof x === 'string')
      : ['none'],
    seasonalActions:
      typeof merged.seasonalActions === 'number' && Number.isFinite(merged.seasonalActions)
        ? merged.seasonalActions
        : 0,
  };
};
export const savePetState = (state: CompanionPetState) => safeWrite(STORAGE_KEYS.petState, state);

export const loadCourseProgress = (): Record<string, number[]> => {
  const raw = safeRead<unknown>(STORAGE_KEYS.courseProgress, {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(v)) out[k] = v.filter((n) => typeof n === 'number');
  }
  return out;
};
export const saveCourseProgress = (map: Record<string, number[]>) =>
  safeWrite(STORAGE_KEYS.courseProgress, map);

export const loadReminders = (): ReminderSettings => {
  const merged = safeReadObject<ReminderSettings>(STORAGE_KEYS.reminders, DEFAULT_REMINDERS);
  return {
    ...DEFAULT_REMINDERS,
    ...merged,
    morningEnabled: Boolean(merged.morningEnabled),
    breathEnabled: Boolean(merged.breathEnabled),
    breathIntervalHours:
      typeof merged.breathIntervalHours === 'number' && merged.breathIntervalHours > 0
        ? merged.breathIntervalHours
        : 3,
  };
};
export const saveReminders = (r: ReminderSettings) => safeWrite(STORAGE_KEYS.reminders, r);

export const loadReadNotices = (): string[] =>
  safeReadArray<string>(STORAGE_KEYS.readNotices).filter((id) => typeof id === 'string');
export const saveReadNotices = (ids: string[]) => safeWrite(STORAGE_KEYS.readNotices, ids);

export const loadSelfDiscoveryResults = (): SelfDiscoveryResult[] =>
  safeReadArray<SelfDiscoveryResult>(STORAGE_KEYS.selfDiscovery);
export const saveSelfDiscoveryResults = (items: SelfDiscoveryResult[]) =>
  safeWrite(STORAGE_KEYS.selfDiscovery, items.slice(0, 60));

export const loadBookings = (): BookingRequest[] =>
  safeReadArray<BookingRequest>(STORAGE_KEYS.bookings);
export const saveBookings = (items: BookingRequest[]) =>
  safeWrite(STORAGE_KEYS.bookings, items.slice(0, 30));

export function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getAliveStatus(): {pressedToday: boolean; count: number} {
  const today = getTodayIsoDate();
  const rawDate = safeRead<unknown>(STORAGE_KEYS.aliveDate, '');
  const savedDate = typeof rawDate === 'string' ? rawDate : '';
  const rawCount = safeRead<unknown>(STORAGE_KEYS.aliveCount, 0);
  const savedCount = typeof rawCount === 'number' && Number.isFinite(rawCount) ? rawCount : 0;
  const seed = Number(today.replace(/-/g, '')) % 190;
  const baseCount = 412 + (Number.isFinite(seed) ? seed : 0);
  return {
    pressedToday: savedDate === today,
    count: savedDate === today ? Math.max(savedCount, baseCount + 1) : baseCount,
  };
}

export function markAliveToday(): {pressedToday: boolean; count: number} {
  const today = getTodayIsoDate();
  const current = getAliveStatus();
  const nextCount = current.pressedToday ? current.count : current.count + 1;
  safeWrite(STORAGE_KEYS.aliveDate, today);
  safeWrite(STORAGE_KEYS.aliveCount, nextCount);
  return {pressedToday: true, count: nextCount};
}

export function buildMoodMemorySummary(moods: MoodEntry[]): string {
  if (!moods.length) return '';
  const recent = moods.slice(0, 6);
  const labelMap: Record<string, string> = {
    calm: 'آرام',
    anxious: 'مضطرب',
    tired: 'خسته',
    numb: 'بی‌حس',
  };
  return recent
    .map((m) => {
      const dateStr = new Date(m.createdAt).toLocaleDateString('fa-IR', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
      const triggerText = m.trigger ? ` (عامل: ${m.trigger})` : '';
      const noteText = m.note ? ` — «${m.note.slice(0, 80)}»` : '';
      return `${dateStr}: ${labelMap[m.mood] || m.mood}${triggerText}${noteText}`;
    })
    .join('\n');
}

export interface StorageAuditRow {
  key: string;
  label: string;
  bytes: number;
  countText: string;
}

export function getStorageAudit(): {rows: StorageAuditRow[]; totalBytes: number} {
  const rows: StorageAuditRow[] = [];
  let totalBytes = 0;
  for (const key of Object.values(STORAGE_KEYS)) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    const bytes = new Blob([raw]).size;
    totalBytes += bytes;
    let countText = 'ذخیره شده';
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        countText = `${parsed.length.toLocaleString('fa-IR')} مورد`;
      }
    } catch {
      countText = 'ذخیره شده';
    }
    rows.push({
      key,
      label: STORAGE_LABELS[key] || key,
      bytes,
      countText,
    });
  }
  return {rows, totalBytes};
}

export function exportAllLocalData(): string {
  const snapshot: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    app: 'Nafas (نَفَس)',
    data: {},
  };
  const dataBag: Record<string, unknown> = {};
  for (const key of Object.values(STORAGE_KEYS)) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        dataBag[key] = JSON.parse(raw);
      } catch {
        dataBag[key] = raw;
      }
    }
  }
  snapshot.data = dataBag;
  return JSON.stringify(snapshot, null, 2);
}

export function importAllLocalData(jsonText: string): {ok: boolean; restoredKeys: number; error?: string} {
  try {
    const parsed = JSON.parse(jsonText) as {data?: Record<string, unknown>};
    const bag = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object'
      ? parsed.data
      : parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : null;
    if (!bag) return {ok: false, restoredKeys: 0, error: 'فرمت فایل پشتیبان معتبر نیست.'};

    const allowedKeys = new Set<string>(Object.values(STORAGE_KEYS));
    let restoredKeys = 0;
    for (const [k, v] of Object.entries(bag)) {
      if (!allowedKeys.has(k)) continue;
      if (v === undefined || v === null) continue;
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      restoredKeys += 1;
    }
    if (restoredKeys === 0) {
      return {ok: false, restoredKeys: 0, error: 'هیچ داده سازگاری در این فایل پیدا نشد.'};
    }
    return {ok: true, restoredKeys};
  } catch {
    return {ok: false, restoredKeys: 0, error: 'خواندن فایل پشتیبان انجام نشد. مطمئن شو فایل پشتیبان نَفَس را انتخاب کرده‌ای.'};
  }
}

export function clearAllLocalData() {
  for (const key of Object.values(STORAGE_KEYS)) {
    localStorage.removeItem(key);
  }
}

export function toPersianDigits(value: number | string): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => map[Number(d)]);
}

export function computeSleepDuration(bedtime: string, wakeTime: string): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  const start = bh * 60 + bm;
  let end = wh * 60 + wm;
  if (end <= start) end += 24 * 60;
  return Number(((end - start) / 60).toFixed(1));
}
