import React, { useState } from 'react';
import { PartType, Part1Topic, Part2Topic, AudioRecordingItem } from '../types';
import { ADMIN_EMAIL } from '../utils/firebaseAuth';
import {
  getAllPart1Topics,
  getAllPart2Topics,
  saveCustomPart1Questions,
  saveCustomPart2Questions,
  getCustomPart1Questions,
  getCustomPart2Questions,
} from '../utils/questionStore';
import { getSharedRecordings } from '../utils/recordingsStore';
import { audioSynth } from '../utils/audio';
import {
  ShieldAlert,
  PlusCircle,
  Link,
  UploadCloud,
  FileAudio,
  ExternalLink,
  Trash2,
  X,
  Check,
  AlertTriangle,
  FileQuestion,
  Users,
} from 'lucide-react';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail: string | null;
  onQuestionsUpdated: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  currentUserEmail,
  onQuestionsUpdated,
}) => {
  const isAdmin = currentUserEmail?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const [activeTab, setActiveTab] = useState<'RECORDINGS' | 'ADD_QUESTION' | 'IMPORT_LINK'>('RECORDINGS');

  // Shared student recordings
  const sharedRecordings: AudioRecordingItem[] = getSharedRecordings();

  // New question form state
  const [newPart, setNewPart] = useState<PartType>('PART_1');
  const [topicTitle, setTopicTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [tagsString, setTagsString] = useState('');
  const [isQuarterly, setIsQuarterly] = useState(true);
  const [sourceString, setSourceString] = useState('Admin Custom Import');
  const [part1QuestionsString, setPart1QuestionsString] = useState('');
  // Part 2 fields
  const [cuePrompt, setCuePrompt] = useState('');
  const [cuePointsString, setCuePointsString] = useState('');
  const [part3QuestionsString, setPart3QuestionsString] = useState('');
  const [vocabString, setVocabString] = useState('');

  // Link import state
  const [importJsonUrl, setImportJsonUrl] = useState('');
  const [importJsonRaw, setImportJsonRaw] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  // If user is not admin, show access denied
  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
        <div className="bg-zinc-900 border-2 border-red-600 max-w-md w-full p-6 text-zinc-100 shadow-2xl">
          <div className="flex items-center gap-3 text-red-500 mb-3">
            <ShieldAlert className="w-8 h-8" />
            <h3 className="text-base font-bold uppercase">Restricted Access</h3>
          </div>
          <p className="text-xs text-zinc-300 mb-4 leading-relaxed">
            The Teacher &amp; Administrator Panel is restricted exclusively to the designated course instructor (<strong>{ADMIN_EMAIL}</strong>).
          </p>
          <div className="text-[11px] bg-zinc-950 p-2 border border-zinc-800 text-zinc-400 mb-5">
            Your current authenticated account: <br />
            <span className="text-amber-400 font-bold">{currentUserEmail || 'Not signed in'}</span>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase border border-zinc-600 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // Handle manual question creation
  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Topic title is required.' });
      return;
    }

    const tags = tagsString
      .split(',')
      .map((t) => t.trim().toUpperCase().replace(/^#/, ''))
      .filter(Boolean);

    if (newPart === 'PART_1') {
      const questions = part1QuestionsString
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);

      if (questions.length === 0) {
        setFeedbackMsg({ type: 'error', text: 'Please add at least 1 Part 1 question.' });
        return;
      }

      const newTopic: Part1Topic = {
        id: `custom-p1-${Date.now()}`,
        topicTitle: topicTitle.trim(),
        subtitle: subtitle.trim() || undefined,
        tags: tags.length ? tags : ['CUSTOM'],
        questions,
        frequency: 'HIGH',
        isQuarterlyForecast: isQuarterly,
        source: sourceString || 'Admin Custom',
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
        setFeedbackMsg({ type: 'error', text: 'Please provide a Part 2 cue card prompt.' });
        return;
      }

      const newTopic: Part2Topic = {
        id: `custom-p2-${Date.now()}`,
        topicTitle: topicTitle.trim(),
        cueCard: {
          prompt: cuePrompt.trim(),
          points: points.length ? points : ['You should say what it was', 'When it happened', 'And explain how you felt'],
        },
        tags: tags.length ? tags : ['CUSTOM'],
        part3Questions: part3Questions.length ? part3Questions : ['Why do people feel this way in general?'],
        vocabularyHints: vocabularyHints.length ? vocabularyHints : undefined,
        frequency: 'HIGH',
        isQuarterlyForecast: isQuarterly,
        source: sourceString || 'Admin Custom',
      };

      const existing = getCustomPart2Questions();
      saveCustomPart2Questions([...existing, newTopic]);
    }

    audioSynth.playGachaWin();
    setFeedbackMsg({ type: 'success', text: `Successfully added topic "${topicTitle}" to ${newPart} pool!` });
    onQuestionsUpdated();

    // Reset form
    setTopicTitle('');
    setSubtitle('');
    setTagsString('');
    setPart1QuestionsString('');
    setCuePrompt('');
    setCuePointsString('');
    setPart3QuestionsString('');
    setVocabString('');
  };

  // Handle Import from URL or Raw JSON
  const handleImportJson = async () => {
    setFeedbackMsg(null);
    setImportLoading(true);

    try {
      let parsedData: any = null;
      if (importJsonUrl.trim()) {
        const res = await fetch(importJsonUrl.trim());
        if (!res.ok) throw new Error(`HTTP error ${res.status} fetching question link`);
        parsedData = await res.json();
      } else if (importJsonRaw.trim()) {
        parsedData = JSON.parse(importJsonRaw);
      } else {
        throw new Error('Please enter a URL or paste raw JSON questions.');
      }

      let p1Count = 0;
      let p2Count = 0;

      if (Array.isArray(parsedData.part1) || Array.isArray(parsedData.PART_1)) {
        const list: Part1Topic[] = (parsedData.part1 || parsedData.PART_1).map((item: any, i: number) => ({
          id: item.id || `custom-p1-imp-${Date.now()}-${i}`,
          topicTitle: item.topicTitle || item.title || 'Untitled',
          subtitle: item.subtitle,
          tags: Array.isArray(item.tags) ? item.tags : ['IMPORTED'],
          questions: Array.isArray(item.questions) ? item.questions : [item.questions || 'Sample question'],
          frequency: item.frequency || 'HIGH',
          isQuarterlyForecast: item.isQuarterlyForecast ?? true,
          source: item.source || 'Imported via Admin URL',
        }));
        const existing = getCustomPart1Questions();
        saveCustomPart1Questions([...existing, ...list]);
        p1Count = list.length;
      }

      if (Array.isArray(parsedData.part2) || Array.isArray(parsedData.PART_2)) {
        const list: Part2Topic[] = (parsedData.part2 || parsedData.PART_2).map((item: any, i: number) => ({
          id: item.id || `custom-p2-imp-${Date.now()}-${i}`,
          topicTitle: item.topicTitle || item.title || 'Untitled',
          cueCard: item.cueCard || {
            prompt: item.prompt || 'Describe a situation...',
            points: Array.isArray(item.points) ? item.points : [],
          },
          tags: Array.isArray(item.tags) ? item.tags : ['IMPORTED'],
          part3Questions: Array.isArray(item.part3Questions) ? item.part3Questions : [],
          vocabularyHints: item.vocabularyHints,
          frequency: item.frequency || 'HIGH',
          isQuarterlyForecast: item.isQuarterlyForecast ?? true,
          source: item.source || 'Imported via Admin URL',
        }));
        const existing = getCustomPart2Questions();
        saveCustomPart2Questions([...existing, ...list]);
        p2Count = list.length;
      }

      audioSynth.playGachaWin();
      setFeedbackMsg({
        type: 'success',
        text: `Import successful: Added ${p1Count} Part 1 topics and ${p2Count} Part 2 topics!`,
      });
      onQuestionsUpdated();
      setImportJsonUrl('');
      setImportJsonRaw('');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to import JSON.';
      setFeedbackMsg({ type: 'error', text: errorMsg });
      audioSynth.playClick(400);
    } finally {
      setImportLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4 font-mono select-none">
      <div className="bg-zinc-950 border-2 border-zinc-700 max-w-4xl w-full max-h-[92vh] flex flex-col text-zinc-100 shadow-2xl">
        {/* HEADER */}
        <div className="p-3 sm:p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-amber-400" />
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
              INSTRUCTOR &amp; ADMIN PANEL
            </h2>
            <span className="px-2 py-0.5 bg-amber-400 text-black text-[10px] font-bold uppercase">
              {currentUserEmail}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex items-center border-b border-zinc-800 bg-zinc-900/60 text-xs">
          <button
            onClick={() => setActiveTab('RECORDINGS')}
            className={`flex items-center gap-1.5 px-4 py-2.5 font-bold uppercase border-r border-zinc-800 transition-colors cursor-pointer ${
              activeTab === 'RECORDINGS'
                ? 'bg-zinc-950 text-amber-400 border-b-2 border-b-amber-400'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Student Practice Recordings ({sharedRecordings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('ADD_QUESTION')}
            className={`flex items-center gap-1.5 px-4 py-2.5 font-bold uppercase border-r border-zinc-800 transition-colors cursor-pointer ${
              activeTab === 'ADD_QUESTION'
                ? 'bg-zinc-950 text-amber-400 border-b-2 border-b-amber-400'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Single Question</span>
          </button>

          <button
            onClick={() => setActiveTab('IMPORT_LINK')}
            className={`flex items-center gap-1.5 px-4 py-2.5 font-bold uppercase transition-colors cursor-pointer ${
              activeTab === 'IMPORT_LINK'
                ? 'bg-zinc-950 text-amber-400 border-b-2 border-b-amber-400'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Link className="w-3.5 h-3.5" />
            <span>Import Questions via Link/JSON</span>
          </button>
        </div>

        {/* FEEDBACK BANNER */}
        {feedbackMsg && (
          <div
            className={`p-2.5 text-xs flex items-center justify-between ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-950 text-emerald-300 border-b border-emerald-800'
                : 'bg-red-950 text-red-300 border-b border-red-800'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button onClick={() => setFeedbackMsg(null)} className="text-zinc-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* TAB CONTENTS */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: STUDENT RECORDINGS */}
          {activeTab === 'RECORDINGS' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-zinc-400">
                  Recordings submitted by students from their individual Google Drive folders. Direct access links allow the instructor to listen and grade responses.
                </p>
                <span className="text-[10px] text-zinc-500 font-mono">
                  Total: {sharedRecordings.length}
                </span>
              </div>

              {sharedRecordings.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-zinc-800 text-zinc-500 text-xs">
                  No student recordings have been uploaded to Google Drive yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {sharedRecordings.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-3 hover:border-zinc-600 transition-colors"
                    >
                      <div className="flex-1 min-w-[200px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 ${
                              rec.part === 'PART_1'
                                ? 'bg-[#0066CC] text-white'
                                : 'bg-[#FFCC00] text-black'
                            }`}
                          >
                            {rec.part === 'PART_1' ? 'Part 1' : 'Part 2 & 3'}
                          </span>
                          <span className="text-xs font-bold text-amber-300">
                            {rec.userName || rec.userEmail}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono">
                            {new Date(rec.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-zinc-100 uppercase">
                          Topic: {rec.topicTitle}
                        </h4>
                        <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                          Duration: {rec.durationSeconds}s • File: {rec.fileName}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {rec.driveWebViewLink && (
                          <a
                            href={rec.driveWebViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0066CC] hover:bg-[#0052a3] text-white font-bold text-xs uppercase border border-blue-400 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
                          >
                            <FileAudio className="w-3.5 h-3.5" />
                            <span>Listen in Drive</span>
                            <ExternalLink className="w-3 h-3 ml-0.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ADD SINGLE QUESTION */}
          {activeTab === 'ADD_QUESTION' && (
            <form onSubmit={handleCreateQuestion} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Part selector */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Exam Part
                  </label>
                  <select
                    value={newPart}
                    onChange={(e) => setNewPart(e.target.value as PartType)}
                    className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  >
                    <option value="PART_1">Part 1 (Short Q&amp;A)</option>
                    <option value="PART_2">Part 2 &amp; 3 (Cue Card + Follow-ups)</option>
                  </select>
                </div>

                {/* Forecast attribute */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Quarterly Forecast?
                  </label>
                  <select
                    value={isQuarterly ? 'yes' : 'no'}
                    onChange={(e) => setIsQuarterly(e.target.value === 'yes')}
                    className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-amber-400 font-bold focus:outline-hidden"
                  >
                    <option value="yes">Yes - Forecast 2026</option>
                    <option value="no">No - Core Question Bank</option>
                  </select>
                </div>
              </div>

              {/* Topic Title */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                  Topic Title *
                </label>
                <input
                  type="text"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="e.g. Electric Vehicles, Digital Wallets, Remote Work..."
                  className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  required
                />
              </div>

              {/* Tags & Source */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Tags (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tagsString}
                    onChange={(e) => setTagsString(e.target.value)}
                    placeholder="e.g. TECH, SOCIETY, WORK"
                    className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Source
                  </label>
                  <input
                    type="text"
                    value={sourceString}
                    onChange={(e) => setSourceString(e.target.value)}
                    placeholder="e.g. Teacher Course Pack, British Council 2026"
                    className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              {/* PART 1 QUESTIONS */}
              {newPart === 'PART_1' && (
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Part 1 Questions (One per line) *
                  </label>
                  <textarea
                    rows={4}
                    value={part1QuestionsString}
                    onChange={(e) => setPart1QuestionsString(e.target.value)}
                    placeholder="Do you often use electric vehicles in your hometown?&#10;What are the main advantages of driving an EV?&#10;Do you think electric cars will completely replace petrol cars?"
                    className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
              )}

              {/* PART 2 & 3 FIELDS */}
              {newPart === 'PART_2' && (
                <>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                      Cue Card Prompt *
                    </label>
                    <textarea
                      rows={2}
                      value={cuePrompt}
                      onChange={(e) => setCuePrompt(e.target.value)}
                      placeholder="Describe a piece of technology that you find difficult to use..."
                      className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                      Cue Points (One per line)
                    </label>
                    <textarea
                      rows={3}
                      value={cuePointsString}
                      onChange={(e) => setCuePointsString(e.target.value)}
                      placeholder="What the technology is&#10;When you first used it&#10;Why it is difficult to use&#10;And explain how you feel about it"
                      className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                      Part 3 Discussion Questions (One per line)
                    </label>
                    <textarea
                      rows={3}
                      value={part3QuestionsString}
                      onChange={(e) => setPart3QuestionsString(e.target.value)}
                      placeholder="Why do older generations struggle more with digital gadgets?&#10;How does technology affect the way people communicate?"
                      className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                      Vocabulary &amp; Idiom Hints (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={vocabString}
                      onChange={(e) => setVocabString(e.target.value)}
                      placeholder="e.g. steep learning curve, intuitive UI, technophobe"
                      className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider border border-amber-300 cursor-pointer shadow-[0_2px_0_#b45309]"
                >
                  Save &amp; Add to Pool
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: IMPORT VIA LINK OR RAW JSON */}
          {activeTab === 'IMPORT_LINK' && (
            <div className="space-y-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                <span className="font-bold text-amber-400">Import Format:</span> Provide a URL pointing to a JSON question feed or paste raw JSON directly. Format supports <code>part1</code> and <code>part2</code> topic lists.
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                  Question Feed URL (Direct HTTPS JSON link)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={importJsonUrl}
                    onChange={(e) => setImportJsonUrl(e.target.value)}
                    placeholder="https://example.com/ielts_speaking_2026.json"
                    className="flex-1 bg-zinc-900 border border-zinc-700 p-2 text-xs text-white focus:outline-hidden"
                  />
                  <button
                    onClick={handleImportJson}
                    disabled={importLoading || !importJsonUrl.trim()}
                    className="px-4 py-2 bg-[#0066CC] hover:bg-[#0052a3] text-white font-bold text-xs uppercase border border-blue-400 disabled:opacity-50 cursor-pointer"
                  >
                    {importLoading ? 'Fetching...' : 'Fetch & Import'}
                  </button>
                </div>
              </div>

              <div className="text-center text-[10px] text-zinc-500 uppercase tracking-widest">
                — OR PASTE RAW JSON BELOW —
              </div>

              <div>
                <textarea
                  rows={8}
                  value={importJsonRaw}
                  onChange={(e) => setImportJsonRaw(e.target.value)}
                  placeholder={`{
  "part1": [
    {
      "topicTitle": "Artificial Intelligence",
      "tags": ["TECH", "AI"],
      "questions": ["Have you ever used generative AI?", "Do you think AI helps students?"]
    }
  ],
  "part2": [
    {
      "topicTitle": "An AI Application",
      "cueCard": { "prompt": "Describe an AI tool you use...", "points": ["What it does", "How often you use it"] },
      "part3Questions": ["Will AI replace human jobs?"]
    }
  ]
}`}
                  className="w-full bg-zinc-900 border border-zinc-700 p-2 text-xs font-mono text-zinc-200 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleImportJson}
                  disabled={importLoading || (!importJsonUrl.trim() && !importJsonRaw.trim())}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase border border-emerald-400 disabled:opacity-50 cursor-pointer shadow-[0_2px_0_#064e3b]"
                >
                  {importLoading ? 'Processing...' : 'Import JSON Questions'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
