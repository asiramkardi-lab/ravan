import {
  BookHeart,
  BookOpen,
  Compass,
  Home,
  MessageCircleHeart,
  Moon,
  Sun,
  Users,
  Wind,
} from 'lucide-react';
import type {NavTab} from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_LINKS: Array<{id: NavTab; label: string}> = [
  {id: 'companion', label: 'همراه'},
  {id: 'breathe', label: 'تنفس و صدا'},
  {id: 'journal', label: 'حال و دفترچه'},
  {id: 'library', label: 'کتابخانه'},
  {id: 'culture', label: 'آیین و حافظ'},
  {id: 'special', label: 'خانواده و کنکور'},
];

export function Header({activeTab, onSelectTab, isDark, onToggleTheme}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-40 h-16 md:h-[72px] border-b border-[#E5DDD0]/85 dark:border-[#23332F]/85 bg-[#F7F4EE]/86 dark:bg-[#0C1412]/86 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Minimal architectural brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="font-poetic text-[1.65rem] font-bold tracking-tight text-[#155249] dark:text-[#7CC4B4] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 transition-opacity hover:opacity-80"
            aria-label="صفحه اصلی نَفَس"
          >
            نَفَس
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="منوی اصلی"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-[14px] font-medium text-[#56605D] dark:text-[#9BA8A4]"
          >
            {NAV_LINKS.map((link) => {
              const active = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectTab(link.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    active
                      ? 'text-[#155249] dark:text-[#7CC4B4] font-semibold'
                      : 'hover:text-[#18211F] dark:hover:text-[#F0ECE4]'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#155249] dark:bg-[#7CC4B4] transition-all duration-200 ${
                      active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme toggle + Settings button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
              title={isDark ? 'تم روشن' : 'تم تاریک'}
              className="sanctuary-card min-h-[42px] px-3 sm:px-3.5 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium text-[#18211F] dark:text-[#F0ECE4] hover:border-[#155249] dark:hover:border-[#7CC4B4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-[#D9BA7C]" />
                  <span className="hidden sm:inline">روشن</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#155249]" />
                  <span className="hidden sm:inline">تاریک</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('admin')}
              className={`min-h-[42px] px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                activeTab === 'admin'
                  ? 'bg-[#0F3E37] dark:bg-[#93D0C2] text-[#FFFCF7] dark:text-[#0C1412] shadow-sm'
                  : 'bg-[#155249] dark:bg-[#7CC4B4] text-[#FFFCF7] dark:text-[#0C1412] hover:bg-[#0F3E37] dark:hover:bg-[#93D0C2] shadow-[0_6px_18px_-8px_rgba(21,82,73,0.45)]'
              }`}
            >
              تنظیمات
            </button>
          </div>
        </div>
      </header>

      {/* Floating mobile bottom sanctuary dock */}
      <nav
        aria-label="منوی موبایل"
        className="md:hidden fixed bottom-3 inset-x-3 z-40 pb-safe"
      >
        <div className="grid h-[64px] grid-cols-7 items-center px-1 rounded-[22px] border border-[#E2D9C9]/90 dark:border-[#263833]/90 bg-[#FFFCF7]/92 dark:bg-[#131E1C]/92 backdrop-blur-xl shadow-[0_14px_34px_-12px_rgba(24,33,31,0.26)] dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.65)]">
          {(
            [
              {id: 'overview', label: 'خانه', icon: Home},
              {id: 'companion', label: 'همراه', icon: MessageCircleHeart},
              {id: 'breathe', label: 'تنفس', icon: Wind},
              {id: 'journal', label: 'حال', icon: BookHeart},
              {id: 'library', label: 'کتاب', icon: BookOpen},
              {id: 'culture', label: 'آیین', icon: Compass},
              {id: 'special', label: 'ویژه', icon: Users},
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl mx-0.5 cursor-pointer transition-all duration-200 ${
                  active
                    ? 'bg-[#E2EFEA] dark:bg-[#1D332E] text-[#155249] dark:text-[#7CC4B4]'
                    : 'text-[#5E6966] dark:text-[#8E9F9A]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.7} />
                <span className="text-[10.5px] font-medium whitespace-nowrap leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
