import { Part1Topic, Part2Topic } from '../types';
import { PART_1_TOPICS as DEFAULT_PART_1, PART_2_TOPICS as DEFAULT_PART_2 } from '../data/ieltsForecast2026';

const STORAGE_KEY_CUSTOM_P1 = 'ielts_custom_part1_questions_v1';
const STORAGE_KEY_CUSTOM_P2 = 'ielts_custom_part2_questions_v1';

export function getCustomPart1Questions(): Part1Topic[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_P1);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed reading custom Part 1 questions', e);
    return [];
  }
}

export function saveCustomPart1Questions(topics: Part1Topic[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_P1, JSON.stringify(topics));
  } catch (e) {
    console.error('Failed saving custom Part 1 questions', e);
  }
}

export function getCustomPart2Questions(): Part2Topic[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_P2);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed reading custom Part 2 questions', e);
    return [];
  }
}

export function saveCustomPart2Questions(topics: Part2Topic[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_P2, JSON.stringify(topics));
  } catch (e) {
    console.error('Failed saving custom Part 2 questions', e);
  }
}

export function getAllPart1Topics(): Part1Topic[] {
  return [...DEFAULT_PART_1, ...getCustomPart1Questions()];
}

export function getAllPart2Topics(): Part2Topic[] {
  return [...DEFAULT_PART_2, ...getCustomPart2Questions()];
}
