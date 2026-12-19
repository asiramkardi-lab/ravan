import {PhoneCall} from 'lucide-react';
import {CRISIS_HOTLINES} from '../data/persianContent';

interface SafetyBannerProps {
  compact?: boolean;
}

export function SafetyBanner({compact = false}: SafetyBannerProps) {
  return (
    <div
      role="alert"
      className={`rounded-2xl border border-[#D8B4AA] dark:border-[#6A443B] bg-[#FBF2EF] dark:bg-[#261916] ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFDDD7] dark:bg-[#3A241F] text-[#8C4A3E] dark:text-[#E59E90]">
          <PhoneCall className="h-5 w-5" />
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <h4 className="text-sm font-semibold text-[#5E2E26] dark:text-[#F0C5BC]">
              در این لحظه، یک همراه انسانی کنارت امن‌تر است
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-[#6E4037] dark:text-[#DEC0B9] leading-relaxed">
              نَفَس برای آرامش روزانه طراحی شده و در لحظات بحرانی جایگزین متخصص نیست. می‌توانی همین حالا رایگان و محرمانه با یکی از خطوط زیر تماس بگیری.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CRISIS_HOTLINES.map((line) => (
              <div
                key={line.number}
                className="rounded-xl border border-[#E6CEC7] dark:border-[#4B312B] bg-white/80 dark:bg-[#1B1210]/70 px-3.5 py-2.5"
              >
                <div className="text-lg font-bold text-[#8C4A3E] dark:text-[#E8A496] tabular-nums">
                  {line.number}
                </div>
                <div className="text-xs font-medium text-[#3F231E] dark:text-[#EFD9D4]">
                  {line.title}
                </div>
                <div className="text-[11px] text-[#7A544C] dark:text-[#C4A59F]">{line.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
