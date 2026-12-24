export type NavTab =
  | 'overview'
  | 'companion'
  | 'breathe'
  | 'journal'
  | 'library'
  | 'culture'
  | 'special'
  | 'admin';

export type MoodId = 'calm' | 'anxious' | 'tired' | 'numb';

export type TriggerTag =
  | 'کار'
  | 'خواب'
  | 'خانواده'
  | 'خبر'
  | 'مالی'
  | 'مطالعه'
  | 'تنهایی'
  | 'پیاده‌روی';

export interface MoodEntry {
  id: string;
  mood: MoodId;
  trigger?: TriggerTag;
  note?: string;
  createdAt: string; // ISO string
}

export interface SleepEntry {
  id: string;
  date: string; // YYYY-MM-DD
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationHours: number;
  quality: 1 | 2 | 3 | 4 | 5;
  note?: string;
  createdAt: string;
}

export interface ScreeningRecord {
  id: string;
  type: 'GAD-7' | 'PHQ-9';
  score: number;
  maxScore: number;
  severity: string;
  createdAt: string;
}

export interface GoodThingEntry {
  id: string;
  items: string[];
  createdAt: string;
}

export interface CbtEntry {
  id: string;
  context: string;
  thought: string;
  pattern: string;
  evidenceCheck: string;
  balancedThought: string;
  controlStep: string;
  createdAt: string;
}

export interface CustomCopingCard {
  id: string;
  category: string;
  title: string;
  prompt: string;
  step: string;
}

export interface EstekharehEntry {
  id: string;
  surah: string;
  ayah: string;
  pageNumber: number;
  resultLevel: 'بسیار خوب' | 'خوب' | 'میانه' | 'بد' | 'بسیار بد';
  summary: string;
  marriageAdvice: string;
  transactionAdvice: string;
  intention?: string;
  createdAt: string;
}

export interface EstekharehRecord {
  id: string;
  surah: string;
  ayah: string;
  arabicSnippet: string;
  translation: string;
  pageNumber: number;
  resultLevel: 'بسیار خوب' | 'خوب' | 'میانه' | 'بد' | 'بسیار بد';
  resultCode: 'very-good' | 'good' | 'neutral' | 'bad' | 'very-bad';
  summary: string;
  marriageAdvice: string;
  transactionAdvice: string;
  advice: string;
}

export type CompanionPersona = 'kind-friend' | 'calm-counselor' | 'wise-elder';

export type CompanionMode =
  | 'default'
  | 'night-3am'
  | 'just-listen'
  | 'anger-vent'
  | 'hard-decision'
  | 'after-fight';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  safetyAlert?: boolean;
  agent?: string;
  skillsUsed?: string[];
  suggestedBreathId?: string | null;
  totalTokens?: number;
  latencyMs?: number;
  model?: string;
  createdAt: string;
}

export interface FamilyMoodMember {
  id: string;
  role: 'مادر' | 'پدر' | 'من' | 'خواهر / برادر' | 'همسر';
  mood: MoodId;
  updatedAt: string;
}

export interface VoiceMemoryItem {
  id: string;
  title: string;
  createdAt: string;
  durationSec: number;
  audioDataUrl: string;
}

export interface PrivacySettings {
  localOnlyMode: boolean;
  shareMoodMemory: boolean;
  medicationReminderText: string;
  medicationReminderTime: string;
  medicationTakenDate: string;
}

export interface KonkoorProgress {
  completedDays: number[];
  lastGad7Score: number | null;
  lastGad7Date: string | null;
}

export interface BreathingStats {
  totalSessions: number;
  lastSessionDate: string | null;
}

export interface HafezPoem {
  id: number;
  title: string;
  couplet1: string;
  couplet2: string;
  fallbackReflection: string;
  fallbackQuestion: string;
  fallbackMicroAction: string;
}

export interface BreathingPreset {
  id: string;
  title: string;
  subtitle: string;
  contextTag: string;
  phases: Array<{
    label: string;
    seconds: number;
    instruction: string;
  }>;
  defaultCycles: number;
}

export interface SoundTrack {
  id: 'rain' | 'sea' | 'forest' | 'fire' | 'samovar' | 'bazaar' | 'metro' | 'desert';
  title: string;
  subtitle: string;
  image?: string;
  accentNote: string;
}

export interface AffirmationItem {
  id: string;
  category: string;
  text: string;
}

export interface DiaryEntry {
  id: string;
  title: string;
  body: string;
  mood: MoodId;
  createdAt: string;
}

export type WellnessPlanKind = 'balance' | 'anxiety' | 'mood';

export interface SevenDayPlanState {
  kind: WellnessPlanKind;
  sourceLabel: string;
  severity: string;
  score: number;
  maxScore: number;
  startedAt: string;
  completedDays: number[];
}

export interface MentalHealthTip {
  id: string;
  category: string;
  title: string;
  summary: string;
  practice: string;
  readTime: string;
}

export interface SleepStory {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  recommendedSound: SoundTrack['id'];
  paragraphs: string[];
}

export interface GuidedCourse {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  days: Array<{day: number; title: string; practice: string; durationMin: number}>;
}

export interface CompanionPetState {
  name: string;
  points: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  missedDate: string; // YYYY-MM-DD eligible for repair
  repairsUsedThisMonth: number;
  equippedAccessory: string;
  unlockedAccessories: string[];
  seasonalActions: number;
}

export interface ReminderSettings {
  morningEnabled: boolean;
  morningTime: string;
  breathEnabled: boolean;
  breathIntervalHours: number;
  lastBreathAckAt: string;
  browserPermission: 'default' | 'granted' | 'denied';
}

export interface AppNotice {
  id: string;
  dateLabel: string;
  category: string;
  title: string;
  body: string;
}

export interface SelfDiscoveryQuiz {
  id: string;
  title: string;
  subtitle: string;
  note: string;
  questions: string[];
  results: Array<{
    maxScore: number;
    label: string;
    summary: string;
    nextStep: string;
  }>;
}

export interface SelfDiscoveryResult {
  id: string;
  quizId: string;
  quizTitle: string;
  score: number;
  maxScore: number;
  label: string;
  summary: string;
  nextStep: string;
  createdAt: string;
}

export interface PsychologistProfile {
  id: string;
  name: string;
  title: string;
  licenseCode: string;
  specialty: string;
  experienceYears: number;
  sessionMinutes: number;
  feeLabel: string;
  availableSlots: string[];
  bio: string;
  focusTags: string[];
}

export interface BookingRequest {
  id: string;
  psychologistId: string;
  psychologistName: string;
  specialty: string;
  slot: string;
  mode: 'صوتی' | 'تصویری';
  note: string;
  createdAt: string;
}

export interface RelationshipGuide {
  id: string;
  category: string;
  title: string;
  summary: string;
  signs: string[];
  practice: string;
}

export interface AnonymousQuestion {
  id: string;
  topic: string;
  question: string;
  answer: string;
}
