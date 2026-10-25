import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PartType, LcdColorTheme, SavedQuestion, Part1Topic, Part2Topic, AppUser } from './types';
import { audioSynth } from './utils/audio';
import {
  initAuth,
  signInWithGoogle,
  logOut,
} from './utils/firebaseAuth';
import { getAllPart1Topics, getAllPart2Topics } from './utils/questionStore';
import { HardwareChassis } from './components/HardwareChassis';
import { HeaderModule } from './components/HeaderModule';
import { LcdScreen } from './components/LcdScreen';
import { GachaControls } from './components/GachaControls';
import { QuestionCard } from './components/QuestionCard';
import { AudioRecorderPanel } from './components/AudioRecorderPanel';
import { SavedQuestionsModal } from './components/SavedQuestionsModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { SettingsModal } from './components/SettingsModal';

const LOCAL_STORAGE_SAVED_KEY = 'ielts_forecast_2026_saved_v1';
const LOCAL_STORAGE_THEME_KEY = 'ielts_forecast_2026_lcd_theme';

export default function App() {
  // Authentication & Google Drive Access Token
  const [user, setUser] = useState<AppUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Question Store with Admin Custom Additions
  const [part1TopicsList, setPart1TopicsList] = useState<Part1Topic[]>(() => getAllPart1Topics());
  const [part2TopicsList, setPart2TopicsList] = useState<Part2Topic[]>(() => getAllPart2Topics());

  // Navigation & Mode
  const [currentPart, setCurrentPart] = useState<PartType>('PART_1');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [quarterlyOnly, setQuarterlyOnly] = useState<boolean>(true);
  const [searchTopicQuery, setSearchTopicQuery] = useState<string>('');

  // Indexes in data arrays
  const [part1Index, setPart1Index] = useState<number>(0);
  const [part2Index, setPart2Index] = useState<number>(0);

  // Gacha rolling animation state
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollingText, setRollingText] = useState<string>('');
  const [spinSpeedMs, setSpinSpeedMs] = useState<number>(1200);

  // Part 3 dropdown expansion
  const [part3Expanded, setPart3Expanded] = useState<boolean>(true);

  // LCD Visual Theme
  const [lcdTheme, setLcdTheme] = useState<LcdColorTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_THEME_KEY);
      if (saved === 'AMBER' || saved === 'GREEN' || saved === 'MONO') return saved;
    }
    return 'AMBER';
  });

  // Sound & volume
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.6);

  // Auto-roll cycle
  const [autoRoll, setAutoRoll] = useState<boolean>(false);

  // Practice Timer
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [timerPhase, setTimerPhase] = useState<'PREP' | 'SPEAK' | null>(null);

  // Saved Questions Vault
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(LOCAL_STORAGE_SAVED_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to load saved questions', e);
      }
    }
    return [];
  });
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);

  // Microphone VU level monitor
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(10);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAnimRef = useRef<number | null>(null);

  // Initialize Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (appUser, token) => {
        setUser(appUser);
        if (token) setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Handle Google Sign In
  const handleSignIn = async () => {
    try {
      const res = await signInWithGoogle();
      if (res) {
        setUser(res.appUser);
        setAccessToken(res.accessToken);
        audioSynth.playGachaWin();
      }
    } catch (err) {
      console.error('Sign in failed:', err);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    await logOut();
    setUser(null);
    setAccessToken(null);
  };

  // Reload questions when admin updates or imports
  const handleQuestionsUpdated = () => {
    setPart1TopicsList(getAllPart1Topics());
    setPart2TopicsList(getAllPart2Topics());
  };

  // Persist saved questions
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SAVED_KEY, JSON.stringify(savedQuestions));
    } catch (e) {
      console.error(e);
    }
  }, [savedQuestions]);

  // Persist LCD Theme
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_THEME_KEY, lcdTheme);
  }, [lcdTheme]);

  // Sync AudioSynth
  useEffect(() => {
    audioSynth.setEnabled(soundEnabled);
    audioSynth.setVolume(volume);
  }, [soundEnabled, volume]);

  // Dynamic tag extraction across all questions (including custom additions)
  const availableTags = Array.from(
    new Set([
      ...part1TopicsList.flatMap((t) => t.tags),
      ...part2TopicsList.flatMap((t) => t.tags),
    ])
  ).sort();

  // Filtering function for topics
  const filterTopicItem = (topic: Part1Topic | Part2Topic) => {
    if (quarterlyOnly && !topic.isQuarterlyForecast) {
      return false;
    }
    if (selectedTag !== 'ALL' && !topic.tags.includes(selectedTag)) {
      return false;
    }
    if (searchTopicQuery.trim()) {
      const q = searchTopicQuery.toLowerCase().trim();
      const inTitle = topic.topicTitle.toLowerCase().includes(q);
      const inTags = topic.tags.some((t) => t.toLowerCase().includes(q));
      const inSubtitle = 'subtitle' in topic && topic.subtitle?.toLowerCase().includes(q);
      const inSource = topic.source?.toLowerCase().includes(q);

      let inQuestions = false;
      if ('questions' in topic) {
        inQuestions = (topic as Part1Topic).questions.some((qu) => qu.toLowerCase().includes(q));
      } else if ('cueCard' in topic) {
        const p2 = topic as Part2Topic;
        inQuestions =
          p2.cueCard.prompt.toLowerCase().includes(q) ||
          p2.cueCard.points.some((pt) => pt.toLowerCase().includes(q)) ||
          p2.part3Questions.some((qu) => qu.toLowerCase().includes(q));
      }

      if (!inTitle && !inTags && !inSubtitle && !inSource && !inQuestions) {
        return false;
      }
    }
    return true;
  };

  // Active dataset filtering
  const filteredPart1 = part1TopicsList.filter(filterTopicItem);
  const filteredPart2 = part2TopicsList.filter(filterTopicItem);

  const activePart1List = filteredPart1.length > 0 ? filteredPart1 : part1TopicsList;
  const activePart2List = filteredPart2.length > 0 ? filteredPart2 : part2TopicsList;

  const currentTopic1 = activePart1List[part1Index % activePart1List.length];
  const currentTopic2 = activePart2List[part2Index % activePart2List.length];

  const activeTopic = currentPart === 'PART_1' ? currentTopic1 : currentTopic2;

  const isCurrentSaved = savedQuestions.some(
    (q) => q.topicTitle === activeTopic.topicTitle && q.part === currentPart
  );

  // Timer interval countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            audioSynth.playTimerAlert();
            setTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timerSeconds]);

  // Microphone monitoring handler
  const toggleMic = async () => {
    if (micActive) {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
      }
      if (micAnimRef.current) {
        cancelAnimationFrame(micAnimRef.current);
      }
      setMicActive(false);
      setMicLevel(0);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setMicActive(true);

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 64;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        micAnimRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch {
      setMicActive(true);
      const interval = setInterval(() => {
        setMicLevel(Math.floor(20 + Math.random() * 60));
      }, 200);
      setTimeout(() => clearInterval(interval), 5000);
    }
  };

  // PULL GACHA CORE LOGIC
  const pullGacha = useCallback(() => {
    if (isRolling) return;
    setIsRolling(true);

    const pool = currentPart === 'PART_1' ? activePart1List : activePart2List;
    const totalSteps = 12;
    const stepDuration = spinSpeedMs / totalSteps;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const randomIdx = Math.floor(Math.random() * pool.length);
      const randomTopic = pool[randomIdx];
      setRollingText(randomTopic.topicTitle);
      audioSynth.playReelTick(step);

      if (step >= totalSteps) {
        clearInterval(interval);
        const finalIdx = Math.floor(Math.random() * pool.length);
        if (currentPart === 'PART_1') {
          setPart1Index(finalIdx);
        } else {
          setPart2Index(finalIdx);
          setPart3Expanded(true);
        }
        setIsRolling(false);
        audioSynth.playGachaWin();
      }
    }, stepDuration);
  }, [isRolling, currentPart, activePart1List, activePart2List, spinSpeedMs]);

  // Spacebar hotkey to pull gacha
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        pullGacha();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pullGacha]);

  // Auto-roll ticker
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (autoRoll && !isRolling) {
      timer = setInterval(() => {
        pullGacha();
      }, 8000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [autoRoll, isRolling, pullGacha]);

  // Toggle Save Current Question
  const handleToggleSave = () => {
    if (isCurrentSaved) {
      setSavedQuestions((prev) =>
        prev.filter(
          (q) => !(q.topicTitle === activeTopic.topicTitle && q.part === currentPart)
        )
      );
    } else {
      const newEntry: SavedQuestion = {
        id: `saved-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        part: currentPart,
        topicTitle: activeTopic.topicTitle,
        tags: activeTopic.tags,
        questions:
          currentPart === 'PART_1'
            ? (activeTopic as Part1Topic).questions
            : [(activeTopic as Part2Topic).cueCard.prompt],
        cuePrompt:
          currentPart === 'PART_2'
            ? (activeTopic as Part2Topic).cueCard.prompt
            : undefined,
        cuePoints:
          currentPart === 'PART_2'
            ? (activeTopic as Part2Topic).cueCard.points
            : undefined,
        part3Questions:
          currentPart === 'PART_2'
            ? (activeTopic as Part2Topic).part3Questions
            : undefined,
        isQuarterlyForecast: activeTopic.isQuarterlyForecast,
        source: activeTopic.source,
        savedAt: Date.now(),
        practicedCount: 0,
      };
      setSavedQuestions((prev) => [newEntry, ...prev]);
    }
  };

  // Launch practice timer
  const handleStartTimer = (phase: 'PREP' | 'SPEAK') => {
    setTimerPhase(phase);
    setTimerSeconds(phase === 'PREP' ? 60 : 120);
    setTimerActive(true);
    audioSynth.playClick(1000);
  };

  const handleResetTimer = () => {
    setTimerActive(false);
    setTimerSeconds(0);
    setTimerPhase(null);
    audioSynth.playClick(600);
  };

  // Select question from saved vault to practice
  const handleSelectFromSaved = (saved: SavedQuestion) => {
    setCurrentPart(saved.part);
    if (saved.part === 'PART_1') {
      const idx = part1TopicsList.findIndex((t) => t.topicTitle === saved.topicTitle);
      if (idx !== -1) {
        setPart1Index(idx);
        if (saved.isQuarterlyForecast === false && quarterlyOnly) {
          setQuarterlyOnly(false);
        }
      }
    } else {
      const idx = part2TopicsList.findIndex((t) => t.topicTitle === saved.topicTitle);
      if (idx !== -1) {
        setPart2Index(idx);
        setPart3Expanded(true);
        if (saved.isQuarterlyForecast === false && quarterlyOnly) {
          setQuarterlyOnly(false);
        }
      }
    }
    setSavedQuestions((prev) =>
      prev.map((q) =>
        q.id === saved.id
          ? { ...q, practicedCount: q.practicedCount + 1, lastPracticed: Date.now() }
          : q
      )
    );
  };

  // Update notes
  const handleUpdateNotes = (id: string, notes: string) => {
    setSavedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, notes } : q))
    );
  };

  // Remove saved
  const handleRemoveSaved = (id: string) => {
    setSavedQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const currentPoolTotal = currentPart === 'PART_1' ? part1TopicsList.length : part2TopicsList.length;
  const currentFilteredTotal = currentPart === 'PART_1' ? activePart1List.length : activePart2List.length;

  return (
    <div className="min-h-screen bg-[#0d0d0f] text-[#EDEDED] py-2 sm:py-6 px-2 sm:px-4">
      {/* HARDWARE CHASSIS CONTAINER */}
      <HardwareChassis micActive={micActive} micLevel={micLevel}>
        {/* MODULE 1: HEADER PLATE & BRAND STATUS & AUTH & SEPARATE SETTINGS */}
        <HeaderModule
          savedCount={savedQuestions.length}
          onOpenSavedModal={() => setIsSavedModalOpen(true)}
          micActive={micActive}
          onToggleMic={toggleMic}
          user={user}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* MODULE 2: RETRO LCD MATRIX DISPLAY */}
        <LcdScreen
          currentPart={currentPart}
          selectedTopicTitle={activeTopic.topicTitle}
          selectedSubtitle={
            currentPart === 'PART_1'
              ? (activeTopic as Part1Topic).subtitle
              : 'IELTS Speaking Part 2 Long Turn + Part 3 Follow-up'
          }
          tags={activeTopic.tags}
          isRolling={isRolling}
          rollingText={rollingText}
          theme={lcdTheme}
          totalTopics={currentFilteredTotal}
          currentIndex={currentPart === 'PART_1' ? part1Index : part2Index}
          isSaved={isCurrentSaved}
          hasPart3={currentPart === 'PART_2'}
          part3Expanded={part3Expanded}
          onTogglePart3={() => {
            audioSynth.playClick(800);
            setPart3Expanded(!part3Expanded);
          }}
          frequencyBadge={activeTopic.frequency}
          isQuarterlyForecast={activeTopic.isQuarterlyForecast}
          source={activeTopic.source}
          soundEnabled={soundEnabled}
          onToggleSound={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) audioSynth.playClick(900);
          }}
          timerSeconds={timerSeconds}
          timerActive={timerActive}
          timerPhase={timerPhase}
        />

        {/* MODULE 3: CONDENSED GACHA CONTROLS (DIRECTLY ABOVE TOPIC CARD) */}
        {/* Collapses the random question, part chooser, and database filter into a streamlined control bar */}
        <GachaControls
          currentPart={currentPart}
          onSelectPart={(part) => {
            setCurrentPart(part);
            if (part === 'PART_2') setPart3Expanded(true);
          }}
          onPullGacha={pullGacha}
          isRolling={isRolling}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          availableTags={availableTags}
          quarterlyOnly={quarterlyOnly}
          onToggleQuarterlyOnly={setQuarterlyOnly}
          searchTopicQuery={searchTopicQuery}
          onSearchTopicQueryChange={setSearchTopicQuery}
          totalFilteredCount={currentFilteredTotal}
          totalPoolCount={currentPoolTotal}
        />

        {/* MODULE 4: ACTIVE TOPIC QUESTION CARD & TASK 3 EXPANSION */}
        <QuestionCard
          part={currentPart}
          topicTitle={activeTopic.topicTitle}
          subtitle={
            currentPart === 'PART_1'
              ? (activeTopic as Part1Topic).subtitle
              : undefined
          }
          tags={activeTopic.tags}
          isQuarterlyForecast={activeTopic.isQuarterlyForecast}
          source={activeTopic.source}
          questions={
            currentPart === 'PART_1'
              ? (activeTopic as Part1Topic).questions
              : undefined
          }
          cuePrompt={
            currentPart === 'PART_2'
              ? (activeTopic as Part2Topic).cueCard.prompt
              : undefined
          }
          cuePoints={
            currentPart === 'PART_2'
              ? (activeTopic as Part2Topic).cueCard.points
              : undefined
          }
          part3Questions={
            currentPart === 'PART_2'
              ? (activeTopic as Part2Topic).part3Questions
              : undefined
          }
          vocabularyHints={
            currentPart === 'PART_2'
              ? (activeTopic as Part2Topic).vocabularyHints
              : undefined
          }
          isSaved={isCurrentSaved}
          onToggleSave={handleToggleSave}
          part3Expanded={part3Expanded}
          onTogglePart3={() => {
            audioSynth.playClick(800);
            setPart3Expanded(!part3Expanded);
          }}
          timerActive={timerActive}
          timerSeconds={timerSeconds}
          timerPhase={timerPhase}
          onStartTimer={handleStartTimer}
          onResetTimer={handleResetTimer}
          onTagClick={(tag) => {
            audioSynth.playClick(800);
            setSelectedTag(tag);
          }}
        />

        {/* MODULE 5: IN-MEMORY AUDIO RECORDER & GOOGLE DRIVE CONNECTOR */}
        <AudioRecorderPanel
          currentPart={currentPart}
          topicTitle={activeTopic.topicTitle}
          user={user}
          accessToken={accessToken}
          onRequireAuth={handleSignIn}
        />
      </HardwareChassis>

      {/* DEDICATED SEPARATE SETTINGS MODAL / PAGE */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        spinSpeedMs={spinSpeedMs}
        onSpeedChange={setSpinSpeedMs}
        volume={volume}
        onVolumeChange={setVolume}
        autoRoll={autoRoll}
        onToggleAutoRoll={() => {
          audioSynth.playClick(800);
          setAutoRoll(!autoRoll);
        }}
        theme={lcdTheme}
        onThemeChange={setLcdTheme}
      />

      {/* SAVED QUESTIONS VAULT / PRACTICE SESSIONS MODAL */}
      <SavedQuestionsModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        savedQuestions={savedQuestions}
        onRemove={handleRemoveSaved}
        onSelectForPractice={handleSelectFromSaved}
        onUpdateNotes={handleUpdateNotes}
      />

      {/* ADMINISTRATOR PANEL MODAL (INSTRUCTOR ONLY: lehoangphuc.contact@gmail.com) */}
      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        currentUserEmail={user?.email || null}
        onQuestionsUpdated={handleQuestionsUpdated}
      />
    </div>
  );
}
