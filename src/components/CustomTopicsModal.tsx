import React, { useState } from 'react';
import { PartType, Part1Topic, Part2Topic } from '../types';
import {
  saveCustomPart1Questions,
  saveCustomPart2Questions,
  getCustomPart1Questions,
  getCustomPart2Questions,
} from '../utils/questionStore';
import { audioSynth } from '../utils/audio';
import { X } from 'lucide-react';

interface CustomTopicsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionsUpdated: () => void;
}

export const CustomTopicsModal: React.FC<CustomTopicsModalProps> = ({
  isOpen,
  onClose,
  onQuestionsUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'ADD_QUESTION' | 'IMPORT_JSON'>(
    'ADD_QUESTION'
  );

  const [newPart, setNewPart] = useState<PartType>('PART_1');
  const [topicTitle, setTopicTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [tagsString, setTagsString] = useState('');
  const [isQuarterly, setIsQuarterly] = useState(true);
  const [sourceString, setSourceString] = useState('Custom topic');
  const [part1QuestionsString, setPart1QuestionsString] = useState('');
  const [cuePrompt, setCuePrompt] = useState('');
  const [cuePointsString, setCuePointsString] = useState('');
  const [part3QuestionsString, setPart3QuestionsString] = useState('');
  const [vocabString, setVocabString] = useState('');

  const [importJsonRaw, setImportJsonRaw] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Topic title is required.' });
      return;
    }

    const tags = tagsString
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    if (newPart === 'PART_1') {
      const questions = part1QuestionsString
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);

      if (questions.length === 0) {
        setFeedbackMsg({
          type: 'error',
          text: 'Please add at least one Part 1 question.',
        });
        return;
      }

      const newTopic: Part1Topic = {
        id: `custom-p1-${Date.now()}`,
        topicTitle: topicTitle.trim(),
        subtitle: subtitle.trim() || undefined,
        tags: tags.length ? tags : ['Custom'],
        questions,
        frequency: 'HIGH',
        isQuarterlyForecast: isQuarterly,
        source: sourceString || 'Custom',
      };

      const existing = getCustomPart1Questions();
      saveCustomPart1Questions([...existing, newTopic]);
    } else {
      const points = cuePointsString
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);
      const part3Questions = part3QuestionsString
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);
      const vocabularyHints = vocabString
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      if (!cuePrompt.trim()) {
        setFeedbackMsg({
          type: 'error',
          text: 'Please provide a Part 2 cue card prompt.',
        });
        return;
      }

      const newTopic: Part2Topic = {
        id: `custom-p2-${Date.now()}`,
        topicTitle: topicTitle.trim(),
        cueCard: {
          prompt: cuePrompt.trim(),
          points: points.length
            ? points
            : [
                'What it was',
                'When it happened',
                'And explain how you felt about it',
              ],
        },
        tags: tags.length ? tags : ['Custom'],
        part3Questions: part3Questions.length
          ? part3Questions
          : ['Why do people feel this way in general?'],
        vocabularyHints: vocabularyHints.length ? vocabularyHints : undefined,
        frequency: 'HIGH',
        isQuarterlyForecast: isQuarterly,
        source: sourceString || 'Custom',
      };

      const existing = getCustomPart2Questions();
      saveCustomPart2Questions([...existing, newTopic]);
    }

    audioSynth.playGachaWin();
    setFeedbackMsg({
      type: 'success',
      text: `Added "${topicTitle}" to your local ${newPart === 'PART_1' ? 'Part 1' : 'Part 2 & 3'} question pool.`,
    });
    onQuestionsUpdated();

    setTopicTitle('');
    setSubtitle('');
    setTagsString('');
    setPart1QuestionsString('');
    setCuePrompt('');
    setCuePointsString('');
    setPart3QuestionsString('');
    setVocabString('');
  };

  const handleImportJson = () => {
    setFeedbackMsg(null);
    try {
      if (!importJsonRaw.trim()) {
        throw new Error('Please paste JSON topic data first.');
      }
      const parsedData: Record<string, unknown> = JSON.parse(importJsonRaw);

      let p1Count = 0;
      let p2Count = 0;

      const rawP1 = parsedData?.part1 || parsedData?.PART_1;
      if (Array.isArray(rawP1)) {
        const list: Part1Topic[] = rawP1.map(
          (item: Record<string, unknown>, i: number) => ({
            id: (item.id as string) || `custom-p1-imp-${Date.now()}-${i}`,
            topicTitle:
              (item.topicTitle as string) || (item.title as string) || 'Untitled',
            subtitle: item.subtitle as string | undefined,
            tags: Array.isArray(item.tags) ? (item.tags as string[]) : ['Imported'],
            questions: Array.isArray(item.questions)
              ? (item.questions as string[])
              : [(item.questions as string) || 'Sample question'],
            frequency: (item.frequency as Part1Topic['frequency']) || 'HIGH',
            isQuarterlyForecast:
              (item.isQuarterlyForecast as boolean | undefined) ?? true,
            source: (item.source as string) || 'Local JSON import',
          })
        );
        const existing = getCustomPart1Questions();
        saveCustomPart1Questions([...existing, ...list]);
        p1Count = list.length;
      }

      const rawP2 = parsedData?.part2 || parsedData?.PART_2;
      if (Array.isArray(rawP2)) {
        const list: Part2Topic[] = rawP2.map(
          (item: Record<string, unknown>, i: number) => ({
            id: (item.id as string) || `custom-p2-imp-${Date.now()}-${i}`,
            topicTitle:
              (item.topicTitle as string) || (item.title as string) || 'Untitled',
            cueCard: (item.cueCard as Part2Topic['cueCard']) || {
              prompt: (item.prompt as string) || 'Describe a situation...',
              points: Array.isArray(item.points) ? (item.points as string[]) : [],
            },
            tags: Array.isArray(item.tags) ? (item.tags as string[]) : ['Imported'],
            part3Questions: Array.isArray(item.part3Questions)
              ? (item.part3Questions as string[])
              : [],
            vocabularyHints: item.vocabularyHints as string[] | undefined,
            frequency: (item.frequency as Part2Topic['frequency']) || 'HIGH',
            isQuarterlyForecast:
              (item.isQuarterlyForecast as boolean | undefined) ?? true,
            source: (item.source as string) || 'Local JSON import',
          })
        );
        const existing = getCustomPart2Questions();
        saveCustomPart2Questions([...existing, ...list]);
        p2Count = list.length;
      }

      audioSynth.playGachaWin();
      setFeedbackMsg({
        type: 'success',
        text: `Imported ${p1Count} Part 1 topics and ${p2Count} Part 2 topics locally.`,
      });
      onQuestionsUpdated();
      setImportJsonRaw('');
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to parse JSON.';
      setFeedbackMsg({ type: 'error', text: errorMsg });
      audioSynth.playClick(400);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] border border-[#DCE3EC] type-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#1D4ED8] ui-transition';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-topics-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-3 sm:p-6"
    >
      <div className="bg-white border border-[#DCE3EC] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col text-[#0F172A] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="custom-topics-title" className="type-heading text-[#0F172A]">
              Custom topics
            </h2>
            <span className="type-sm text-[#475569]">Saved locally in your browser</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom topics"
            className="p-2 -mr-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F6F9] ui-transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Custom topic actions"
          className="px-6 border-b border-[#E2E8F0] flex items-center gap-6"
        >
          {(
            [
              { id: 'ADD_QUESTION', label: 'Add topic' },
              { id: 'IMPORT_JSON', label: 'Import JSON' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3.5 type-sm font-semibold whitespace-nowrap border-b-2 ui-transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#1D4ED8] text-[#1D4ED8]'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div
            className={`px-6 py-3 type-sm flex items-center justify-between border-b ${
              feedbackMsg.type === 'success'
                ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              aria-label="Dismiss notice"
              className="p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'ADD_QUESTION' && (
            <form onSubmit={handleCreateQuestion} className="space-y-5 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block type-sm font-semibold text-[#0F172A]">
                    Exam section
                  </label>
                  <select
                    value={newPart}
                    onChange={(e) => setNewPart(e.target.value as PartType)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="PART_1">Part 1 (Short Q&amp;A)</option>
                    <option value="PART_2">Part 2 &amp; 3 (Cue card and follow-ups)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block type-sm font-semibold text-[#0F172A]">
                    Question set
                  </label>
                  <select
                    value={isQuarterly ? 'yes' : 'no'}
                    onChange={(e) => setIsQuarterly(e.target.value === 'yes')}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="yes">Forecast 2026</option>
                    <option value="no">Core question bank</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block type-sm font-semibold text-[#0F172A]">
                  Topic title
                </label>
                <input
                  type="text"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="Electric vehicles, Digital wallets, Remote work..."
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block type-sm font-semibold text-[#0F172A]">
                    Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tagsString}
                    onChange={(e) => setTagsString(e.target.value)}
                    placeholder="Technology, Society, Work"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block type-sm font-semibold text-[#0F172A]">
                    Source
                  </label>
                  <input
                    type="text"
                    value={sourceString}
                    onChange={(e) => setSourceString(e.target.value)}
                    placeholder="Personal study list"
                    className={inputClass}
                  />
                </div>
              </div>

              {newPart === 'PART_1' && (
                <div className="space-y-1.5">
                  <label className="block type-sm font-semibold text-[#0F172A]">
                    Part 1 questions (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={part1QuestionsString}
                    onChange={(e) => setPart1QuestionsString(e.target.value)}
                    placeholder="Do you often see electric vehicles in your hometown?&#10;What are the main advantages of driving an electric car?"
                    className={inputClass}
                  />
                </div>
              )}

              {newPart === 'PART_2' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block type-sm font-semibold text-[#0F172A]">
                      Cue card prompt
                    </label>
                    <textarea
                      rows={2}
                      value={cuePrompt}
                      onChange={(e) => setCuePrompt(e.target.value)}
                      placeholder="Describe a piece of technology that you find difficult to use"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block type-sm font-semibold text-[#0F172A]">
                      Cue points (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={cuePointsString}
                      onChange={(e) => setCuePointsString(e.target.value)}
                      placeholder="What the technology is&#10;When you first used it&#10;Why it is difficult to use&#10;And explain how you feel about it"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block type-sm font-semibold text-[#0F172A]">
                      Part 3 follow-up questions (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={part3QuestionsString}
                      onChange={(e) => setPart3QuestionsString(e.target.value)}
                      placeholder="Why do older generations struggle more with digital tools?&#10;How does technology affect daily communication?"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block type-sm font-semibold text-[#0F172A]">
                      Useful vocabulary (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={vocabString}
                      onChange={(e) => setVocabString(e.target.value)}
                      placeholder="steep learning curve, intuitive interface, digital literacy"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold ui-transition cursor-pointer"
                >
                  Add topic to pool
                </button>
              </div>
            </form>
          )}

          {activeTab === 'IMPORT_JSON' && (
            <div className="space-y-5 max-w-2xl">
              <p className="type-body text-[#475569]">
                Paste structured JSON containing part1 and part2 topic arrays to add custom questions to your local browser pool.
              </p>

              <div className="space-y-1.5">
                <label className="block type-sm font-semibold text-[#0F172A]">
                  JSON topic data
                </label>
                <textarea
                  rows={10}
                  value={importJsonRaw}
                  onChange={(e) => setImportJsonRaw(e.target.value)}
                  placeholder={`{\n  "part1": [\n    {\n      "topicTitle": "Artificial Intelligence",\n      "tags": ["Technology"],\n      "questions": ["Have you ever used AI tools?", "Do you think AI helps students?"]\n    }\n  ]\n}`}
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleImportJson}
                  disabled={!importJsonRaw.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold disabled:opacity-50 ui-transition cursor-pointer"
                >
                  Import JSON topics
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
