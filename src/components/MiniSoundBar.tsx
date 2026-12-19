import {Square, Timer, Volume2} from 'lucide-react';
import {SOUND_TRACKS} from '../data/persianContent';
import {toPersianDigits} from '../lib/storage';
import type {SoundTrack} from '../types';

interface MiniSoundBarProps {
  volumes: Record<SoundTrack['id'], number>;
  sleepMinutesLeft: number | null;
  onStopAll: () => void;
  onOpenMixer: () => void;
}

export function MiniSoundBar({
  volumes,
  sleepMinutesLeft,
  onStopAll,
  onOpenMixer,
}: MiniSoundBarProps) {
  const activeTracks = SOUND_TRACKS.filter((t) => (volumes[t.id] || 0) > 0.01);
  if (activeTracks.length === 0) return null;

  return (
    <div className="fixed bottom-[5.4rem] md:bottom-6 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 z-40 mx-auto w-auto md:w-full md:max-w-lg rounded-full border border-[#DFD6C7]/90 dark:border-[#293D38]/90 bg-[#FFFCF7]/94 dark:bg-[#131E1C]/94 backdrop-blur-xl px-3.5 py-2 shadow-[0_14px_34px_-12px_rgba(24,33,31,0.25)] dark:shadow-[0_16px_38px_-10px_rgba(0,0,0,0.6)] flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onOpenMixer}
        className="flex items-center gap-3 text-right min-w-0 cursor-pointer pl-2"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E2EFEA] dark:bg-[#19302B] text-[#155249] dark:text-[#7CC4B4]">
          <Volume2 className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#18211F] dark:text-[#F0ECE4] truncate">
            {activeTracks.map((t) => t.title).join(' + ')}
          </p>
          <p className="text-[11px] text-[#56605D] dark:text-[#9BA8A4] inline-flex items-center gap-1 tabular-nums">
            {sleepMinutesLeft !== null ? (
              <>
                <Timer className="h-3 w-3" />
                <span>خاموشی تا {toPersianDigits(sleepMinutesLeft)} دقیقه</span>
              </>
            ) : (
              <span>پخش مداوم · تنظیم صدا</span>
            )}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={onStopAll}
        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-[#F7E9E5] dark:bg-[#32201C] text-[#94473A] dark:text-[#E59D90] hover:opacity-85 transition-opacity cursor-pointer shrink-0"
        aria-label="توقف پخش صدا"
        title="توقف همه صداها"
      >
        <Square className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
