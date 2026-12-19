import {useRef, useState} from 'react';
import {Download, ShieldCheck, Trash2, Upload, X} from 'lucide-react';
import {
  clearAllLocalData,
  exportAllLocalData,
  getStorageAudit,
  importAllLocalData,
  toPersianDigits,
} from '../lib/storage';
import type {PrivacySettings} from '../types';

interface PrivacyCenterModalProps {
  open: boolean;
  onClose: () => void;
  privacy: PrivacySettings;
  onUpdatePrivacy: (next: PrivacySettings) => void;
  onDataCleared: () => void;
  onDataRestored?: () => void;
}

export function PrivacyCenterModal({
  open,
  onClose,
  privacy,
  onUpdatePrivacy,
  onDataCleared,
  onDataRestored,
}: PrivacyCenterModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const audit = getStorageAudit();
  const totalKb = (audit.totalBytes / 1024).toFixed(1);

  const handleExport = () => {
    const json = exportAllLocalData();
    const blob = new Blob([json], {type: 'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nafas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusMessage('نسخه پشتیبان روی دستگاهت ذخیره شد.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importAllLocalData(text);
      if (!result.ok) {
        setStatusMessage(result.error || 'بازیابی انجام نشد.');
        return;
      }
      setStatusMessage(`${toPersianDigits(result.restoredKeys)} بخش از نسخه پشتیبان بازیابی شد.`);
      onDataRestored?.();
    } catch {
      setStatusMessage('خواندن فایل انتخاب‌شده ناموفق بود.');
    }
  };

  const handleConfirmClear = () => {
    clearAllLocalData();
    setConfirmClear(false);
    setStatusMessage('همه داده‌های محلی با موفقیت پاک شدند.');
    onDataCleared();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl sanctuary-card border border-[#E5DDD0] dark:border-[#273A35] p-6 sm:p-8 space-y-6 animate-soft-fade">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E2EFEA] dark:bg-[#1A322C] text-[#155249] dark:text-[#7CC4B4]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="privacy-modal-title"
                className="text-lg font-bold text-[#18211F] dark:text-[#F0ECE4]"
              >
                مدیریت داده‌ها و حریم خصوصی
              </h2>
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                همه نوشته‌ها و ثبت‌های تو فقط روی دستگاه خودت ذخیره می‌شوند.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#EFEAE0] dark:hover:bg-[#1F2F2C] text-[#4F5956] dark:text-[#A6B1AD] cursor-pointer"
            aria-label="بستن"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Privacy toggles */}
        <div className="divide-y divide-[#E4ECE6] dark:divide-[#21312E] border-y border-[#E4ECE6] dark:border-[#21312E]">
          <label className="flex items-center justify-between gap-4 py-4 cursor-pointer">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                کار بدون اینترنت (فقط روی دستگاه)
              </p>
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                با روشن کردن این گزینه، هیچ پیامی به اینترنت فرستاده نمی‌شود و بخش‌های تنفس، صدا، دفترچه، تعارف‌ها و فال حافظ روی همین دستگاه کار می‌کنند.
              </p>
            </div>
            <input
              type="checkbox"
              checked={privacy.localOnlyMode}
              onChange={(e) =>
                onUpdatePrivacy({...privacy, localOnlyMode: e.target.checked})
              }
              className="h-5 w-5 accent-[#155249] dark:accent-[#7CC4B4] shrink-0 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-4 cursor-pointer">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                حافظه حال‌های اخیر در همراه هوشمند
              </p>
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                اجازه می‌دهد هنگام گفتگو با همراه هوشمند، خلاصه ۶ ثبت حال اخیرت برای پاسخ‌های شخصی‌تر در همان لحظه ارسال شود (چیزی روی سرور ذخیره نمی‌شود).
              </p>
            </div>
            <input
              type="checkbox"
              checked={privacy.shareMoodMemory}
              disabled={privacy.localOnlyMode}
              onChange={(e) =>
                onUpdatePrivacy({...privacy, shareMoodMemory: e.target.checked})
              }
              className="h-5 w-5 accent-[#155249] dark:accent-[#7CC4B4] shrink-0 cursor-pointer disabled:opacity-40"
            />
          </label>
        </div>

        {/* Local storage inventory table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              چیزهایی که روی دستگاهت ذخیره شده
            </h3>
            <span className="text-xs text-[#56605D] dark:text-[#9BA8A4] tabular-nums">
              حجم کل: {toPersianDigits(totalKb)} کیلوبایت
            </span>
          </div>

          {audit.rows.length === 0 ? (
            <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-4">
              هنوز هیچ داده‌ای روی این دستگاه ذخیره نشده است.
            </p>
          ) : (
            <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] border-t border-[#EFEAE0] dark:border-[#23332F]">
              {audit.rows.map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-sm"
                >
                  <span className="text-[#18211F] dark:text-[#F0ECE4]">{row.label}</span>
                  <span className="text-[#56605D] dark:text-[#9BA8A4] tabular-nums whitespace-nowrap">
                    {row.countText} · {toPersianDigits((row.bytes / 1024).toFixed(1))} کیلوبایت
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {statusMessage && (
          <p className="text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
            {statusMessage}
          </p>
        )}

        {/* Export, Restore & Wipe actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4ECE6] dark:border-[#21312E]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2 text-xs sm:text-sm font-medium text-[#18211F] dark:text-[#F0ECE4] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A27] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>ذخیره نسخه پشتیبان</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2 text-xs sm:text-sm font-medium text-[#18211F] dark:text-[#F0ECE4] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A27] cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>برگرداندن نسخه پشتیبان</span>
            </button>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>پاک کردن همه داده‌ها</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#94473A] dark:text-[#E59D90]">مطمئنی؟</span>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[38px] rounded-xl bg-[#94473A] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
              >
                بله، پاک کن
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[38px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-3 py-1.5 text-xs text-[#4F5956] dark:text-[#A6B1AD] cursor-pointer"
              >
                انصراف
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
