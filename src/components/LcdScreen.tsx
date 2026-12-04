import React from 'react';
import { PartType, LcdColorTheme } from '../types';
import { Dices, Volume2, VolumeX } from 'lucide-react';

interface LcdScreenProps {
  currentPart: PartType;
  selectedTopicTitle: string;
  selectedSubtitle?: string;
  isRolling: boolean;
  rollingText: string;
  theme: LcdColorTheme;
  totalTopics: number;
  currentIndex: number;
  isSaved: boolean;
  frequencyBadge: string;
  isQuarterlyForecast?: boolean;
  source?: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPullGacha: () => void;
  timerSeconds?: number;
  timerActive: boolean;
  timerPhase?: 'PREP' | 'SPEAK' | null;
}

const formatFrequency = (freq: string): string => {
  if (freq === 'HIGH') return 'High frequency';
  if (freq === 'CORE') return 'Core topic';
  if (freq === 'PREDICTED_2026') return 'Predicted 2026';
  return freq;
};

const formatTimer = (s: number) => {
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const LcdScreen: React.FC<LcdScreenProps> = ({
  currentPart,
  selectedTopicTitle,
  selectedSubtitle,
  isRolling,
  rollingText,
  theme,
  totalTopics,
  currentIndex,
  isSaved,
  frequencyBadge,
  isQuarterlyForecast = false,
  source,
  soundEnabled,
  onToggleSound,
  onPullGacha,
  timerSeconds = 0,
  timerActive,
  timerPhase,
}) => {
  // Architectural chromatic color-blocking palettes
  const stagePalettes: Record<
    LcdColorTheme,
    {
      bg: string;
      muted: string;
      subtleRule: string;
      ctaBg: string;
      ctaText: string;
      ctaHover: string;
      iconHover: string;
    }
  > = {
    AMBER: {
      bg: 'bg-[#12265E]',
      muted: 'text-[#CBD5E1]',
      subtleRule: 'border-white/15',
      ctaBg: 'bg-white',
      ctaText: 'text-[#12265E]',
      ctaHover: 'hover:bg-[#EFF6FF]',
      iconHover: 'hover:bg-white/10',
    },
    GREEN: {
      bg: 'bg-[#0A362A]',
      muted: 'text-[#D1FAE5]',
      subtleRule: 'border-white/15',
      ctaBg: 'bg-white',
      ctaText: 'text-[#0A362A]',
      ctaHover: 'hover:bg-[#ECFDF5]',
      iconHover: 'hover:bg-white/10',
    },
    MONO: {
      bg: 'bg-[#111827]',
      muted: 'text-[#CBD5E1]',
      subtleRule: 'border-white/15',
      ctaBg: 'bg-white',
      ctaText: 'text-[#111827]',
      ctaHover: 'hover:bg-[#F1F5F9]',
      iconHover: 'hover:bg-white/10',
    },
  };

  const palette = stagePalettes[theme];
  const displayIndex = totalTopics > 0 ? (currentIndex % totalTopics) + 1 : 0;

  return (
    <section
      id="main-topic-stage"
      aria-live="polite"
      className={`relative w-full ${palette.bg} text-white overflow-hidden ui-transition`}
    >
      {/* Subtle architectural tonal sweep, never muddy or noisy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            'radial-gradient(60% 90% at 88% 12%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 70%)',
        }}
      />

      <div className="relative max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pt-24 pb-10 sm:pt-28 sm:pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          {/* Primary focal anchor: Monumental active topic title */}
          <div className="min-w-0 flex-1 max-w-3xl">
            <h1
              key={isRolling ? 'rolling' : selectedTopicTitle}
              className={`type-hero text-white tracking-[-0.03em] ${
                isRolling ? 'opacity-90' : 'animate-stage-enter'
              }`}
            >
              {isRolling ? rollingText || 'Selecting topic...' : selectedTopicTitle}
            </h1>

            {selectedSubtitle && !isRolling && (
              <p className={`type-body mt-3 max-w-[60ch] ${palette.muted}`}>
                {selectedSubtitle}
              </p>
            )}

            {/* Clean unboxed typographic metadata line */}
            <div
              className={`mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 type-sm tabular-nums ${palette.muted}`}
            >
              <span className="font-semibold text-white">
                {currentPart === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Topic {displayIndex} of {totalTopics}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isQuarterlyForecast ? 'Forecast Q4 2026' : 'Core question bank'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatFrequency(frequencyBadge)}</span>
              {isSaved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-white font-semibold">Saved</span>
                </>
              )}
              {timerActive && timerPhase && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#FDE68A] font-semibold">
                    {timerPhase === 'PREP' ? 'Prep' : 'Speaking'} {formatTimer(timerSeconds)}
                  </span>
                </>
              )}
              {source && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline">{source}</span>
                </>
              )}
            </div>
          </div>

          {/* Single focal primary action + quiet audio feedback toggle */}
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              id="btn-pull-gacha"
              type="button"
              onClick={onPullGacha}
              disabled={isRolling || totalTopics === 0}
              className={`inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl type-body font-semibold whitespace-nowrap shrink-0 ui-transition active:translate-y-px disabled:opacity-50 cursor-pointer shadow-sm ${palette.ctaBg} ${palette.ctaText} ${palette.ctaHover}`}
            >
              <Dices className={`w-5 h-5 ${isRolling ? 'animate-spin' : ''}`} />
              <span>{isRolling ? 'Drawing topic...' : 'Draw random topic'}</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute interface audio' : 'Unmute interface audio'}
                title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className={`p-3 rounded-xl border ${palette.subtleRule} text-white/90 ${palette.iconHover} ui-transition cursor-pointer`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5 opacity-60" />
                )}
              </button>
              <span className={`hidden xl:inline type-sm ${palette.muted} whitespace-nowrap`}>
                Press Space
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
