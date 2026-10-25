/**
 * Client-Side Google Drive Service
 * 
 * Interacts directly with the Google Drive v3 REST API using client-side OAuth Bearer token:
 * - Finds or creates an "IELTS Speaking Practice" folder in the user's Drive.
 * - Uploads audio recordings (multipart/related).
 * - Shares the uploaded file with the administrator (lehoangphuc.contact@gmail.com) with reader permissions so the admin can review student practice.
 * - Client-side rate limiting to avoid exceeding Google Drive API limits (e.g. max uploads/min).
 */

const FOLDER_NAME = 'IELTS Speaking Practice';

// Simple client-side token bucket rate limiter for Drive API calls
class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private intervalMs: number;

  constructor(maxRequests = 10, intervalMs = 60000) {
    this.maxRequests = maxRequests;
    this.intervalMs = intervalMs;
  }

  canExecute(): boolean {
    const now = Date.now();
    this.requests = this.requests.filter((t) => now - t < this.intervalMs);
    return this.requests.length < this.maxRequests;
  }

  record(): void {
    this.requests.push(Date.now());
  }

  remaining(): number {
    const now = Date.now();
    this.requests = this.requests.filter((t) => now - t < this.intervalMs);
    return Math.max(0, this.maxRequests - this.requests.length);
  }
}

export const driveRateLimiter = new RateLimiter(15, 60000); // 15 uploads per minute

/**
 * Searches for or creates a folder called "IELTS Speaking Practice"
 */
export async function getOrCreateFolder(accessToken: string): Promise<string> {
  const query = encodeURIComponent(
    `name = '${FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );

  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&spaces=drive`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!searchRes.ok) {
    const errText = await searchRes.text();
    throw new Error(`Failed to query Google Drive folder: ${errText}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Create folder if not found
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Failed to create Google Drive folder: ${errText}`);
  }

  const folderData = await createRes.json();
  return folderData.id;
}

/**
 * Upload an audio Blob to the user's Google Drive folder
 */
export async function uploadAudioToDrive(
  accessToken: string,
  blob: Blob,
  fileName: string,
  folderId: string
): Promise<{ fileId: string; webViewLink: string }> {
  if (!driveRateLimiter.canExecute()) {
    throw new Error('Rate limit reached: Maximum 15 uploads per minute. Please wait a moment.');
  }

  driveRateLimiter.record();

  const metadata = {
    name: fileName,
    parents: [folderId],
    description: 'IELTS Speaking practice recording created via IELTS Speaking Coach Gacha',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataContentType = 'application/json; charset=UTF-8';
  const mediaContentType = blob.type || 'audio/webm';

  // Read blob as ArrayBuffer to build multipart body
  const arrayBuffer = await blob.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);

  const multipartHeader = `${delimiter}Content-Type: ${metadataContentType}\r\n\r\n${JSON.stringify(
    metadata
  )}${delimiter}Content-Type: ${mediaContentType}\r\nContent-Transfer-Encoding: base64\r\n\r\n`;

  // Convert binary to base64
  let binary = '';
  const len = uint8Array.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  const base64Data = btoa(binary);

  const fullBody = `${multipartHeader}${base64Data}${closeDelimiter}`;

  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: fullBody,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Failed to upload audio to Google Drive: ${errText}`);
  }

  const result = await uploadRes.json();
  return {
    fileId: result.id,
    webViewLink: result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`,
  };
}

/**
 * Grant teacher/admin read permission on the recording so the teacher can listen to student submissions
 */
export async function shareFileWithTeacher(
  accessToken: string,
  fileId: string,
  teacherEmail: string
): Promise<void> {
  const permRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}/permissions?sendNotificationEmail=false`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'user',
        emailAddress: teacherEmail,
      }),
    }
  );

  if (!permRes.ok) {
    console.warn('Note: Could not grant direct teacher permission via Drive API:', await permRes.text());
  }
}
