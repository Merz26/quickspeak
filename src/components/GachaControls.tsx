import React, { useState } from 'react';
import { PartType } from '../types';
import {
  Dices,
  Filter,
  Search,
  Sparkles,
  Database,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface GachaControlsProps {
  currentPart: PartType;
  onSelectPart: (part: PartType) => void;
  onPullGacha: () => void;
  isRolling: boolean;
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  availableTags: string[];
  quarterlyOnly: boolean;
  onToggleQuarterlyOnly: (val: boolean) => void;
  searchTopicQuery: string;
  onSearchTopicQueryChange: (query: string) => void;
  totalFilteredCount: number;
  totalPoolCount: number;
}

export const GachaControls: React.FC<GachaControlsProps> = ({
  currentPart,
  onSelectPart,
  onPullGacha,
  isRolling,
  selectedTag,
  onSelectTag,
  availableTags,
  quarterlyOnly,
  onToggleQuarterlyOnly,
  searchTopicQuery,
  onSearchTopicQueryChange,
  totalFilteredCount,
  totalPoolCount,
}) => {
  // Collapsible toggle state for the filter/database tools
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  return (
    <div
      id="hardware-controls-bay"
      className="border border-zinc-700 bg-zinc-950 p-2 sm:p-2.5 font-mono select-none"
    >
      {/* COMPACT MAIN BAR: RANDOM BUTTON + COMPACT PART CHOOSER + COLLAPSE OPTIONS TOGGLE */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* LEFT: COMPACT PART 1 & PART 2 TOGGLE */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-zinc-900 border border-zinc-700 p-0.5">
            <button
              onClick={() => {
                audioSynth.playClick(850);
                onSelectPart('PART_1');
              }}
              className={`px-3 py-1.5 text-xs font-bold uppercase transition-all cursor-pointer ${
                currentPart === 'PART_1'
                  ? 'bg-[#0066CC] text-white shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Part 1
            </button>
            <button
              onClick={() => {
                audioSynth.playClick(950);
                onSelectPart('PART_2');
              }}
              className={`px-3 py-1.5 text-xs font-bold uppercase transition-all cursor-pointer ${
                currentPart === 'PART_2'
                  ? 'bg-[#FFCC00] text-black shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Part 2 &amp; 3
            </button>
          </div>

          {/* Quick Counter */}
          <span className="text-[10px] text-zinc-500 hidden sm:inline font-mono">
            ({totalFilteredCount}/{totalPoolCount})
          </span>
        </div>

        {/* CENTER / PRIMARY ACTION: RANDOM QUESTION (GACHA PULL) */}
        <div className="flex items-center gap-2">
          <button
            id="btn-pull-gacha"
            onClick={onPullGacha}
            disabled={isRolling || totalFilteredCount === 0}
            className="py-1.5 sm:py-2 px-4 sm:px-6 tactile-button-orange text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2 border border-white/40 disabled:opacity-50 cursor-pointer shadow-[0_2px_0_#992600]"
          >
            <Dices className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
            <span>{isRolling ? 'Rolling...' : 'Random Question'}</span>
          </button>
        </div>

        {/* RIGHT: DATABASE / FILTER COLLAPSE ACCORDION BUTTON */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick(750);
              setIsOptionsOpen(!isOptionsOpen);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold uppercase border transition-colors cursor-pointer ${
              isOptionsOpen || selectedTag !== 'ALL' || searchTopicQuery || !quarterlyOnly
                ? 'bg-zinc-800 text-amber-300 border-amber-500/50'
                : 'bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <Filter className="w-3 h-3 text-amber-400" />
            <span>Database Filter</span>
            {isOptionsOpen ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {/* COLLAPSIBLE DATABASE OPTIONS DRAWER */}
      {isOptionsOpen && (
        <div className="mt-2 pt-2 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          {/* 1. FORECAST 2026 vs ALL TOPICS TOGGLE */}
          <div className="sm:col-span-3 flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick(800);
                onToggleQuarterlyOnly(true);
              }}
              className={`flex-1 flex items-center justify-center gap-1 py-1 px-1.5 text-[9px] uppercase font-bold border transition-colors cursor-pointer ${
                quarterlyOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <span>Forecast '26</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick(800);
                onToggleQuarterlyOnly(false);
              }}
              className={`flex-1 flex items-center justify-center gap-1 py-1 px-1.5 text-[9px] uppercase font-bold border transition-colors cursor-pointer ${
                !quarterlyOnly
                  ? 'bg-zinc-800 text-white border-zinc-500'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Database className="w-2.5 h-2.5 text-zinc-400" />
              <span>All Topics</span>
            </button>
          </div>

          {/* 2. KEYWORD SEARCH */}
          <div className="sm:col-span-5 flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-2 py-1">
            <Search className="w-3 h-3 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={searchTopicQuery}
              onChange={(e) => onSearchTopicQueryChange(e.target.value)}
              placeholder="Search topics (travel, technology, work)..."
              className="w-full bg-transparent text-[10px] text-zinc-100 placeholder-zinc-500 focus:outline-hidden"
            />
            {searchTopicQuery && (
              <button
                onClick={() => onSearchTopicQueryChange('')}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 3. TAG FILTER DROPDOWN */}
          <div className="sm:col-span-4 flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-2 py-1">
            <select
              value={selectedTag}
              onChange={(e) => {
                audioSynth.playClick(700);
                onSelectTag(e.target.value);
              }}
              className="w-full bg-transparent text-[10px] text-amber-400 font-medium focus:outline-hidden cursor-pointer"
            >
              <option value="ALL" className="bg-zinc-900 text-zinc-200">
                All Tags ({availableTags.length})
              </option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag} className="bg-zinc-900 text-zinc-200">
                  #{tag}
                </option>
              ))}
            </select>
            {selectedTag !== 'ALL' && (
              <button
                onClick={() => onSelectTag('ALL')}
                className="text-[8px] uppercase px-1 py-0.5 bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
