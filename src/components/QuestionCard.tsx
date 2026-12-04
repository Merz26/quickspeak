import React, { useState } from 'react';
import { PartType } from '../types';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Volume2,
  Copy,
  Check,
} from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface QuestionCardProps {
  part: PartType;
  topicTitle: string;
  tags: string[];
  questions?: string[];
  cuePrompt?: string;
  cuePoints?: string[];
  part3Questions?: string[];
  vocabularyHints?: string[];
  isSaved: boolean;
  onToggleSave: () => void;
  part3Expanded: boolean;
  onTogglePart3: () => void;
  onTagClick?: (tag: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  part,
  topicTitle,
  tags,
  questions = [],
  cuePrompt,
  cuePoints = [],
  part3Questions = [],
  vocabularyHints = [],
  isSaved,
  onToggleSave,
  part3Expanded,
  onTogglePart3,
  onTagClick,
}) => {
  const [copied, setCopied] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  const handleCopy = () => {
    let textToCopy = `IELTS Speaking 2026 Forecast (${part === 'PART_1' ? 'Part 1' : 'Part 2 & 3'})\n`;
    textToCopy += `Topic: ${topicTitle}\nTags: ${tags.join(', ')}\n\n`;

    if (part === 'PART_1') {
      textToCopy += questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    } else {
      textToCopy += `Cue card:\n${cuePrompt}\nYou should say:\n`;
      textToCopy += cuePoints.map((p) => `- ${p}`).join('\n');
      if (part3Questions.length > 0) {
        textToCopy += `\n\nPart 3 follow-up questions:\n`;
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

  return (
    <article
      id="question-module"
      className="bg-white border border-[#DCE3EC] rounded-2xl p-6 sm:p-8 lg:p-10"
    >
      {/* Sheet Header: Section Title + Quiet Secondary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <h2 className="type-heading text-[#0F172A]">
          {part === 'PART_1' ? 'Speaking questions' : 'Candidate cue card'}
        </h2>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 type-sm font-medium text-[#475569] hover:text-[#0F172A] ui-transition cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#047857]" />
                <span className="text-[#047857]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy prompt</span>
              </>
            )}
          </button>

          <button
            id="btn-save-question"
            type="button"
            onClick={() => {
              audioSynth.playClick(isSaved ? 500 : 900);
              onToggleSave();
            }}
            className={`inline-flex items-center gap-1.5 type-sm font-semibold ui-transition cursor-pointer whitespace-nowrap shrink-0 ${
              isSaved
                ? 'text-[#047857] hover:text-[#065F46]'
                : 'text-[#1D4ED8] hover:text-[#1E40AF]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>Saved to bank</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>Save topic</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline unboxed interactive tag links */}
      {tags.length > 0 && (
        <div className="pt-4 pb-6 flex flex-wrap items-center gap-x-2 gap-y-1 type-sm text-[#475569]">
          <span className="font-medium text-[#0F172A]">Topics:</span>
          {tags.map((tag, idx) => (
            <React.Fragment key={tag}>
              <button
                type="button"
                onClick={() => onTagClick?.(tag)}
                className="text-[#475569] hover:text-[#1D4ED8] hover:underline ui-transition cursor-pointer"
                title={`Filter question bank by ${tag}`}
              >
                {tag}
              </button>
              {idx < tags.length - 1 && <span aria-hidden="true">·</span>}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Main Prompt Content */}
      {part === 'PART_1' ? (
        <div>
          <p className="type-body text-[#475569] max-w-[65ch] mb-6">
            Answer each question directly in two to three natural sentences with a clear reason or example.
          </p>

          <ol className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
            {questions.map((question, idx) => {
              const isSpeaking = speakingIndex === idx;
              return (
                <li
                  key={idx}
                  className="py-4 flex items-start gap-4 group"
                >
                  <span className="type-body font-semibold text-[#475569] tabular-nums w-6 shrink-0 pt-0.5">
                    {idx + 1}.
                  </span>

                  <p className="flex-1 type-body text-[#0F172A] max-w-[65ch]">
                    {question}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSpeak(question, idx)}
                    aria-label={`Listen to question ${idx + 1}`}
                    title="Listen to examiner pronunciation"
                    className={`w-10 h-10 -my-1.5 rounded-lg flex items-center justify-center shrink-0 ui-transition cursor-pointer ${
                      isSpeaking
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#475569] hover:bg-[#F4F6F9] hover:text-[#0F172A]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div>
          {/* Part 2 Cue Card Prompt */}
          <div className="space-y-4">
            <h3 className="type-heading text-[#0F172A] max-w-[44ch]">
              {cuePrompt}
            </h3>

            <p className="type-body font-medium text-[#475569]">
              You should say:
            </p>

            <ul className="space-y-2.5 pl-5 list-disc marker:text-[#1D4ED8] type-body text-[#0F172A] max-w-[65ch]">
              {cuePoints.map((point, idx) => (
                <li key={idx} className="pl-1">
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Useful vocabulary as clean unboxed typographic text */}
          {vocabularyHints.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
              <h3 className="type-sm font-semibold text-[#0F172A] mb-2">
                Useful vocabulary
              </h3>
              <p className="type-body text-[#475569] max-w-[65ch]">
                {vocabularyHints.join(' · ')}
              </p>
            </div>
          )}

          {/* Part 3 Follow-Up Discussion Disclosure */}
          {part3Questions.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
              <button
                id="btn-toggle-part3"
                type="button"
                onClick={onTogglePart3}
                aria-expanded={part3Expanded}
                className="w-full flex items-center justify-between gap-4 py-1 text-left cursor-pointer group"
              >
                <span className="type-heading text-[#0F172A] group-hover:text-[#1D4ED8] ui-transition tabular-nums">
                  Part 3 follow-up discussion ({part3Questions.length})
                </span>
                <span className="inline-flex items-center gap-1.5 type-sm font-medium text-[#475569] group-hover:text-[#0F172A] shrink-0 ui-transition">
                  <span>{part3Expanded ? 'Hide' : 'Show'}</span>
                  {part3Expanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {part3Expanded && (
                <div className="mt-4">
                  <p className="type-body text-[#475569] max-w-[65ch] mb-4">
                    Explore broader social trends, causes, and comparisons connected to this topic.
                  </p>

                  <ol className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                    {part3Questions.map((q, idx) => {
                      const isSpeaking = speakingIndex === 100 + idx;
                      return (
                        <li
                          key={idx}
                          className="py-4 flex items-start gap-4"
                        >
                          <span className="type-body font-semibold text-[#475569] tabular-nums w-6 shrink-0 pt-0.5">
                            {idx + 1}.
                          </span>

                          <p className="flex-1 type-body text-[#0F172A] max-w-[65ch]">
                            {q}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleSpeak(q, 100 + idx)}
                            aria-label={`Listen to follow-up question ${idx + 1}`}
                            title="Listen to examiner pronunciation"
                            className={`w-10 h-10 -my-1.5 rounded-lg flex items-center justify-center shrink-0 ui-transition cursor-pointer ${
                              isSpeaking
                                ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                : 'text-[#475569] hover:bg-[#F4F6F9] hover:text-[#0F172A]'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
