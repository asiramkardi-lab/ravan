import {Moon, ShieldCheck, Sun} from 'lucide-react';
import {toPersianDigits} from '../lib/storage';

interface FooterProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenPrivacy: () => void;
  localOnlyMode: boolean;
}

export function Footer({isDark, onToggleTheme, onOpenPrivacy, localOnlyMode}: FooterProps) {
  return (
    <footer className="mt-14 border-t border-[#E5DDD0] dark:border-[#23332F] bg-[#EFEAE0]/65 dark:bg-[#0F1816]/80 pb-28 md:pb-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="font-poetic text-2xl font-bold text-[#155249] dark:text-[#7CC4B4]">
              نَفَس
            </p>
            <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-[1.9]">
              پناهگاهی آرام و بدون تبلیغات برای مراقبت روزمره از ذهن و احساس. نَفَس جایگزین پزشک، روان‌درمانگر یا خدمات اورژانس نیست؛ در لحظات بحرانی با صدای مشاور بهزیستی ({toPersianDigits(1480)}) یا اورژانس اجتماعی ({toPersianDigits(123)}) تماس بگیرید.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="sanctuary-card inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[#155249] dark:text-[#7CC4B4]" />
              <span>شفافیت داده‌ها</span>
              <span className="text-[#56605D] dark:text-[#9BA8A4]">
                · {localOnlyMode ? 'کاملاً محلی' : 'حریم خصوصی فعال'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="sanctuary-card inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="تغییر حالت روز و شب"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-[#D9BA7C]" />
                  <span>حالت روز</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#155249]" />
                  <span>حالت شب</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
