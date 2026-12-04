export type PartType = 'PART_1' | 'PART_2';

export interface Part1Topic {
  id: string;
  topicTitle: string;
  subtitle?: string;
  tags: string[];
  questions: string[];
  frequency: 'HIGH' | 'CORE' | 'PREDICTED_2026';
  isQuarterlyForecast: boolean;
  source?: string;
}

export interface Part2Topic {
  id: string;
  topicTitle: string;
  cueCard: {
    prompt: string;
    points: string[];
  };
  tags: string[];
  part3Questions: string[];
  vocabularyHints?: string[];
  frequency: 'HIGH' | 'CORE' | 'PREDICTED_2026';
  isQuarterlyForecast: boolean;
  source?: string;
}

export interface SavedQuestion {
  id: string;
  part: PartType;
  topicTitle: string;
  tags: string[];
  questions: string[];
  cuePrompt?: string;
  cuePoints?: string[];
  part3Questions?: string[];
  savedAt: number;
  notes?: string;
  practicedCount: number;
  lastPracticed?: number;
  isQuarterlyForecast?: boolean;
  source?: string;
}

export interface RollHistoryItem {
  id: string;
  part: PartType;
  topicTitle: string;
  timestamp: number;
}

export type LcdColorTheme = 'AMBER' | 'GREEN' | 'MONO';
