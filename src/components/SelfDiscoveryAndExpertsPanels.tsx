import {useMemo, useState} from 'react';
import {
  Calendar,
  Check,
  Clock,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  COMMUNITY_CHALLENGE_QA,
  PSYCHOLOGISTS,
  RELATIONSHIP_GUIDES,
  SELF_DISCOVERY_QUIZZES,
} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {BookingRequest, SelfDiscoveryResult} from '../types';
import {SpeakButton} from './VoiceControls';

const QUIZ_OPTIONS = [
  {value: 0, label: 'اصلاً'},
  {value: 1, label: 'کمی'},
  {value: 2, label: 'اغلب'},
  {value: 3, label: 'همیشه'},
];

/* -------------------------------------------------------------------------- */
/* 1. SELF-DISCOVERY QUIZZES PANEL                                            */
/* -------------------------------------------------------------------------- */
interface SelfDiscoveryPanelProps {
  results: SelfDiscoveryResult[];
  onSaveResult: (result: SelfDiscoveryResult) => void;
  onDeleteResult: (id: string) => void;
}

export function SelfDiscoveryPanel({
  results,
  onSaveResult,
  onDeleteResult,
}: SelfDiscoveryPanelProps) {
  const [activeQuizId, setActiveQuizId] = useState(SELF_DISCOVERY_QUIZZES[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [latestResult, setLatestResult] = useState<SelfDiscoveryResult | null>(null);

  const quiz = useMemo(
    () => SELF_DISCOVERY_QUIZZES.find((q) => q.id === activeQuizId) || SELF_DISCOVERY_QUIZZES[0],
    [activeQuizId],
  );

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === quiz.questions.length;

  const handleSelectQuiz = (id: string) => {
    setActiveQuizId(id);
    setAnswers({});
    setLatestResult(null);
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    const score = quiz.questions.reduce((acc, _, idx) => acc + (answers[idx] || 0), 0);
    const maxScore = quiz.questions.length * 3;
    const matched =
      quiz.results.find((r) => score <= r.maxScore) || quiz.results[quiz.results.length - 1];
    const record: SelfDiscoveryResult = {
      id: `sd-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      score,
      maxScore,
      label: matched.label,
      summary: matched.summary,
      nextStep: matched.nextStep,
      createdAt: new Date().toISOString(),
    };
    setLatestResult(record);
    onSaveResult(record);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SELF_DISCOVERY_QUIZZES.map((q) => {
          const active = q.id === quiz.id;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => handleSelectQuiz(q.id)}
              className={`rounded-[22px] p-4 text-right space-y-1 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                  : 'sanctuary-card hover:border-[#155249] dark:hover:border-[#7CC4B4]'
              }`}
            >
              <p className="text-sm font-semibold">{q.title}</p>
              <p
                className={`text-xs leading-relaxed ${
                  active ? 'text-[#DCEAE6] dark:text-[#15312C]' : 'text-[#5C6663] dark:text-[#9BA8A4]'
                }`}
              >
                {q.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <section className="sanctuary-card rounded-[28px] p-5 sm:p-7 space-y-6">
        <div className="space-y-1 border-b border-[#E5DDD0] dark:border-[#23332F] pb-4">
          <h2 className="font-poetic text-xl sm:text-2xl text-[#18211F] dark:text-[#F0ECE4]">
            {quiz.title}
          </h2>
          <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">{quiz.note}</p>
        </div>

        <div className="space-y-5">
          {quiz.questions.map((question, idx) => (
            <div key={idx} className="space-y-2.5 pb-4 border-b border-[#EFEAE0] dark:border-[#21302C] last:border-b-0">
              <p className="text-sm text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                {toPersianDigits(idx + 1)}. {question}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {QUIZ_OPTIONS.map((opt) => {
                  const selected = answers[idx] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAnswers((prev) => ({...prev, [idx]: opt.value}))}
                      className={`min-h-[40px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] font-semibold'
                          : 'sanctuary-panel-soft text-[#4D5855] dark:text-[#AFC0BB] hover:border-[#155249] dark:hover:border-[#7CC4B4]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
            پاسخ داده‌شده: {toPersianDigits(answeredCount)} از {toPersianDigits(quiz.questions.length)}
          </p>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="min-h-[44px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2 text-sm font-semibold text-[#FFFCF7] dark:text-[#0C1412] disabled:opacity-40 cursor-pointer hover:bg-[#0F3E37] dark:hover:bg-[#93D0C2] transition-colors"
          >
            دیدن نتیجه خودشناسی
          </button>
        </div>

        {latestResult && latestResult.quizId === quiz.id && (
          <div className="sanctuary-panel-soft rounded-2xl p-5 space-y-2.5 animate-soft-fade">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-poetic text-lg text-[#155249] dark:text-[#7CC4B4]">
                {latestResult.label}
              </p>
              <span className="text-xs text-[#6E7774] dark:text-[#95A6A1] tabular-nums">
                امتیاز: {toPersianDigits(latestResult.score)} از {toPersianDigits(latestResult.maxScore)}
              </span>
            </div>
            <p className="text-sm text-[#283230] dark:text-[#E5E2DC] leading-relaxed">
              {latestResult.summary}
            </p>
            <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C] leading-relaxed">
              پیشنهاد قدم بعدی: {latestResult.nextStep}
            </p>
            <SpeakButton
              text={`${latestResult.label}. ${latestResult.summary}. پیشنهاد قدم بعدی: ${latestResult.nextStep}`}
              label="شنیدن نتیجه"
            />
          </div>
        )}
      </section>

      {results.length > 0 && (
        <section className="sanctuary-panel-soft rounded-[24px] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
            نتایج ذخیره‌شده روی دستگاه
          </h3>
          <div className="divide-y divide-[#DFD6C7] dark:divide-[#263833]">
            {results.map((r) => (
              <div key={r.id} className="py-3 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                    {r.quizTitle} · {r.label}
                  </p>
                  <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
                    {new Date(r.createdAt).toLocaleDateString('fa-IR')} · امتیاز {toPersianDigits(r.score)} از {toPersianDigits(r.maxScore)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteResult(r.id)}
                  aria-label="حذف نتیجه"
                  className="p-2 rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. PSYCHOLOGISTS & CONSULTATION REQUEST PANEL                              */
/* -------------------------------------------------------------------------- */
interface ExpertsPanelProps {
  bookings: BookingRequest[];
  onAddBooking: (booking: BookingRequest) => void;
  onDeleteBooking: (id: string) => void;
}

export function ExpertsPanel({bookings, onAddBooking, onDeleteBooking}: ExpertsPanelProps) {
  const [filter, setFilter] = useState('همه');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [slot, setSlot] = useState('');
  const [mode, setMode] = useState<'صوتی' | 'تصویری'>('صوتی');
  const [note, setNote] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const specialties = ['همه', 'اضطراب و استرس', 'روابط و زوج', 'خواب و آرامش', 'فرسودگی و کار'];
  const visible =
    filter === 'همه'
      ? PSYCHOLOGISTS
      : PSYCHOLOGISTS.filter((p) => p.specialty === filter);

  const handleOpenBooking = (id: string, firstSlot: string) => {
    setSelectedId(id);
    setSlot(firstSlot);
    setNote('');
    setSavedNotice('');
  };

  const handleConfirm = (p: (typeof PSYCHOLOGISTS)[number]) => {
    if (!slot) return;
    onAddBooking({
      id: `bk-${Date.now()}`,
      psychologistId: p.id,
      psychologistName: p.name,
      specialty: p.specialty,
      slot,
      mode,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    });
    setSelectedId(null);
    setSavedNotice(`یادآور درخواست نوبت با ${p.name} برای «${slot}» روی دستگاهت ذخیره شد.`);
    window.setTimeout(() => setSavedNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="sanctuary-panel-soft rounded-2xl p-4 text-xs sm:text-sm text-[#4D5855] dark:text-[#B5C4BF] leading-relaxed">
        گفتگو با متخصص واقعی در شرایط پیچیده جایگزین ندارد. فهرست پایین یک <strong>نمونه نمایشی</strong> از ثبت نوبت است و پرداخت آنلاین ندارد؛ همه یادداشت‌هایت فقط روی دستگاه خودت ذخیره می‌شوند.
      </div>

      {savedNotice && (
        <div className="rounded-2xl bg-[#E2EFEA] dark:bg-[#19302B] text-[#155249] dark:text-[#7CC4B4] px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {specialties.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              filter === s
                ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] font-semibold'
                : 'sanctuary-card text-[#4F5A57] dark:text-[#B2C1BC]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((p) => {
          const isOpen = selectedId === p.id;
          return (
            <article key={p.id} className="sanctuary-card rounded-[26px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="font-poetic text-xl text-[#18211F] dark:text-[#F0ECE4]">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">{p.title}</p>
                  </div>
                  <UserCheck className="h-5 w-5 text-[#155249] dark:text-[#7CC4B4] shrink-0" />
                </div>
                <p className="text-xs sm:text-[13px] text-[#4E5956] dark:text-[#A9B7B3] leading-relaxed">
                  {p.bio}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C6663] dark:text-[#9BA8A4] tabular-nums">
                  <span>سابقه: {toPersianDigits(p.experienceYears)} سال</span>
                  <span>مدت جلسه: {toPersianDigits(p.sessionMinutes)} دقیقه</span>
                  <span>هزینه حدودی: {p.feeLabel}</span>
                </div>
              </div>

              {!isOpen ? (
                <button
                  type="button"
                  onClick={() => handleOpenBooking(p.id, p.availableSlots[0])}
                  className="w-full min-h-[42px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] text-xs sm:text-sm font-semibold cursor-pointer hover:bg-[#0F3E37] dark:hover:bg-[#93D0C2] transition-colors"
                >
                  ثبت درخواست نوبت نمایشی
                </button>
              ) : (
                <div className="pt-4 border-t border-[#E5DDD0] dark:border-[#23332F] space-y-3">
                  <p className="text-xs font-medium text-[#18211F] dark:text-[#F0ECE4]">
                    انتخاب زمان پیشنهادی:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.availableSlots.map((sl) => (
                      <button
                        key={sl}
                        type="button"
                        onClick={() => setSlot(sl)}
                        className={`min-h-[34px] rounded-xl px-3 text-xs cursor-pointer ${
                          slot === sl
                            ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] font-semibold'
                            : 'sanctuary-panel-soft text-[#4D5855] dark:text-[#B5C4BF]'
                        }`}
                      >
                        {sl}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['صوتی', 'تصویری'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`min-h-[36px] rounded-xl text-xs font-medium cursor-pointer ${
                          mode === m
                            ? 'bg-[#9C7232] dark:bg-[#D9BA7C] text-[#FFFCF7] dark:text-[#1A160E]'
                            : 'sanctuary-panel-soft text-[#4D5855] dark:text-[#B5C4BF]'
                        }`}
                      >
                        جلسه {m}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="اگر موضوع کوتاهی دوست داری برای یادآوری بنویس (اختیاری)..."
                    className="w-full rounded-xl border border-[#D9CFBE] dark:border-[#2A3D38] bg-[#F7F4EE] dark:bg-[#0F1716] px-3 py-2 text-xs text-[#18211F] dark:text-[#F0ECE4]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirm(p)}
                      className="flex-1 min-h-[40px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] text-xs font-semibold cursor-pointer"
                    >
                      ذخیره یادآور نوبت
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className="min-h-[40px] rounded-full border border-[#CFC5B4] dark:border-[#2C403A] px-4 text-xs text-[#56605D] dark:text-[#9BA8A4] cursor-pointer"
                    >
                      انصراف
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {bookings.length > 0 && (
        <section className="sanctuary-panel-soft rounded-[24px] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
            <span>یادآورهای نوبت ذخیره‌شده</span>
          </h3>
          <div className="divide-y divide-[#DFD6C7] dark:divide-[#263833]">
            {bookings.map((b) => (
              <div key={b.id} className="py-3 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                    {b.psychologistName} · جلسه {b.mode}
                  </p>
                  <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    <span>{b.slot}</span>
                  </p>
                  {b.note && (
                    <p className="text-xs text-[#6E7774] dark:text-[#90A09B]">{b.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteBooking(b.id)}
                  aria-label="حذف یادآور نوبت"
                  className="p-2 rounded-lg text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. RELATIONSHIPS, FAMILY & ANONYMOUS Q&A PANEL                             */
/* -------------------------------------------------------------------------- */
export function RelationshipsAndQaPanel() {
  const [openGuideId, setOpenGuideId] = useState(RELATIONSHIP_GUIDES[0].id);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-poetic text-xl sm:text-2xl text-[#18211F] dark:text-[#F0ECE4] flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-[#155249] dark:text-[#7CC4B4]" />
            <span>راهنمای کوتاه روابط و خانواده</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
            نکته‌های ساده و کاربردی برای گفتگوی آرام‌تر، نه گفتن و مراقبت از دل خودت.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2.5">
            {RELATIONSHIP_GUIDES.map((g) => {
              const active = g.id === openGuideId;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setOpenGuideId(g.id)}
                  className={`w-full rounded-2xl p-4 text-right space-y-0.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412]'
                      : 'sanctuary-card hover:border-[#155249] dark:hover:border-[#7CC4B4]'
                  }`}
                >
                  <p
                    className={`text-[11px] ${
                      active ? 'text-[#E7D3A3] dark:text-[#1D3E38]' : 'text-[#9C7232] dark:text-[#D9BA7C]'
                    }`}
                  >
                    {g.category}
                  </p>
                  <p className="text-sm font-semibold">{g.title}</p>
                </button>
              );
            })}
          </div>

          {(() => {
            const guide =
              RELATIONSHIP_GUIDES.find((g) => g.id === openGuideId) || RELATIONSHIP_GUIDES[0];
            return (
              <article className="lg:col-span-7 sanctuary-card rounded-[28px] p-6 space-y-5">
                <div className="space-y-2 border-b border-[#E5DDD0] dark:border-[#23332F] pb-4">
                  <p className="text-xs text-[#9C7232] dark:text-[#D9BA7C]">{guide.category}</p>
                  <h3 className="font-poetic text-xl sm:text-2xl text-[#18211F] dark:text-[#F0ECE4]">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-[#4E5956] dark:text-[#B2C1BC] leading-relaxed">
                    {guide.summary}
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-[#283230] dark:text-[#E5E2DC]">
                  {guide.signs.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Sparkles className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4] mt-1 shrink-0" />
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>

                <div className="sanctuary-panel-soft rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#9C7232] dark:text-[#D9BA7C]">
                    تمرین کوچک امروز
                  </p>
                  <p className="text-sm text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                    {guide.practice}
                  </p>
                  <SpeakButton
                    text={`${guide.title}. ${guide.summary}. تمرین کوچک امروز: ${guide.practice}`}
                    label="شنیدن راهنما"
                  />
                </div>
              </article>
            );
          })()}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-poetic text-xl sm:text-2xl text-[#18211F] dark:text-[#F0ECE4] flex items-center gap-2">
            <Users className="h-5 w-5 text-[#9C7232] dark:text-[#D9BA7C]" />
            <span>پرسش و پاسخ‌های پرتکرار و ناشناس</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
            سؤال‌هایی که خیلی از ما در تنهایی به آن‌ها فکر می‌کنیم.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMMUNITY_CHALLENGE_QA.map((item) => (
            <article key={item.id} className="sanctuary-card rounded-[24px] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#9C7232] dark:text-[#D9BA7C]">
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{item.topic}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4] leading-relaxed">
                «{item.question}»
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4E5956] dark:text-[#A9B7B3] leading-relaxed">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
