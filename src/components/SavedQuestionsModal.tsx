import React, { useState } from 'react';
import { SavedQuestion, PartType } from '../types';
import { Bookmark, Trash2, Play, Search, X, Check, Download, ExternalLink, FileText, ChevronDown, ChevronUp } from 'lucide-react';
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

  // Extract all tags from saved questions
  const allSavedTags = Array.from(
    new Set(savedQuestions.flatMap((q) => q.tags))
  ).sort();

  // Filtered list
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
        let str = `[${idx + 1}] ${item.part === 'PART_1' ? 'PART 1' : 'PART 2 & 3'}: ${item.topicTitle}\n`;
        str += `TAGS: ${item.tags.join(', ')}\n`;
        str += `SAVED AT: ${new Date(item.savedAt).toLocaleDateString()}\n`;
        if (item.part === 'PART_1') {
          str += `QUESTIONS:\n` + item.questions.map((q, i) => `  ${i + 1}. ${q}`).join('\n');
        } else {
          str += `CUE PROMPT: ${item.cuePrompt}\n`;
          if (item.cuePoints) {
            str += `POINTS:\n` + item.cuePoints.map((p) => `  - ${p}`).join('\n');
          }
          if (item.part3Questions && item.part3Questions.length > 0) {
            str += `\nPART 3 QUESTIONS:\n` + item.part3Questions.map((p3, i) => `  ${i + 1}. ${p3}`).join('\n');
          }
        }
        if (item.notes) {
          str += `\nPERSONAL NOTES: ${item.notes}\n`;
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-xs select-none font-mono"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-zinc-900 border-2 border-zinc-600 shadow-[0_10px_30px_rgba(0,0,0,0.8)] text-zinc-100 overflow-hidden">
        {/* MODAL TOP BAR */}
        <div className="flex items-center justify-between px-4 py-3 bg-zinc-950 border-b border-zinc-700">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#FFCC00]" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Saved Questions & Practice Sessions
            </span>
            <span className="px-2 py-0.5 text-[10px] bg-zinc-800 text-amber-400 border border-zinc-700 font-semibold">
              {savedQuestions.length} saved
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportText}
              disabled={savedQuestions.length === 0}
              className="flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 disabled:opacity-40 transition-colors cursor-pointer"
              title="Export all saved questions as .txt file"
            >
              <Download className="w-3 h-3" />
              <span>Export</span>
            </button>

            <button
              onClick={() => {
                audioSynth.playClick(600);
                onClose();
              }}
              className="p-1 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Close saved questions view"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CONTROLS STRIP */}
        <div className="p-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Part & Forecast Scope Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1">
              {(['ALL', 'PART_1', 'PART_2'] as const).map((partMode) => (
                <button
                  key={partMode}
                  onClick={() => {
                    audioSynth.playClick(800);
                    setFilterPart(partMode);
                  }}
                  className={`px-2.5 py-1 text-[10px] uppercase font-bold border transition-colors cursor-pointer ${
                    filterPart === partMode
                      ? 'bg-[#FF4500] text-white border-[#B22200]'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {partMode === 'ALL'
                    ? 'All Parts'
                    : partMode === 'PART_1'
                    ? 'Part 1'
                    : 'Part 2 & 3'}
                </button>
              ))}
            </div>

            <div className="h-4 w-px bg-zinc-700 hidden sm:block" />

            <div className="flex items-center gap-1">
              {[
                { id: 'ALL', label: 'All Forecasts' },
                { id: 'QUARTERLY', label: 'Forecast 2026' },
                { id: 'CORE', label: 'Core Bank' },
              ].map((scope) => (
                <button
                  key={scope.id}
                  onClick={() => {
                    audioSynth.playClick(800);
                    setFilterQuarterly(scope.id as 'ALL' | 'QUARTERLY' | 'CORE');
                  }}
                  className={`px-2 py-1 text-[10px] uppercase font-semibold border transition-colors cursor-pointer ${
                    filterQuarterly === scope.id
                      ? 'bg-amber-400 text-black border-amber-500 font-bold'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search box */}
          <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-700 px-2 py-1 w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic or question..."
              className="w-full bg-transparent text-[11px] text-zinc-200 placeholder-zinc-600 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* TAGS FILTER STRIP */}
        {allSavedTags.length > 0 && (
          <div className="px-3 py-2 bg-zinc-950/70 border-b border-zinc-800 flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <span className="text-zinc-500 uppercase font-semibold shrink-0">
              Filter:
            </span>
            <button
              onClick={() => setSelectedTag('ALL')}
              className={`px-2 py-0.5 uppercase border shrink-0 cursor-pointer ${
                selectedTag === 'ALL'
                  ? 'bg-zinc-200 text-black border-zinc-300 font-bold'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-zinc-200'
              }`}
            >
              All
            </button>
            {allSavedTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  audioSynth.playClick(750);
                  setSelectedTag(tag);
                }}
                className={`px-2 py-0.5 uppercase border shrink-0 cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-[#0066CC] text-white border-[#004080] font-bold'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-zinc-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* QUESTIONS LIST BODY */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 border border-dashed border-zinc-800 p-6">
              <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <div className="text-xs uppercase font-bold">
                {savedQuestions.length === 0
                  ? 'No questions saved yet'
                  : 'No matching questions found'}
              </div>
              <p className="text-[11px] mt-1 text-zinc-500">
                {savedQuestions.length === 0
                  ? 'Randomize a question and click "Save" to build your practice list.'
                  : 'Try clearing your search query or selecting "All" topics.'}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const isExpanded = expandedId === item.id;
              const isEditingNotes = editingNotesId === item.id;

              return (
                <div
                  key={item.id}
                  className="border border-zinc-700 bg-zinc-950 p-3 hover:border-zinc-500 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 uppercase ${
                            item.part === 'PART_1'
                              ? 'bg-[#0066CC] text-white'
                              : 'bg-[#FFCC00] text-black'
                          }`}
                        >
                          {item.part === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}
                        </span>

                        {item.isQuarterlyForecast ? (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 bg-amber-400 text-black">
                            Quarterly Forecast
                          </span>
                        ) : (
                          <span className="text-[9px] font-medium uppercase px-1.5 py-0.2 bg-zinc-900 text-zinc-400 border border-zinc-800">
                            Core Bank
                          </span>
                        )}

                        <span className="text-[10px] text-zinc-500">
                          Saved: {new Date(item.savedAt).toLocaleDateString()}
                        </span>

                        {item.practicedCount > 0 && (
                          <span className="text-[9px] px-1 bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold">
                            Practiced {item.practicedCount}x
                          </span>
                        )}

                        {item.source && (
                          <span className="text-[9px] text-zinc-500 font-mono hidden md:inline">
                            [{item.source}]
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-tight">
                        {item.topicTitle}
                      </h4>

                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] px-1.5 py-0.2 bg-zinc-900 text-zinc-400 border border-zinc-800"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          audioSynth.playClick(950);
                          onSelectForPractice(item);
                          onClose();
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-[#FF4500] hover:bg-[#ff5722] text-white border border-[#B22200] transition-colors cursor-pointer"
                        title="Load this question to practice"
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Practice</span>
                      </button>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="p-1 text-zinc-400 hover:text-white border border-zinc-700 bg-zinc-900 cursor-pointer"
                        title={isExpanded ? 'Collapse' : 'Expand full question'}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => {
                          audioSynth.playClick(400);
                          onRemove(item.id);
                        }}
                        className="p-1 text-zinc-500 hover:text-red-400 border border-zinc-800 hover:border-red-800 transition-colors cursor-pointer"
                        title="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded full questions view */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-zinc-800 space-y-3">
                      {item.part === 'PART_1' ? (
                        <div className="space-y-1.5 pl-2 border-l-2 border-[#0066CC]">
                          {item.questions.map((q, idx) => (
                            <div key={idx} className="text-xs text-zinc-300">
                              <span className="text-[#0066CC] font-bold mr-1">
                                Q{idx + 1}.
                              </span>
                              {q}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <div className="p-2.5 bg-zinc-900 border border-zinc-800">
                            <div className="text-xs font-semibold text-zinc-200 mb-1.5">
                              {item.cuePrompt}
                            </div>
                            {item.cuePoints && (
                              <ul className="text-xs text-zinc-400 space-y-1 pl-2">
                                {item.cuePoints.map((pt, idx) => (
                                  <li key={idx} className="list-disc list-inside">
                                    {pt}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {item.part3Questions && item.part3Questions.length > 0 && (
                            <div className="p-2.5 bg-zinc-900/60 border border-zinc-800">
                              <div className="text-[10px] font-bold uppercase text-emerald-400 mb-1">
                                Part 3 Discussion Questions:
                              </div>
                              <div className="space-y-1">
                                {item.part3Questions.map((p3, idx) => (
                                  <div
                                    key={idx}
                                    className="text-xs text-zinc-300 flex items-start gap-1.5"
                                  >
                                    <span className="text-emerald-500 font-bold shrink-0">
                                      {idx + 1}.
                                    </span>
                                    <span>{p3}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Personal Notes / Vocabulary Section */}
                      <div className="p-2.5 bg-zinc-900/90 border border-zinc-800">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1">
                            <FileText className="w-3 h-3 text-amber-400" />
                            Practice Notes & Key Vocabulary:
                          </span>
                          {!isEditingNotes && (
                            <button
                              onClick={() => {
                                setEditingNotesId(item.id);
                                setNotesInput(item.notes || '');
                              }}
                              className="text-[10px] uppercase font-semibold text-amber-400 hover:underline cursor-pointer"
                            >
                              {item.notes ? 'Edit Notes' : '+ Add Notes'}
                            </button>
                          )}
                        </div>

                        {isEditingNotes ? (
                          <div className="space-y-2 mt-1">
                            <textarea
                              value={notesInput}
                              onChange={(e) => setNotesInput(e.target.value)}
                              placeholder="Write key vocabulary, idioms, ideas, or feedback..."
                              className="w-full h-20 p-2 text-xs bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-hidden"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setEditingNotesId(null)}
                                className="px-2 py-0.5 text-[10px] uppercase font-bold text-zinc-400 hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => {
                                  onUpdateNotes(item.id, notesInput);
                                  setEditingNotesId(null);
                                  audioSynth.playClick(900);
                                }}
                                className="px-3 py-0.5 text-[10px] uppercase font-bold bg-amber-400 text-black font-bold cursor-pointer"
                              >
                                Save Notes
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-300 italic">
                            {item.notes || 'No personal notes recorded yet.'}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="px-4 py-2.5 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between text-[10px] text-zinc-500">
          <span>IELTS Speaking Practice</span>
          <button
            onClick={onClose}
            className="px-3 py-1 uppercase font-bold bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
