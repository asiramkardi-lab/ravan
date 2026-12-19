import {tool} from '@langchain/core/tools';
import {z} from 'zod';

/**
 * Custom LangChain domain skills (tools) for Nafas multi-agent graph.
 */
export const suggestBreathingTool = tool(
  async ({state}) => {
    const map: Record<string, {id: string; title: string; reason: string}> = {
      anxiety: {
        id: '4-7-8',
        title: 'تنفس ۴-۷-۸',
        reason: 'برای پایین آوردن سریع ضربان قلب و تنش عصبی',
      },
      focus: {
        id: 'box-konkoor',
        title: 'تنفس مربعی تمرکز',
        reason: 'برای بازیابی تمرکز قبل از مطالعه یا تصمیم‌گیری',
      },
      sleep: {
        id: 'sleep-soft',
        title: 'آرام‌سازی قبل از خواب',
        reason: 'برای سبک شدن در ساعت ۳ صبح و آمادگی برای خواب',
      },
      commute: {
        id: 'commute-open',
        title: 'تنفس با چشم باز',
        reason: 'قابل انجام در مترو، صف و پشت ترافیک',
      },
    };
    const chosen = map[state] || map.anxiety;
    return JSON.stringify(chosen);
  },
  {
    name: 'suggest_breathing_exercise',
    description: 'پیشنهاد تمرین تنفس متناسب با وضعیت لحظه‌ای کاربر',
    schema: z.object({
      state: z.enum(['anxiety', 'focus', 'sleep', 'commute']),
    }),
  }
);

export const recallMoodSummaryTool = tool(
  async ({moodSummary}) => {
    if (!moodSummary || !moodSummary.trim()) {
      return 'هنوز ثبت حال جدیدی برای یادآوری ارسال نشده است.';
    }
    return `خلاصه حال‌های اخیر کاربر:\n${moodSummary}`;
  },
  {
    name: 'recall_user_mood_memory',
    description: 'بازیابی خلاصه ثبت‌های حال اخیر کاربر از حافظه محلی دستگاه',
    schema: z.object({
      moodSummary: z.string(),
    }),
  }
);

export const controlCircleTool = tool(
  async ({situation}) => {
    return JSON.stringify({
      outsideControl: `رفتار، نظر یا واکنش فوری دیگران درباره «${situation.slice(0, 60)}»`,
      insideControl: 'تنفس آرام، لحن انتخابی تو، زمان‌بندی پاسخ و حفظ مرز شخصیت',
    });
  },
  {
    name: 'check_control_circle',
    description: 'تفکیک مسائل خارج از کنترل از قدم‌های قابل کنترل پس از تنش یا درگیری',
    schema: z.object({
      situation: z.string(),
    }),
  }
);

export const NAFAS_DOMAIN_TOOLS = [
  suggestBreathingTool,
  recallMoodSummaryTool,
  controlCircleTool,
];

export const CRISIS_KEYWORDS = [
  'خودکشی',
  'خودمو بکشم',
  'خودم را بکشم',
  'می‌خوام بمیرم',
  'میخوام بمیرم',
  'کاش بمیرم',
  'به خودم آسیب',
  'خودزنی',
  'دیگه نمی‌خوام زندگی',
  'دیگه نمیخوام زندگی',
  'پایان زندگی',
  'قرص بخورم بمیرم',
  'رگمو بزنم',
];

export function containsCrisisSignal(text: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\u200c/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => normalized.includes(kw.replace(/\u200c/g, ' ')));
}
