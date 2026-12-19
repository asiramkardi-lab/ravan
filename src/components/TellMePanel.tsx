import {useState} from 'react';
import {Compass, Sparkles} from 'lucide-react';
import {TELL_ME_PRESETS} from '../data/persianContent';
import type {MoodEntry, PrivacySettings} from '../types';
import {buildMoodMemorySummary} from '../lib/storage';
import {SafetyBanner} from './SafetyBanner';
import {SpeakButton, VoiceDictateButton} from './VoiceControls';

interface TellMePanelProps {
  moods: MoodEntry[];
  privacy: PrivacySettings;
}

interface TellMeResult {
  shortAnswer: string;
  threeSteps: string[];
  reassurance: string;
}

export function TellMePanel({moods, privacy}: TellMePanelProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [safetyAlert, setSafetyAlert] = useState(false);
  const [result, setResult] = useState<TellMeResult | null>(null);

  const ask = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q || loading) return;
    if (customQ) setQuestion(customQ);

    setErrorMsg('');
    setSafetyAlert(false);

    if (privacy.localOnlyMode) {
      setResult({
        shortAnswer: 'الان حالت کاملاً محلی روشن است؛ اما در هر شرایط پرتنش، اولین قدم کاهش سرعت بدن است نه حل فوری همه چیز.',
        threeSteps: [
          'دو نفس عمیق با بازدم طولانی‌تر از دم بکش.',
          'یک لیوان آب بنوش و شانه‌ها را پایین بیاور.',
          'فقط یک قدم کوچک برای همین نیم ساعت پیش رو انتخاب کن.',
        ],
        reassurance: 'لازم نیست همه جواب‌ها را همین حالا بدانی؛ آرام‌تر شدن همیشه شروع درستی است.',
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tell-me', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question: q,
          moodContext: privacy.shareMoodMemory ? buildMoodMemorySummary(moods) : '',
        }),
      });
      const data = (await res.json()) as {
        result?: TellMeResult;
        safetyAlert?: boolean;
        error?: string;
      };
      if (data.safetyAlert) setSafetyAlert(true);
      if (data.result) {
        setResult(data.result);
      } else if (!res.ok) {
        setErrorMsg(data.error || 'الان پاسخی دریافت نشد. تنظیمات دستیار را بررسی کنید یا دوباره تلاش کنید.');
      }
    } catch {
      setErrorMsg('ارتباط با سرویس برقرار نشد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-soft-fade">
      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs text-[#9C7232] dark:text-[#D9BA7C]">
            <Compass className="h-4 w-4" />
            <span>راهنمای فوری در لحظات سردرگمی</span>
          </div>
          <h2 className="font-poetic text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            به من بگو الان چیکار کنم؟
          </h2>
          <p className="text-sm text-[#4F5956] dark:text-[#B2BCB8]">
            یک سؤال کوتاه بپرس تا یک پاسخ شفاف به همراه سه قدم کوچک و آرام بگیری.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TELL_ME_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => void ask(preset)}
              className="min-h-[38px] text-right rounded-xl border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card px-3.5 py-2 text-xs text-[#4F5956] dark:text-[#B2BCB8] hover:border-[#155249] dark:hover:border-[#7CC4B4] cursor-pointer transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="به من بگو..."
          className="w-full rounded-2xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card p-4 text-sm text-[#18211F] dark:text-[#F0ECE4]"
        />

        {safetyAlert && <SafetyBanner compact />}
        {errorMsg && <p className="text-xs text-[#94473A] dark:text-[#E59D90]">{errorMsg}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void ask()}
            disabled={!question.trim() || loading}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{loading ? 'در حال فکر کردن...' : 'به من بگو'}</span>
          </button>
          <VoiceDictateButton
            compact={false}
            label="بپرس با صدا"
            preferLocal={privacy.localOnlyMode}
            onTranscript={(t) => setQuestion((prev) => (prev ? `${prev} ${t}` : t))}
          />
        </div>
      </div>

      <div className="lg:col-span-6">
        {result ? (
          <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#273A35] sanctuary-card p-6 sm:p-8 space-y-5 animate-soft-fade">
            <div className="flex items-start justify-between gap-3">
              <p className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4] leading-[1.85]">
                {result.shortAnswer}
              </p>
              <SpeakButton
                text={`${result.shortAnswer}. ${result.threeSteps.join('. ')}. ${result.reassurance}`}
                label="شنیدن"
              />
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#EFEAE0] dark:border-[#23332F]">
              <p className="text-xs font-semibold text-[#155249] dark:text-[#7CC4B4]">
                سه قدم کوچک همین الان
              </p>
              <ol className="space-y-2 text-sm text-[#394A46] dark:text-[#CBD9D5] list-decimal pr-5">
                {result.threeSteps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>

            <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] pt-3 border-t border-[#EFEAE0] dark:border-[#23332F]">
              {result.reassurance}
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border border-[#E5DDD0] dark:border-[#23332F] bg-[#EFEAE0]/45 dark:bg-[#131E1C] p-8 text-center space-y-2">
            <p className="font-poetic text-2xl text-[#155249] dark:text-[#7CC4B4]">
              وقتی ذهن شلوغ است، یک پاسخ ساده کافی است
            </p>
            <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
              سؤالت را بنویس یا یکی از پیشنهادهای آماده را انتخاب کن.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
