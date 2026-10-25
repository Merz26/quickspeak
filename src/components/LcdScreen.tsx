import React from 'react';
import { PartType, LcdColorTheme } from '../types';
import { Sparkles, Radio, Bookmark, Volume2, VolumeX, Eye } from 'lucide-react';

interface LcdScreenProps {
  currentPart: PartType;
  selectedTopicTitle: string;
  selectedSubtitle?: string;
  tags: string[];
  isRolling: boolean;
  rollingText: string;
  theme: LcdColorTheme;
  totalTopics: number;
  currentIndex: number;
  isSaved: boolean;
  hasPart3: boolean;
  part3Expanded: boolean;
  onTogglePart3: () => void;
  frequencyBadge: string;
  isQuarterlyForecast?: boolean;
  source?: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  timerSeconds?: number;
  timerActive: boolean;
  timerPhase?: 'PREP' | 'SPEAK' | null;
}

export const LcdScreen: React.FC<LcdScreenProps> = ({
  currentPart,
  selectedTopicTitle,
  selectedSubtitle,
  tags,
  isRolling,
  rollingText,
  theme,
  totalTopics,
  currentIndex,
  isSaved,
  hasPart3,
  part3Expanded,
  onTogglePart3,
  frequencyBadge,
  isQuarterlyForecast = false,
  source,
  soundEnabled,
  onToggleSound,
  timerSeconds = 0,
  timerActive,
  timerPhase,
}) => {
  // Theme color schemes matching vintage Teenage Engineering LCDs
  const themeStyles = {
    AMBER: {
      bg: 'bg-[#1a1200]',
      border: 'border-[#b47a00]',
      primary: 'text-[#ffb703]',
      dim: 'text-[#b47a00]',
      highlight: 'bg-[#ffb703] text-[#1a1200]',
      tagBg: 'bg-[#2b1d00] text-[#ffc83b] border-[#734f00]',
      glow: 'shadow-[0_0_15px_rgba(255,183,3,0.15)]',
      accent: '#ffb703',
    },
    GREEN: {
      bg: 'bg-[#051c0d]',
      border: 'border-[#10b981]',
      primary: 'text-[#34d399]',
      dim: 'text-[#065f46]',
      highlight: 'bg-[#34d399] text-[#051c0d]',
      tagBg: 'bg-[#064e3b] text-[#6ee7b7] border-[#047857]',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.15)]',
      accent: '#34d399',
    },
    MONO: {
      bg: 'bg-[#18181b]',
      border: 'border-[#52525b]',
      primary: 'text-[#f4f4f5]',
      dim: 'text-[#71717a]',
      highlight: 'bg-[#f4f4f5] text-[#18181b]',
      tagBg: 'bg-[#27272a] text-[#e4e4e7] border-[#3f3f46]',
      glow: 'shadow-[0_0_15px_rgba(255,255,255,0.08)]',
      accent: '#f4f4f5',
    },
  };

  const currentTheme = themeStyles[theme];

  // Format timer seconds into MM:SS
  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      id="main-lcd-display"
      className={`relative w-full rounded-none border-2 ${currentTheme.border} ${currentTheme.bg} ${currentTheme.glow} p-3 font-mono overflow-hidden transition-colors duration-200`}
    >
      {/* Scanline CRT / Faux LCD pixel grid layer */}
      <div className="absolute inset-0 pointer-events-none lcd-scanlines opacity-40 z-10" />

      {/* TOP HEADER STATUS LINE */}
      <div className="relative z-20 flex flex-wrap items-center justify-between border-b border-dashed border-current pb-2 mb-2.5 text-[10px] tracking-wide">
        <div className="flex items-center gap-2">
          <span
            className={`px-1.5 py-0.5 font-bold uppercase text-[9px] ${
              currentPart === 'PART_1'
                ? 'bg-[#0066CC] text-white'
                : 'bg-[#FFCC00] text-black'
            }`}
          >
            {currentPart === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}
          </span>
          <span className={`${currentTheme.dim} font-semibold hidden sm:inline`}>
            Forecast 2026
          </span>
        </div>

        {/* Real-time Status & Audio Toggle */}
        <div className="flex items-center gap-3">
          {timerActive && (
            <div className="flex items-center gap-1.5 bg-red-950/80 border border-red-600 px-2 py-0.5 text-red-300 font-bold animate-pulse text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>{timerPhase}: {formatTimer(timerSeconds)}</span>
            </div>
          )}

          <div className="flex items-center gap-1 text-[10px]">
            <span className={currentTheme.dim}>Topic:</span>
            <span className={currentTheme.primary}>
              {currentIndex + 1}/{totalTopics}
            </span>
          </div>

          <button
            onClick={onToggleSound}
            title="Toggle Sound"
            className={`p-1 border border-current hover:opacity-80 transition-opacity ${currentTheme.primary}`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
            )}
          </button>
        </div>
      </div>

      {/* MAIN SCREEN GRAPHIC AREA */}
      <div className="relative z-20 min-h-[120px] flex flex-col justify-between py-1">
        {isRolling ? (
          /* ROLLING REEL STATE */
          <div className="flex flex-col items-center justify-center my-auto py-4 text-center">
            <div className="text-xs uppercase font-bold tracking-wider mb-2 animate-pulse">
              Selecting Topic...
            </div>

            <div
              className={`w-full max-w-md py-2 px-3 border border-dashed border-current bg-black/40 text-center text-sm md:text-base font-bold uppercase truncate ${currentTheme.primary}`}
            >
              {rollingText}
            </div>
          </div>
        ) : (
          /* LOCKED TOPIC DISPLAY */
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 border border-current ${currentTheme.primary}`}>
                    {frequencyBadge}
                  </span>
                  {isQuarterlyForecast ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold uppercase px-1.5 py-0.5 bg-amber-400 text-black">
                      <Sparkles className="w-2.5 h-2.5 fill-black" />
                      Quarterly Forecast
                    </span>
                  ) : (
                    <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 border border-current ${currentTheme.dim}`}>
                      Core Pool
                    </span>
                  )}
                  {isSaved && (
                    <span className="flex items-center gap-1 text-[9px] font-bold uppercase px-1.5 py-0.5 bg-amber-500 text-black">
                      <Bookmark className="w-2.5 h-2.5 fill-black" />
                      Saved
                    </span>
                  )}
                  {source && (
                    <span className={`text-[9px] font-mono hidden md:inline ${currentTheme.dim}`}>
                      [{source}]
                    </span>
                  )}
                </div>

                <h2 className={`text-base sm:text-xl md:text-2xl font-bold uppercase tracking-tight leading-snug ${currentTheme.primary}`}>
                  {selectedTopicTitle}
                </h2>

                {selectedSubtitle && (
                  <p className={`text-xs mt-1 ${currentTheme.dim} leading-relaxed`}>
                    {selectedSubtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Topic Tags Bar */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className={`text-[10px] font-semibold mr-1 ${currentTheme.dim}`}>
                Tags:
              </span>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`text-[9px] uppercase font-mono px-2 py-0.5 border ${currentTheme.tagBg} font-semibold`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* BOTTOM STRIP */}
        <div className="relative z-20 flex flex-wrap items-center justify-between pt-2.5 mt-3 border-t border-dashed border-current text-[10px]">
          <div className="flex items-center gap-3">
            {hasPart3 && (
              <button
                onClick={onTogglePart3}
                className={`flex items-center gap-1 px-1.5 py-0.5 border border-current font-semibold text-[10px] uppercase transition-colors hover:bg-current hover:text-black cursor-pointer ${
                  part3Expanded ? currentTheme.highlight : currentTheme.primary
                }`}
              >
                <Eye className="w-2.5 h-2.5" />
                {part3Expanded ? 'Hide Part 3' : 'Show Part 3 Questions'}
              </button>
            )}
          </div>

          <div className={`hidden sm:flex items-center gap-2 ${currentTheme.dim} text-[9px]`}>
            <span>Press Spacebar to roll</span>
          </div>
        </div>
      </div>
    </div>
  );
};
