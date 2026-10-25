import React, { useState } from 'react';
import { PartType } from '../types';
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Clock, Play, RotateCcw, Volume2, Copy, Check, Lightbulb } from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface QuestionCardProps {
  part: PartType;
  topicTitle: string;
  subtitle?: string;
  tags: string[];
  isQuarterlyForecast?: boolean;
  source?: string;
  // For Part 1:
  questions?: string[];
  // For Part 2:
  cuePrompt?: string;
  cuePoints?: string[];
  part3Questions?: string[];
  vocabularyHints?: string[];
  isSaved: boolean;
  onToggleSave: () => void;
  // Part 3 dropdown control
  part3Expanded: boolean;
  onTogglePart3: () => void;
  // Timer triggers
  timerActive: boolean;
  timerSeconds: number;
  timerPhase: 'PREP' | 'SPEAK' | null;
  onStartTimer: (phase: 'PREP' | 'SPEAK') => void;
  onResetTimer: () => void;
  onTagClick?: (tag: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  part,
  topicTitle,
  subtitle,
  tags,
  isQuarterlyForecast = false,
  source,
  questions = [],
  cuePrompt,
  cuePoints = [],
  part3Questions = [],
  vocabularyHints = [],
  isSaved,
  onToggleSave,
  part3Expanded,
  onTogglePart3,
  timerActive,
  timerSeconds,
  timerPhase,
  onStartTimer,
  onResetTimer,
  onTagClick,
}) => {
  const [copied, setCopied] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  const handleCopy = () => {
    let textToCopy = `IELTS SPEAKING 2026 FORECAST - [${part === 'PART_1' ? 'PART 1' : 'PART 2 & 3'}]\n`;
    textToCopy += `TOPIC: ${topicTitle}\nTAGS: ${tags.join(', ')}\n\n`;

    if (part === 'PART_1') {
      textToCopy += questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    } else {
      textToCopy += `CUE CARD:\n${cuePrompt}\nYou should say:\n`;
      textToCopy += cuePoints.map((p) => `- ${p}`).join('\n');
      if (part3Questions.length > 0) {
        textToCopy += `\n\nPART 3 FOLLOW-UP QUESTIONS:\n`;
        textToCopy += part3Questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
      }
    }

    navigator.clipboard.writeText(textToCopy);
    audioSynth.playClick(1000);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = (text: string, index: number) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => setSpeakingIndex(null);
      utterance.onerror = () => setSpeakingIndex(null);
      setSpeakingIndex(index);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Format MM:SS
  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      id="question-module"
      className="border border-zinc-700 bg-zinc-900/90 text-zinc-100 p-3 sm:p-5 font-mono shadow-md"
    >
      {/* Top Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-700/80 pb-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[#FF4500]" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            {part === 'PART_1' ? 'Part 1 Questions' : 'Part 2 Cue Card'}
          </span>
          {isQuarterlyForecast ? (
            <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-amber-400 text-black">
              Quarterly Forecast
            </span>
          ) : (
            <span className="text-[9px] font-medium uppercase px-2 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700">
              Core Bank
            </span>
          )}
          {source && (
            <span className="text-[9px] text-zinc-500 font-mono hidden sm:inline">
              [{source}]
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-600 active:translate-y-0.5 transition-all cursor-pointer"
            title="Copy question text"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Save / Bookmark Button */}
          <button
            id="btn-save-question"
            onClick={() => {
              audioSynth.playClick(isSaved ? 500 : 900);
              onToggleSave();
            }}
            className={`flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase font-bold border transition-all active:translate-y-0.5 cursor-pointer ${
              isSaved
                ? 'bg-amber-400 text-zinc-950 border-amber-400 shadow-[0_2px_8px_rgba(251,191,36,0.3)]'
                : 'bg-zinc-800 text-zinc-200 border-zinc-600 hover:border-amber-400 hover:text-amber-400'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5 fill-current" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Topics Tags Strip */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-500 mr-1">
          Tags:
        </span>
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => onTagClick?.(tag)}
            className="text-[10px] uppercase font-mono px-2 py-0.5 bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-[#0066CC] hover:text-[#0066CC] transition-colors cursor-pointer"
            title={`Filter by tag: ${tag}`}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* MAIN CONTENT DISPLAY */}
      {part === 'PART_1' ? (
        /* PART 1 QUESTIONS LIST */
        <div className="space-y-3">
          <div className="text-xs text-zinc-400 border-l-2 border-[#0066CC] pl-2 mb-3">
            In Part 1, you answer direct personal questions. Aim for 2–3 fluent sentences with reasons and examples.
          </div>

          <div className="space-y-2.5">
            {questions.map((question, idx) => (
              <div
                key={idx}
                className="group p-3 bg-zinc-950/60 border border-zinc-800 hover:border-zinc-600 transition-colors flex items-start gap-3"
              >
                <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-[#0066CC]/20 text-[#38bdf8] border border-[#0066CC]/40 shrink-0">
                  Q.{String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex-1 text-sm text-zinc-200 leading-relaxed font-sans sm:font-mono">
                  {question}
                </div>

                <button
                  onClick={() => handleSpeak(question, idx)}
                  className="opacity-40 group-hover:opacity-100 hover:text-white p-1 text-zinc-400 transition-opacity shrink-0"
                  title="Listen to examiner pronunciation"
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${
                      speakingIndex === idx ? 'text-amber-400 animate-pulse' : ''
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* PART 2 CUE CARD */
        <div className="space-y-4">
          <div className="p-4 bg-zinc-950 border border-zinc-700">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide mb-1.5">
              Candidate Task Card
            </div>

            <h3 className="text-base sm:text-lg font-bold text-zinc-100 mb-3">
              {cuePrompt}
            </h3>

            <div className="text-xs text-zinc-400 uppercase font-semibold mb-2">
              You should say:
            </div>

            <ul className="space-y-1.5 pl-1 mb-4">
              {cuePoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-300">
                  <span className="text-[#FFCC00] font-bold">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {/* Vocabulary and Idea Starters */}
            {vocabularyHints.length > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-800 flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="text-zinc-500 font-semibold flex items-center gap-1 uppercase">
                  <Lightbulb className="w-3 h-3 text-amber-400" />
                  Key Vocabulary:
                </span>
                {vocabularyHints.map((vocab, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 bg-amber-950/40 text-amber-200 border border-amber-800/60 font-mono"
                  >
                    {vocab}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* PRACTICE TIMER INTEGRATION FOR PART 2 */}
          <div className="p-3 bg-zinc-950/80 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FFCC00]" />
              <div>
                <div className="text-[10px] font-bold uppercase text-zinc-300">
                  Practice Timer
                </div>
                <div className="text-[10px] text-zinc-500">
                  1 min prep / 2 min talk
                </div>
              </div>
            </div>

            {timerActive ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-1 bg-red-950 border border-red-500 text-red-400 animate-pulse">
                  {timerPhase}: {formatTimer(timerSeconds)}
                </span>
                <button
                  onClick={onResetTimer}
                  className="px-2 py-1 text-[10px] uppercase font-bold bg-zinc-800 border border-zinc-600 hover:bg-zinc-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onStartTimer('PREP')}
                  className="px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-800 text-amber-400 border border-amber-600/60 hover:bg-amber-500 hover:text-black transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-2.5 h-2.5" />
                  1m Prep
                </button>
                <button
                  onClick={() => onStartTimer('SPEAK')}
                  className="px-2.5 py-1 text-[10px] uppercase font-bold bg-[#FF4500] text-white border border-[#B22200] hover:bg-[#ff5722] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-2.5 h-2.5" />
                  2m Speak
                </button>
              </div>
            )}
          </div>

          {/* EXTENDED DROPDOWN FOR TASK 3 QUESTIONS */}
          {part3Questions.length > 0 && (
            <div className="border border-zinc-700 bg-zinc-950/70 overflow-hidden">
              <button
                id="btn-toggle-part3"
                onClick={onTogglePart3}
                className="w-full p-3 flex items-center justify-between bg-zinc-800/90 hover:bg-zinc-800 text-left border-b border-zinc-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-emerald-500 text-zinc-950 uppercase">
                    Part 3
                  </span>
                  <span className="text-xs font-bold text-zinc-200 uppercase tracking-wide">
                    Discussion Questions ({part3Questions.length})
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <span>{part3Expanded ? 'Collapse' : 'Expand'}</span>
                  {part3Expanded ? (
                    <ChevronUp className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </button>

              {/* Extended Task 3 questions body */}
              {part3Expanded && (
                <div className="p-3.5 space-y-3 bg-zinc-950">
                  <div className="text-[10px] text-zinc-400 border-l-2 border-emerald-500 pl-2">
                    Part 3 discussion questions linked to this topic:
                  </div>

                  <div className="space-y-2">
                    {part3Questions.map((q, idx) => (
                      <div
                        key={idx}
                        className="group p-2.5 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 transition-colors flex items-start gap-2.5"
                      >
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 shrink-0">
                          {idx + 1}
                        </span>

                        <div className="flex-1 text-xs text-zinc-200 leading-relaxed font-sans sm:font-mono">
                          {q}
                        </div>

                        <button
                          onClick={() => handleSpeak(q, 100 + idx)}
                          className="opacity-40 group-hover:opacity-100 hover:text-white p-1 text-zinc-400 transition-opacity shrink-0 cursor-pointer"
                          title="Listen to question"
                        >
                          <Volume2
                            className={`w-3.5 h-3.5 ${
                              speakingIndex === 100 + idx
                                ? 'text-emerald-400 animate-pulse'
                                : ''
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
