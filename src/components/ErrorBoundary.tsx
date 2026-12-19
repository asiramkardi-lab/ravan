import {Component, type ErrorInfo, type ReactNode} from 'react';
import {clearAllLocalData} from '../lib/storage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {hasError: false, message: ''};

  public static getDerivedStateFromError(error: Error): State {
    return {hasError: true, message: error?.message || 'خطای غیرمنتظره'};
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Nafas UI ErrorBoundary caught error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      clearAllLocalData();
    } catch {
      // ignore
    }
    window.location.reload();
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        dir="rtl"
        lang="fa"
        className="min-h-screen flex items-center justify-center bg-[#F6F8F6] dark:bg-[#0D1413] p-6 text-[#182422] dark:text-[#E9F0EE]"
      >
        <div className="w-full max-w-md rounded-3xl border border-[#DDE6DF] dark:border-[#243632] bg-white dark:bg-[#131E1C] p-8 text-center space-y-5">
          <p className="font-poetic text-2xl font-bold text-[#1E564F] dark:text-[#78B8A8]">
            نَفَس
          </p>
          <h1 className="text-lg font-bold">
            هنگام باز شدن صفحه مشکلی پیش آمد
          </h1>
          <p className="text-sm text-[#526460] dark:text-[#98ACA7] leading-relaxed">
            گاهی داده‌های قدیمی ذخیره‌شده در مرورگر یا قطع لحظه‌ای ارتباط باعث این خطا می‌شود. یک بار صفحه را تازه کنید یا حافظه موقت برنامه را بازنشانی کنید.
          </p>
          {this.state.message && (
            <p
              dir="ltr"
              className="rounded-xl bg-[#F6F8F6] dark:bg-[#0F1716] px-3 py-2 text-xs text-[#6B7E79] break-words"
            >
              {this.state.message}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[42px] rounded-xl bg-[#1E564F] dark:bg-[#78B8A8] px-5 py-2 text-sm font-medium text-white dark:text-[#0D1413] cursor-pointer"
            >
              بارگذاری دوباره
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="min-h-[42px] rounded-xl border border-[#CBD7CF] dark:border-[#263834] px-4 py-2 text-xs sm:text-sm font-medium text-[#4B5E5A] dark:text-[#AABDB8] cursor-pointer"
            >
              بازنشانی داده‌های محلی
            </button>
          </div>
        </div>
      </div>
    );
  }
}
