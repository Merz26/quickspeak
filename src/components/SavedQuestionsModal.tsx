import React, { useState } from 'react';
import { SavedQuestion, PartType } from '../types';
import {
  Bookmark,
  Trash2,
  Play,
  Search,
  X,
  Download,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface SavedQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedQuestions: SavedQuestion[];
  onRemove: (id: string) => void;
  onSelectForPractice: (question: SavedQuestion) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

export const SavedQuestionsModal: React.FC<SavedQuestionsModalProps> = ({
  isOpen,
  onClose,
  savedQuestions,
  onRemove,
  onSelectForPractice,
  onUpdateNotes,
}) => {
  const [filterPart, setFilterPart] = useState<'ALL' | PartType>('ALL');
  const [filterQuarterly, setFilterQuarterly] = useState<'ALL' | 'QUARTERLY' | 'CORE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesInput, setNotesInput] = useState('');

  if (!isOpen) return null;

  const allSavedTags = Array.from(
    new Set(savedQuestions.flatMap((q) => q.tags))
  ).sort();

  const filtered = savedQuestions.filter((item) => {
    if (filterPart !== 'ALL' && item.part !== filterPart) return false;
    if (filterQuarterly === 'QUARTERLY' && !item.isQuarterlyForecast) return false;
    if (filterQuarterly === 'CORE' && item.isQuarterlyForecast) return false;
    if (selectedTag !== 'ALL' && !item.tags.includes(selectedTag)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.topicTitle.toLowerCase().includes(q);
      const matchQuestions = item.questions.some((txt) =>
        txt.toLowerCase().includes(q)
      );
      const matchPart3 = item.part3Questions?.some((txt) =>
        txt.toLowerCase().includes(q)
      );
      const matchSource = item.source?.toLowerCase().includes(q);
      if (!matchTitle && !matchQuestions && !matchPart3 && !matchSource) return false;
    }
    return true;
  });

  const handleExportText = () => {
    audioSynth.playClick(900);
    const content = savedQuestions
      .map((item, idx) => {
        let str = `[${idx + 1}] ${item.part === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}: ${item.topicTitle}\n`;
        str += `Tags: ${item.tags.join(', ')}\n`;
        str += `Saved: ${new Date(item.savedAt).toLocaleDateString()}\n`;
        if (item.part === 'PART_1') {
          str += `Questions:\n` + item.questions.map((q, i) => `  ${i + 1}. ${q}`).join('\n');
        } else {
          str += `Cue prompt: ${item.cuePrompt}\n`;
          if (item.cuePoints) {
            str += `Points:\n` + item.cuePoints.map((p) => `  - ${p}`).join('\n');
          }
          if (item.part3Questions && item.part3Questions.length > 0) {
            str += `\nPart 3 questions:\n` + item.part3Questions.map((p3, i) => `  ${i + 1}. ${p3}`).join('\n');
          }
        }
        if (item.notes) {
          str += `\nPersonal notes: ${item.notes}\n`;
        }
        return str + '\n----------------------------------------\n';
      })
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IELTS_Speaking_2026_Saved_Deck_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="saved-questions-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/60 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col bg-white border border-[#DCE3EC] rounded-2xl shadow-2xl text-[#0F172A] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E2E8F0]">
          <div className="flex items-baseline gap-3">
            <h2 id="saved-modal-title" className="type-heading text-[#0F172A]">
              Saved question bank
            </h2>
            <span className="type-sm text-[#475569] tabular-nums">
              {savedQuestions.length} saved
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleExportText}
              disabled={savedQuestions.length === 0}
              className="inline-flex items-center gap-1.5 type-sm font-medium text-[#1D4ED8] hover:underline disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export text</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioSynth.playClick(600);
                onClose();
              }}
              aria-label="Close saved question bank"
              className="p-2 -mr-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F6F9] ui-transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="px-6 py-4 bg-[#F4F6F9] border-b border-[#E2E8F0] space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Part Segmented Filter */}
            <div
              role="tablist"
              aria-label="Filter saved questions by exam part"
              className="inline-grid grid-cols-3 p-1 rounded-xl bg-[#EBF0F6]"
            >
              {(['ALL', 'PART_1', 'PART_2'] as const).map((partMode) => (
                <button
                  key={partMode}
                  type="button"
                  role="tab"
                  aria-selected={filterPart === partMode}
                  onClick={() => {
                    audioSynth.playClick(800);
                    setFilterPart(partMode);
                  }}
                  className={`px-3 py-1.5 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                    filterPart === partMode
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {partMode === 'ALL'
                    ? 'All parts'
                    : partMode === 'PART_1'
                      ? 'Part 1'
                      : 'Part 2 & 3'}
                </button>
              ))}
            </div>

            {/* Scope Select */}
            <select
              aria-label="Filter by question set"
              value={filterQuarterly}
              onChange={(e) => {
                audioSynth.playClick(800);
                setFilterQuarterly(e.target.value as 'ALL' | 'QUARTERLY' | 'CORE');
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE3EC] type-sm text-[#0F172A] cursor-pointer"
            >
              <option value="ALL">All sets</option>
              <option value="QUARTERLY">Forecast 2026</option>
              <option value="CORE">Core bank</option>
            </select>

            {/* Tag Select */}
            {allSavedTags.length > 0 && (
              <select
                aria-label="Filter by category"
                value={selectedTag}
                onChange={(e) => {
                  audioSynth.playClick(750);
                  setSelectedTag(e.target.value);
                }}
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE3EC] type-sm text-[#0F172A] cursor-pointer"
              >
                <option value="ALL">All categories</option>
                {allSavedTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            )}

            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] flex items-center">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved topics..."
                className="w-full pl-10 pr-8 py-2 rounded-xl bg-white border border-[#DCE3EC] type-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] ui-transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hairline-Divided Saved List */}
        <div className="flex-1 overflow-y-auto px-6">
          {filtered.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Bookmark className="w-7 h-7 mx-auto text-[#94A3B8]" />
              <p className="type-body font-semibold text-[#0F172A]">
                {savedQuestions.length === 0
                  ? 'No saved topics yet'
                  : 'No matching saved topics'}
              </p>
              <p className="type-sm text-[#475569] max-w-md mx-auto">
                {savedQuestions.length === 0
                  ? 'Save any topic from the practice stage to build your personal revision deck and keep speaking notes.'
                  : 'Try clearing your search or switching back to all parts.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {filtered.map((item) => {
                const isExpanded = expandedId === item.id;
                const isEditingNotes = editingNotesId === item.id;

                return (
                  <div key={item.id} className="py-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="type-body font-semibold text-[#0F172A]">
                          {item.topicTitle}
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 type-sm text-[#475569] tabular-nums">
                          <span className="font-medium text-[#0F172A]">
                            {item.part === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.isQuarterlyForecast ? 'Forecast 2026' : 'Core bank'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Saved {new Date(item.savedAt).toLocaleDateString()}</span>
                          {item.practicedCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#047857] font-medium">
                                Practiced {item.practicedCount}x
                              </span>
                            </>
                          )}
                        </div>

                        {item.tags.length > 0 && (
                          <div className="mt-1 type-sm text-[#64748B]">
                            {item.tags.join(' · ')}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            audioSynth.playClick(950);
                            onSelectForPractice(item);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold ui-transition cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Practice</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                          className="p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F6F9] ui-transition cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            audioSynth.playClick(400);
                            onRemove(item.id);
                          }}
                          aria-label="Remove saved topic"
                          className="p-2 rounded-lg text-[#475569] hover:text-[#DC2626] hover:bg-[#FEF2F2] ui-transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-4">
                        {item.part === 'PART_1' ? (
                          <ol className="space-y-2 type-body text-[#0F172A] max-w-[65ch]">
                            {item.questions.map((q, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="text-[#475569] font-semibold tabular-nums">
                                  {idx + 1}.
                                </span>
                                <span>{q}</span>
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <div className="space-y-4">
                            <div>
                              <p className="type-body font-semibold text-[#0F172A]">
                                {item.cuePrompt}
                              </p>
                              {item.cuePoints && (
                                <ul className="mt-2 space-y-1.5 pl-5 list-disc type-body text-[#475569]">
                                  {item.cuePoints.map((pt, idx) => (
                                    <li key={idx}>{pt}</li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {item.part3Questions && item.part3Questions.length > 0 && (
                              <div className="pt-3 border-t border-[#E2E8F0]">
                                <div className="type-sm font-semibold text-[#0F172A] mb-2">
                                  Part 3 follow-up questions
                                </div>
                                <ol className="space-y-1.5 type-body text-[#475569]">
                                  {item.part3Questions.map((p3, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="tabular-nums font-medium">{idx + 1}.</span>
                                      <span>{p3}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Practice Notes */}
                        <div className="pt-4 border-t border-[#E2E8F0]">
                          <div className="flex items-center justify-between mb-2">
                            <span className="type-sm font-semibold text-[#0F172A]">
                              Practice notes
                            </span>
                            {!isEditingNotes && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNotesId(item.id);
                                  setNotesInput(item.notes || '');
                                }}
                                className="type-sm font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                              >
                                {item.notes ? 'Edit notes' : 'Add notes'}
                              </button>
                            )}
                          </div>

                          {isEditingNotes ? (
                            <div className="space-y-2.5">
                              <textarea
                                value={notesInput}
                                onChange={(e) => setNotesInput(e.target.value)}
                                placeholder="Write key vocabulary, idioms, ideas, or self-feedback..."
                                rows={3}
                                className="w-full p-3 rounded-xl bg-[#F4F6F9] border border-[#DCE3EC] type-body text-[#0F172A] focus:bg-white focus:border-[#1D4ED8] ui-transition"
                              />
                              <div className="flex items-center justify-end gap-3">
                                <button
                                  type="button"
                                  onClick={() => setEditingNotesId(null)}
                                  className="px-3 py-1.5 type-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateNotes(item.id, notesInput);
                                    setEditingNotesId(null);
                                    audioSynth.playClick(900);
                                  }}
                                  className="px-4 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold ui-transition cursor-pointer"
                                >
                                  Save notes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="type-body text-[#475569]">
                              {item.notes || 'No personal notes recorded yet.'}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F4F6F9] border-t border-[#E2E8F0] flex items-center justify-between">
          <span className="type-sm text-[#475569] tabular-nums">
            Showing {filtered.length} of {savedQuestions.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-[#EBF0F6] text-[#0F172A] border border-[#DCE3EC] type-sm font-semibold ui-transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
