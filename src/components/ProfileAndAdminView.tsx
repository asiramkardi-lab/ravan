import {useEffect, useState} from 'react';
import {
  Check,
  Download,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {toPersianDigits} from '../lib/storage';

type AgentId = 'companion' | 'cbt_coach' | 'taarof_coach' | 'hafez_guide';

interface AgentCfg {
  id: AgentId;
  name: string;
  role: string;
  enabled: boolean;
  temperature: number;
  systemPrompt: string;
}

interface SkillCfg {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

interface RuntimeConfig {
  llm: {
    providerName: string;
    baseURL: string;
    model: string;
    temperature: number;
    maxTokens: number;
    costPer1kInputUsd: number;
    costPer1kOutputUsd: number;
    useEnvBaseUrl: boolean;
  };
  voice: {
    sttEnabled: boolean;
    sttModel: string;
    sttEngineLabel: string;
    sttLanguage: string;
    ttsEnabled: boolean;
    ttsModel: string;
    ttsEngineLabel: string;
    ttsVoice: string;
    ttsSpeed: number;
    autoSpeakReplies: boolean;
  };
  agents: Record<AgentId, AgentCfg>;
  skills: SkillCfg[];
  updatedAt: string;
}

interface EnvStatus {
  llmConfigured: boolean;
  llmEnvHost: string;
  llmEnvModel: string;
  sttServerConfigured: boolean;
  ttsServerConfigured: boolean;
  sttModelEnv: string;
  ttsModelEnv: string;
}

interface UsageSummary {
  totals: {
    totalRequests: number;
    totalPromptTokens: number;
    totalCompletionTokens: number;
    totalTokens: number;
    totalCostUsd: number;
    avgLatencyMs: number;
    errorCount: number;
    safetyIntercepts: number;
    sttCalls: number;
    ttsCalls: number;
    ttsChars: number;
  };
  byAgent: Array<{agent: string; requests: number; tokens: number; avgLatencyMs: number}>;
  byModel: Array<{model: string; requests: number; tokens: number; costUsd: number}>;
  daily: Array<{date: string; tokens: number; requests: number}>;
  recent: Array<{
    id: string;
    timestamp: string;
    endpoint: string;
    agent: string;
    skillsUsed: string[];
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    estimated: boolean;
    latencyMs: number;
    estimatedCostUsd: number;
    status: string;
    errorCode?: string;
  }>;
}

const PROVIDER_PRESETS = [
  {label: 'OpenAI', name: 'OpenAI', baseURL: 'https://api.openai.com/v1', model: 'gpt-4.1-mini'},
  {label: 'OpenRouter', name: 'OpenRouter', baseURL: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4.1-mini'},
  {label: 'Groq', name: 'Groq', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile'},
  {label: 'DeepSeek', name: 'DeepSeek', baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat'},
];

const AGENT_LABELS: Record<string, string> = {
  companion: 'همراه همدل',
  cbt_coach: 'مربی بازنگری افکار و تصمیم',
  taarof_coach: 'مشاور تعارف',
  hafez_guide: 'راهنمای حافظ',
  safety_guard: 'مراقب ایمنی بحران',
  voice_stt: 'تبدیل صدا به متن',
  voice_tts: 'تبدیل متن به صدا',
};

interface ServiceHealthItem {
  name: string;
  label: string;
  ok: boolean;
  mode?: string;
}

export function ProfileAndAdminView() {
  const [subTab, setSubTab] = useState<'usage' | 'models'>('usage');
  const [config, setConfig] = useState<RuntimeConfig | null>(null);
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [serviceHealth, setServiceHealth] = useState<{
    mode: string;
    services: ServiceHealthItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmClearLog, setConfirmClearLog] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [cfgRes, useRes, healthRes] = await Promise.all([
        fetch('/api/admin/config'),
        fetch('/api/usage'),
        fetch('/api/health').catch(() => null),
      ]);
      const cfgData = (await cfgRes.json()) as {config?: RuntimeConfig; envStatus?: EnvStatus};
      const useData = (await useRes.json()) as {summary?: UsageSummary; envStatus?: EnvStatus};
      if (cfgData.config) setConfig(cfgData.config);
      if (cfgData.envStatus) setEnvStatus(cfgData.envStatus);
      if (useData.summary) setUsage(useData.summary);
      if (healthRes && healthRes.ok) {
        const hData = (await healthRes.json()) as {
          mode?: string;
          services?: Record<string, {status?: string; ok?: boolean}>;
        };
        const mapLabel: Record<string, string> = {
          gateway: 'درگاه اصلی سامانه',
          agent: 'بخش گفتگوی هوشمند',
          voice: 'بخش صوت و خوانش',
          analytics: 'بخش آمار و تنظیمات',
        };
        const rows: ServiceHealthItem[] = [
          {name: 'gateway', label: mapLabel.gateway, ok: true},
          ...Object.entries(hData.services || {}).map(([key, val]) => ({
            name: key,
            label: mapLabel[key] || key,
            ok: Boolean(val?.ok ?? val?.status === 'ok'),
          })),
        ];
        setServiceHealth({mode: hData.mode || 'in-process', services: rows});
      }
    } catch {
      setErrorMsg('بارگذاری اطلاعات پنل انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleSaveConfig = async () => {
    if (!config || saving) return;
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(config),
      });
      const data = (await res.json()) as {
        config?: RuntimeConfig;
        envStatus?: EnvStatus;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || 'ذخیره تنظیمات ناموفق بود.');
        return;
      }
      if (data.config) setConfig(data.config);
      if (data.envStatus) setEnvStatus(data.envStatus);
      setFeedback('تنظیمات مدل، ایجنت‌ها و صوت ذخیره شد.');
      window.setTimeout(() => setFeedback(''), 3000);
    } catch {
      setErrorMsg('خطا در ذخیره تنظیمات.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetConfig = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/config/reset', {method: 'POST'});
      const data = (await res.json()) as {config?: RuntimeConfig; envStatus?: EnvStatus};
      if (data.config) setConfig(data.config);
      if (data.envStatus) setEnvStatus(data.envStatus);
      setFeedback('تنظیمات به مقادیر پیش‌فرض فایل .env برگردانده شد.');
    } catch {
      setErrorMsg('خطا در بازگردانی تنظیمات.');
    } finally {
      setSaving(false);
    }
  };

  const handleClearLogs = async () => {
    await fetch('/api/usage', {method: 'DELETE'});
    setConfirmClearLog(false);
    await loadAll();
  };

  const handleExportLogs = () => {
    if (!usage) return;
    const blob = new Blob([JSON.stringify(usage, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nafas-usage-log-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const maxDailyTokens = Math.max(1, ...(usage?.daily.map((d) => d.tokens) || [1]));

  return (
    <div className="space-y-10 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
        <div className="space-y-2">
          <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
            گزارش شفاف مصرف · تنظیم دستیارهای تخصصی و صدا
          </p>
          <h1 className="font-poetic text-3xl sm:text-4xl font-bold text-[#18211F] dark:text-[#F4F0E8]">
            گزارش مصرف و تنظیمات دستیار
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#14201E] border border-[#E5DDD0] dark:border-[#243631] self-start">
          <button
            type="button"
            onClick={() => setSubTab('usage')}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'usage'
                ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                : 'text-[#56605D] dark:text-[#9BA8A4]'
            }`}
          >
            گزارش مصرف
          </button>
          <button
            type="button"
            onClick={() => setSubTab('models')}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'models'
                ? 'bg-[#FFFCF7] dark:bg-[#1B312C] text-[#155249] dark:text-[#7CC4B4] shadow-sm'
                : 'text-[#56605D] dark:text-[#9BA8A4]'
            }`}
          >
            تنظیمات دستیار و صدا
          </button>
        </div>
      </div>

      {/* Environment readiness summary strip */}
      {envStatus && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 pb-6 text-xs sm:text-sm">
          <div className="space-y-1">
            <p className="text-[#56605D] dark:text-[#9BA8A4]">کلید اتصال هوش مصنوعی روی سرور</p>
            <p className={`font-semibold ${envStatus.llmConfigured ? 'text-[#155249] dark:text-[#7CC4B4]' : 'text-[#94473A] dark:text-[#E59D90]'}`}>
              {envStatus.llmConfigured
                ? `متصل (${envStatus.llmEnvHost})`
                : 'تنظیم نشده — کلید را در فایل تنظیمات سرور قرار دهید'}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[#56605D] dark:text-[#9BA8A4]">تبدیل صدا به متن</p>
            <p className="font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              {envStatus.sttServerConfigured
                ? `سرور صوتی فعال (${envStatus.sttModelEnv})`
                : 'پیش‌فرض: تشخیص گفتار داخلی مرورگر'}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[#56605D] dark:text-[#9BA8A4]">تبدیل متن به صدا</p>
            <p className="font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              {envStatus.ttsServerConfigured
                ? `سرور خوانش فعال (${envStatus.ttsModelEnv})`
                : 'پیش‌فرض: صدای فارسی داخلی مرورگر'}
            </p>
          </div>
        </div>
      )}

      {/* Microservice Architecture Health Strip */}
      {serviceHealth && (
        <div className="border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 pb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              وضعیت بخش‌های مختلف سامانه
            </p>
            <span className="text-[#56605D] dark:text-[#9BA8A4]">
              حالت اجرا: {serviceHealth.mode === 'proxy' ? 'سرویس‌های جداگانه' : 'یکپارچه'}
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {serviceHealth.services.map((svc) => (
              <div key={svc.name} className="space-y-0.5">
                <p className="text-[#56605D] dark:text-[#9BA8A4]">
                  {svc.label}
                </p>
                <p
                  className={`font-semibold ${
                    svc.ok
                      ? 'text-[#155249] dark:text-[#7CC4B4]'
                      : 'text-[#94473A] dark:text-[#E59D90]'
                  }`}
                >
                  {svc.ok ? 'آماده و فعال' : 'در دسترس نیست'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-xl border border-[#D8B4AA] bg-[#FBF2EF] dark:bg-[#261916] px-4 py-3 text-xs sm:text-sm text-[#94473A] dark:text-[#E59D90]">
          {errorMsg}
        </p>
      )}

      {loading && (
        <p className="text-sm text-[#56605D] dark:text-[#9BA8A4]">در حال دریافت اطلاعات...</p>
      )}

      {/* TAB 1: DETAILED USAGE LOG */}
      {!loading && subTab === 'usage' && usage && (
        <div className="space-y-10">
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 pb-8">
            <div className="space-y-1">
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">کل درخواست‌ها</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F0ECE4] tabular-nums">
                {toPersianDigits(usage.totals.totalRequests)}
              </p>
              <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                {toPersianDigits(usage.totals.errorCount)} خطا · {toPersianDigits(usage.totals.safetyIntercepts)} پایش ایمنی
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">مجموع توکن‌ها</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                {toPersianDigits(usage.totals.totalTokens)}
              </p>
              <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                ورودی {toPersianDigits(usage.totals.totalPromptTokens)} · خروجی {toPersianDigits(usage.totals.totalCompletionTokens)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">میانگین زمان پاسخ</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#18211F] dark:text-[#F0ECE4] tabular-nums">
                {toPersianDigits((usage.totals.avgLatencyMs / 1000).toFixed(1))}{' '}
                <span className="text-sm font-normal">ثانیه</span>
              </p>
              <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                شنیدن صدا: {toPersianDigits(usage.totals.sttCalls)} · خوانش متن: {toPersianDigits(usage.totals.ttsCalls)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">هزینه تخمینی</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#9C7232] dark:text-[#D9BA7C] tabular-nums" dir="ltr">
                ${usage.totals.totalCostUsd.toFixed(4)}
              </p>
              <p className="text-[11px] text-[#6E7774] dark:text-[#889692]">
                بر اساس تعرفه پنل مدیریت مدل
              </p>
            </div>
          </div>

          {/* 7-day trend + Breakdown by Agent */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                مصرف توکن در ۷ روز اخیر
              </h2>
              <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
                {usage.daily.map((d) => {
                  const pct = Math.max(4, Math.round((d.tokens / maxDailyTokens) * 100));
                  const label = new Date(d.date).toLocaleDateString('fa-IR', {
                    month: 'numeric',
                    day: 'numeric',
                  });
                  return (
                    <div key={d.date} className="flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                        {d.tokens > 0 ? toPersianDigits(d.tokens) : ''}
                      </span>
                      <div
                        style={{height: `${d.tokens > 0 ? pct : 3}%`}}
                        className={`w-full max-w-[36px] rounded-t-lg transition-all ${
                          d.tokens > 0
                            ? 'bg-[#155249] dark:bg-[#7CC4B4]'
                            : 'bg-[#E2EBE5] dark:bg-[#1D2B28]'
                        }`}
                      />
                      <span className="text-[10px] text-[#56605D] dark:text-[#9BA8A4] tabular-nums pb-2">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                تفکیک مصرف بر اساس راهنما
              </h2>
              {usage.byAgent.length === 0 ? (
                <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                  هنوز درخواستی ثبت نشده است.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEAE0] dark:divide-[#23332F] border-y border-[#EFEAE0] dark:border-[#23332F]">
                  {usage.byAgent.map((a) => (
                    <div key={a.agent} className="py-3 flex items-center justify-between text-xs sm:text-sm">
                      <div>
                        <p className="font-medium text-[#18211F] dark:text-[#F0ECE4]">
                          {AGENT_LABELS[a.agent] || a.agent}
                        </p>
                        <p className="text-[11px] text-[#6E7774] dark:text-[#889692] tabular-nums">
                          {toPersianDigits(a.requests)} درخواست · میانگین {toPersianDigits((a.avgLatencyMs / 1000).toFixed(1))} ثانیه
                        </p>
                      </div>
                      <span className="font-semibold text-[#155249] dark:text-[#7CC4B4] tabular-nums">
                        {toPersianDigits(a.tokens)} توکن
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Detailed Log Table */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                لاگ دقیق درخواست‌ها
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadAll()}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-3 py-1.5 text-xs text-[#18211F] dark:text-[#F0ECE4] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>بروزرسانی</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportLogs}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-3 py-1.5 text-xs text-[#18211F] dark:text-[#F0ECE4] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>دریافت گزارش</span>
                </button>
                {!confirmClearLog ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearLog(true)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs text-[#94473A] dark:text-[#E59D90] hover:bg-[#F7E9E5] dark:hover:bg-[#32201C] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>پاک کردن لاگ</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleClearLogs()}
                      className="min-h-[34px] rounded-lg bg-[#94473A] px-2.5 text-xs text-white cursor-pointer"
                    >
                      تأیید
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearLog(false)}
                      className="min-h-[34px] rounded-lg border border-[#D5C9B6] px-2 text-xs cursor-pointer"
                    >
                      لغو
                    </button>
                  </div>
                )}
              </div>
            </div>

            {usage.recent.length === 0 ? (
              <p className="text-sm text-[#56605D] dark:text-[#9BA8A4] py-6">
                پس از اولین گفتگو با همراه هوشمند یا ابزارهای تحلیلی، جزئیات کامل توکن، زمان پاسخ و اسکیل‌های استفاده‌شده اینجا ثبت می‌شود.
              </p>
            ) : (
              <div className="overflow-x-auto border-y border-[#E5DDD0] dark:border-[#23332F]">
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 text-[#56605D] dark:text-[#9BA8A4]">
                    <tr>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">زمان</th>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">راهنما</th>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">مدل</th>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">ورودی / خروجی</th>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">تأخیر</th>
                      <th className="py-3 px-3 font-medium whitespace-nowrap">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#23332F]">
                    {usage.recent.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3 px-3 whitespace-nowrap tabular-nums text-[#56605D] dark:text-[#9BA8A4]">
                          {new Date(row.timestamp).toLocaleTimeString('fa-IR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 px-3 font-medium text-[#18211F] dark:text-[#F0ECE4] whitespace-nowrap">
                          {AGENT_LABELS[row.agent] || row.agent}
                        </td>
                        <td className="py-3 px-3 text-[#4F5956] dark:text-[#B2BCB8] whitespace-nowrap" dir="ltr">
                          {row.model}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap tabular-nums text-[#18211F] dark:text-[#F0ECE4]">
                          {toPersianDigits(row.promptTokens)} / {toPersianDigits(row.completionTokens)}
                          {row.estimated && ' (تخمینی)'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap tabular-nums text-[#56605D] dark:text-[#9BA8A4]">
                          {toPersianDigits((row.latencyMs / 1000).toFixed(1))} ثانیه
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={
                              row.status === 'ok'
                                ? 'text-[#155249] dark:text-[#7CC4B4]'
                                : row.status === 'safety_intercept'
                                  ? 'text-[#9C7232] dark:text-[#D9BA7C]'
                                  : 'text-[#94473A] dark:text-[#E59D90]'
                            }
                          >
                            {row.status === 'ok'
                              ? 'موفق'
                              : row.status === 'safety_intercept'
                                ? 'پایش ایمنی'
                                : `خطا (${row.errorCode || 'نامشخص'})`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MODEL, AGENTS, SKILLS & VOICE MANAGEMENT */}
      {!loading && subTab === 'models' && config && (
        <div className="space-y-10">
          {/* OpenAI-Compatible Provider */}
          <section className="space-y-5 pb-8 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                تنظیمات سرویس هوش مصنوعی
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4]">
                کلید دسترسی فقط روی سرور نگهداری می‌شود و هرگز در این صفحه دریافت یا نمایش داده نمی‌شود.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROVIDER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      llm: {
                        ...config.llm,
                        providerName: preset.name,
                        baseURL: preset.baseURL,
                        model: preset.model,
                        useEnvBaseUrl: false,
                      },
                    })
                  }
                  className="min-h-[36px] rounded-lg border border-[#DFD6C7] dark:border-[#273A35] sanctuary-card px-3 py-1.5 text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8] hover:border-[#155249] cursor-pointer"
                >
                  قالب {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    llm: {...config.llm, useEnvBaseUrl: true},
                  })
                }
                className="min-h-[36px] rounded-lg border border-[#155249]/40 bg-[#E2EFEA]/60 dark:bg-[#1A322C] px-3 py-1.5 text-xs font-medium text-[#155249] dark:text-[#7CC4B4] cursor-pointer"
              >
                استفاده از نشانی پیش‌فرض سرور
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  نام ارائه‌دهنده
                </label>
                <input
                  type="text"
                  value={config.llm.providerName}
                  onChange={(e) =>
                    setConfig({...config, llm: {...config.llm, providerName: e.target.value}})
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  شناسه مدل
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={config.llm.model}
                  onChange={(e) =>
                    setConfig({...config, llm: {...config.llm, model: e.target.value}})
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  <span>نشانی سرویس (فقط پیوندهای امن اینترنتی)</span>
                  <span className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.llm.useEnvBaseUrl}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          llm: {...config.llm, useEnvBaseUrl: e.target.checked},
                        })
                      }
                      className="accent-[#155249]"
                    />
                    استفاده از نشانی قفل‌شده روی سرور
                  </span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  disabled={config.llm.useEnvBaseUrl}
                  value={config.llm.baseURL}
                  onChange={(e) =>
                    setConfig({...config, llm: {...config.llm, baseURL: e.target.value}})
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm disabled:opacity-55"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8] tabular-nums">
                  حداکثر توکن خروجی ({toPersianDigits(config.llm.maxTokens)})
                </label>
                <input
                  type="number"
                  min={128}
                  max={4096}
                  value={config.llm.maxTokens}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      llm: {...config.llm, maxTokens: Number(e.target.value) || 700},
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                    تعرفه ورودی / 1K ($)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    min={0}
                    dir="ltr"
                    value={config.llm.costPer1kInputUsd}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        llm: {...config.llm, costPer1kInputUsd: Number(e.target.value) || 0},
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                    تعرفه خروجی / 1K ($)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    min={0}
                    dir="ltr"
                    value={config.llm.costPer1kOutputUsd}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        llm: {...config.llm, costPer1kOutputUsd: Number(e.target.value) || 0},
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3 text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Voice Models (Telegram TinyASR STT + Lightweight TTS) */}
          <section className="space-y-5 pb-8 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                تنظیمات صوت به متن و متن به صوت
              </h2>
              <p className="text-xs sm:text-sm text-[#56605D] dark:text-[#9BA8A4] leading-relaxed">
                در صورت اتصال سرویس صوتی سبک روی سرور، صدا و متن با آن پردازش می‌شوند؛ در غیر این صورت برنامه بدون وقفه از امکانات صوتی فارسی مرورگر استفاده می‌کند.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  مدل تبدیل صدا به متن
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={config.voice.sttModel}
                  onChange={(e) =>
                    setConfig({...config, voice: {...config.voice, sttModel: e.target.value}})
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8]">
                  مدل تبدیل متن به صدا
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={config.voice.ttsModel}
                  onChange={(e) =>
                    setConfig({...config, voice: {...config.voice, ttsModel: e.target.value}})
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] sanctuary-card px-3.5 text-sm"
                />
              </div>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.voice.autoSpeakReplies}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      voice: {...config.voice, autoSpeakReplies: e.target.checked},
                    })
                  }
                  className="h-4 w-4 accent-[#155249]"
                />
                <span>پخش صوتی خودکار پاسخ‌های همراه هوشمند</span>
              </label>
            </div>
          </section>

          {/* Specialized LangGraph Agents */}
          <section className="space-y-5 pb-8 border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85">
            <h2 className="text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              راهنماهای تخصصی و لحن پاسخ‌گویی
            </h2>
            <div className="space-y-6">
              {(Object.keys(config.agents) as AgentId[]).map((id) => {
                const agent = config.agents[id];
                return (
                  <div
                    key={id}
                    className="rounded-2xl border border-[#E5DDD0] dark:border-[#1F302C] sanctuary-card p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                          {agent.name}
                        </h3>
                        <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">{agent.role}</p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agent.enabled}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              agents: {
                                ...config.agents,
                                [id]: {...agent, enabled: e.target.checked},
                              },
                            })
                          }
                          className="h-4 w-4 accent-[#155249]"
                        />
                        <span>فعال</span>
                      </label>
                    </div>

                    <textarea
                      rows={3}
                      value={agent.systemPrompt}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          agents: {
                            ...config.agents,
                            [id]: {...agent, systemPrompt: e.target.value},
                          },
                        })
                      }
                      className="w-full rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] bg-[#F7F4EE] dark:bg-[#0F1716] p-3 text-xs sm:text-sm leading-relaxed"
                    />

                    <div className="flex items-center gap-3 text-xs text-[#56605D] dark:text-[#9BA8A4]">
                      <span className="tabular-nums">میزان خلاقیت پاسخ: {toPersianDigits(agent.temperature.toFixed(2))}</span>
                      <input
                        type="range"
                        min={0}
                        max={1.4}
                        step={0.05}
                        value={agent.temperature}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            agents: {
                              ...config.agents,
                              [id]: {...agent, temperature: Number(e.target.value)},
                            },
                          })
                        }
                        className="calm-slider w-40"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Skills Registry */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#18211F] dark:text-[#F0ECE4]">
              اسکیل‌ها و ابزارهای تخصصی
            </h2>
            <div className="divide-y divide-[#E5DDD0] dark:divide-[#23332F] border-y border-[#E5DDD0] dark:border-[#23332F]">
              {config.skills.map((skill) => (
                <label
                  key={skill.id}
                  className="flex items-center justify-between gap-4 py-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#18211F] dark:text-[#F0ECE4]">
                      {skill.name}
                    </p>
                    <p className="text-xs text-[#56605D] dark:text-[#9BA8A4]">
                      {skill.description}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={skill.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        skills: config.skills.map((s) =>
                          s.id === skill.id ? {...s, enabled: e.target.checked} : s
                        ),
                      })
                    }
                    className="h-5 w-5 accent-[#155249] shrink-0 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleSaveConfig()}
                disabled={saving}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#155249] dark:bg-[#7CC4B4] px-6 py-2.5 text-sm font-medium text-white dark:text-[#0C1412] cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات مدل'}</span>
              </button>
              {feedback && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#155249] dark:text-[#7CC4B4]">
                  <Check className="h-4 w-4" />
                  {feedback}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleResetConfig()}
              disabled={saving}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D5C9B6] dark:border-[#2A3E39] px-4 py-2 text-xs font-medium text-[#4F5956] dark:text-[#B2BCB8] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>بازگردانی تنظیمات اولیه</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
