import { AudioRecordingItem } from '../types';

const STORAGE_KEY_SHARED_RECORDINGS = 'ielts_admin_shared_recordings_v1';
const STORAGE_KEY_USER_RECORDINGS_PREFIX = 'ielts_user_recordings_';

export function getSharedRecordings(): AudioRecordingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHARED_RECORDINGS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to get shared recordings', e);
    return [];
  }
}

export function saveSharedRecording(rec: AudioRecordingItem): void {
  try {
    const existing = getSharedRecordings();
    // Dedup by id
    const updated = [rec, ...existing.filter((item) => item.id !== rec.id)];
    localStorage.setItem(STORAGE_KEY_SHARED_RECORDINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save shared recording', e);
  }
}

export function getUserRecordings(userId: string): AudioRecordingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_USER_RECORDINGS_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to get user recordings', e);
    return [];
  }
}

export function saveUserRecordings(userId: string, recordings: AudioRecordingItem[]): void {
  try {
    localStorage.setItem(
      `${STORAGE_KEY_USER_RECORDINGS_PREFIX}${userId}`,
      JSON.stringify(recordings)
    );
  } catch (e) {
    console.error('Failed to save user recordings', e);
  }
}
