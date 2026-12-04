import React, { useState } from 'react';
import { PartType } from '../types';
import { Search, X, Play, RotateCcw } from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface GachaControlsProps {
  currentPart: PartType;
  onSelectPart: (part: PartType) => void;
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  availableTags: string[];
  quarterlyOnly: boolean;
  onToggleQuarterlyOnly: (val: boolean) => void;
  searchTopicQuery: string;
  onSearchTopicQueryChange: (query: string) => void;
  totalFilteredCount: number;
  totalPoolCount: number;
  // Practice timer controls
  timerActive: boolean;
  timerSeconds: number;
  timerPhase: 'PREP' | 'SPEAK' | null;
  onStartTimer: (phase: 'PREP' | 'SPEAK') => void;
  onResetTimer: () => void;
}

const formatTimer = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
};

export const GachaControls: React.FC<GachaControlsProps> = ({
  currentPart,
  onSelectPart,
  selectedTag,
  onSelectTag,
  availableTags,
  quarterlyOnly,
  onToggleQuarterlyOnly,
  searchTopicQuery,
  onSearchTopicQueryChange,
  totalFilteredCount,
  totalPoolCount,
  timerActive,
  timerSeconds,
  timerPhase,
  onStartTimer,
  onResetTimer,
}) => {
  const [selectedTimerPhase, setSelectedTimerPhase] = useState<'PREP' | 'SPEAK'>('PREP');

  const hasActiveFilters =
    selectedTag !== 'ALL' || searchTopicQuery.trim().length > 0 || !quarterlyOnly;

  const activePhase = timerActive && timerPhase ? timerPhase : selectedTimerPhase;
  const displayedSeconds = timerActive
    ? timerSeconds
    : selectedTimerPhase === 'PREP'
      ? 60
      : 120;

  return (
    <div className="space-y-6">
      {/* Topic Pool & Filter Controls */}
      <section className="bg-white border border-[#DCE3EC] rounded-2xl p-6 space-y-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="type-heading text-[#0F172A]">Topic pool</h2>
          <span className="type-sm text-[#475569] tabular-nums whitespace-nowrap">
            {totalFilteredCount} of {totalPoolCount}
          </span>
        </div>

        {/* Exam Part Segmented Control */}
        <div className="space-y-1.5">
          <span className="block type-sm font-medium text-[#475569]">Exam section</span>
          <div
            role="tablist"
            aria-label="Exam section"
            className="grid grid-cols-2 p-1 rounded-xl bg-[#EBF0F6]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={currentPart === 'PART_1'}
              onClick={() => {
                audioSynth.playClick(850);
                onSelectPart('PART_1');
              }}
              className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                currentPart === 'PART_1'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Part 1
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentPart === 'PART_2'}
              onClick={() => {
                audioSynth.playClick(950);
                onSelectPart('PART_2');
              }}
              className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                currentPart === 'PART_2'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Part 2 &amp; 3
            </button>
          </div>
        </div>

        {/* Scope Segmented Control */}
        <div className="space-y-1.5">
          <span className="block type-sm font-medium text-[#475569]">Question set</span>
          <div
            role="tablist"
            aria-label="Question set"
            className="grid grid-cols-2 p-1 rounded-xl bg-[#EBF0F6]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={quarterlyOnly}
              onClick={() => {
                audioSynth.playClick(800);
                onToggleQuarterlyOnly(true);
              }}
              className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                quarterlyOnly
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Forecast 2026
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!quarterlyOnly}
              onClick={() => {
                audioSynth.playClick(800);
                onToggleQuarterlyOnly(false);
              }}
              className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                !quarterlyOnly
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              All topics
            </button>
          </div>
        </div>

        {/* Keyword Search */}
        <div className="space-y-1.5">
          <label htmlFor="topic-search-input" className="block type-sm font-medium text-[#475569]">
            Search topics
          </label>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 pointer-events-none" />
            <input
              id="topic-search-input"
              type="text"
              value={searchTopicQuery}
              onChange={(e) => onSearchTopicQueryChange(e.target.value)}
              placeholder="Travel, technology, work..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F4F6F9] border border-[#DCE3EC] type-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#1D4ED8] ui-transition"
            />
            {searchTopicQuery && (
              <button
                type="button"
                onClick={() => onSearchTopicQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Select Dropdown */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="topic-tag-select" className="type-sm font-medium text-[#475569]">
              Category
            </label>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick(700);
                  onSelectTag('ALL');
                  onSearchTopicQueryChange('');
                  onToggleQuarterlyOnly(true);
                }}
                className="type-sm font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
          <select
            id="topic-tag-select"
            value={selectedTag}
            onChange={(e) => {
              audioSynth.playClick(700);
              onSelectTag(e.target.value);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] border border-[#DCE3EC] type-sm text-[#0F172A] focus:bg-white focus:border-[#1D4ED8] ui-transition cursor-pointer"
          >
            <option value="ALL">All categories ({availableTags.length})</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Practice Timer Studio Card */}
      <section className="bg-white border border-[#DCE3EC] rounded-2xl p-6 space-y-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="type-heading text-[#0F172A]">Practice timer</h2>
          <span
            className={`type-sm font-medium tabular-nums ${
              timerActive ? 'text-[#DC2626]' : 'text-[#475569]'
            }`}
          >
            {timerActive
              ? activePhase === 'PREP'
                ? 'Preparation running'
                : 'Speaking running'
              : 'Ready'}
          </span>
        </div>

        {/* Duration Segmented Control */}
        <div
          role="tablist"
          aria-label="Timer mode"
          className="grid grid-cols-2 p-1 rounded-xl bg-[#EBF0F6]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePhase === 'PREP'}
            disabled={timerActive}
            onClick={() => {
              audioSynth.playClick(850);
              setSelectedTimerPhase('PREP');
            }}
            className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer disabled:opacity-60 ${
              activePhase === 'PREP'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            1 min prep
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePhase === 'SPEAK'}
            disabled={timerActive}
            onClick={() => {
              audioSynth.playClick(950);
              setSelectedTimerPhase('SPEAK');
            }}
            className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer disabled:opacity-60 ${
              activePhase === 'SPEAK'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            2 min speak
          </button>
        </div>

        {/* Readout + Single Primary Action */}
        <div className="pt-1 flex items-center justify-between gap-4">
          <div
            className={`type-heading tabular-nums ${
              timerActive && timerSeconds <= 15 ? 'text-[#DC2626]' : 'text-[#0F172A]'
            }`}
          >
            {formatTimer(displayedSeconds)}
          </div>

          {timerActive ? (
            <button
              type="button"
              onClick={onResetTimer}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EBF0F6] text-[#0F172A] border border-[#DCE3EC] type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset timer</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartTimer(selectedTimerPhase)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start timer</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
