import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, CloudUpload, Check, AlertCircle, RefreshCw, Trash2, ExternalLink } from 'lucide-react';
import { PartType, AppUser, AudioRecordingItem } from '../types';
import { audioSynth } from '../utils/audio';
import { getOrCreateFolder, uploadAudioToDrive, shareFileWithTeacher } from '../utils/googleDrive';
import { ADMIN_EMAIL } from '../utils/firebaseAuth';
import { saveSharedRecording, saveUserRecordings, getUserRecordings } from '../utils/recordingsStore';

interface AudioRecorderPanelProps {
  currentPart: PartType;
  topicTitle: string;
  user: AppUser | null;
  accessToken: string | null;
  onRequireAuth: () => void;
  onOpenMyRecordings?: () => void;
}

export const AudioRecorderPanel: React.FC<AudioRecorderPanelProps> = ({
  currentPart,
  topicTitle,
  user,
  accessToken,
  onRequireAuth,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isPlayingLocal, setIsPlayingLocal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessLink, setUploadSuccessLink] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showConfirmUpload, setShowConfirmUpload] = useState(false);

  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);

  // Clean up blob url on unmount
  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  // Format seconds into MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = async () => {
    setUploadError(null);
    setUploadSuccessLink(null);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
      setRecordedBlob(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioSynth.playClick(900);

      // Determine supported mime type
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(audioBlob);
        setRecordedBlob(audioBlob);
        setBlobUrl(url);

        // Stop all media tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Please allow microphone access in your browser.';
      setUploadError(`Microphone access error: ${errorMsg}`);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      audioSynth.playClick(600);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  const togglePlayback = () => {
    if (!localAudioRef.current) return;
    if (isPlayingLocal) {
      localAudioRef.current.pause();
      setIsPlayingLocal(false);
    } else {
      localAudioRef.current.play();
      setIsPlayingLocal(true);
    }
  };

  const handleAudioEnded = () => {
    setIsPlayingLocal(false);
  };

  // Upload to Google Drive
  const handleUploadClick = () => {
    if (!user || !accessToken) {
      onRequireAuth();
      return;
    }
    // Show explicit user confirmation dialog
    setShowConfirmUpload(true);
  };

  const executeDriveUpload = async () => {
    if (!recordedBlob || !accessToken || !user) return;
    setShowConfirmUpload(false);
    setIsUploading(true);
    setUploadError(null);

    try {
      audioSynth.playClick(850);
      // 1. Get or create "IELTS Speaking Practice" folder in user's Drive
      const folderId = await getOrCreateFolder(accessToken);

      // 2. Generate clean filename
      const cleanTopic = topicTitle.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const ext = recordedBlob.type.includes('mp4') ? 'mp4' : 'webm';
      const fileName = `IELTS_${currentPart}_${cleanTopic}_${timestamp}.${ext}`;

      // 3. Upload file
      const { fileId, webViewLink } = await uploadAudioToDrive(
        accessToken,
        recordedBlob,
        fileName,
        folderId
      );

      // 4. Share file with teacher / admin
      await shareFileWithTeacher(accessToken, fileId, ADMIN_EMAIL);

      // 5. Store record in student's recordings & admin shared registry
      const newRecording: AudioRecordingItem = {
        id: `rec-${Date.now()}`,
        fileName,
        mimeType: recordedBlob.type,
        durationSeconds: recordingSeconds,
        createdAt: Date.now(),
        topicTitle,
        part: currentPart,
        driveFileId: fileId,
        driveWebViewLink: webViewLink,
        driveFolderId: folderId,
        uploadedAt: Date.now(),
        userEmail: user.email || 'Unknown student',
        userName: user.displayName || user.email || 'Student',
        userId: user.uid,
        isSharedWithAdmin: true,
      };

      // Save to user's list
      const userList = getUserRecordings(user.uid);
      saveUserRecordings(user.uid, [newRecording, ...userList]);

      // Save to shared list so admin can review
      saveSharedRecording(newRecording);

      setUploadSuccessLink(webViewLink);
      audioSynth.playGachaWin();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Upload failed. Please try again.';
      setUploadError(errorMsg);
      audioSynth.playClick(400);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="border border-zinc-700 bg-zinc-950 p-3 sm:p-4 font-mono select-none">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-zinc-600'}`} />
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            PRACTICE AUDIO RECORDER (LOCAL MEMORY & GOOGLE DRIVE)
          </span>
        </div>
        <span className="text-[10px] text-zinc-500 hidden sm:inline">
          {user ? `Signed in as ${user.displayName || user.email}` : 'Sign in to upload to Google Drive'}
        </span>
      </div>

      {/* CONTROLS BAY */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Record / Stop Action */}
        <div className="flex items-center gap-2">
          {!isRecording ? (
            <button
              onClick={handleStartRecording}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider border border-red-400 active:translate-y-0.5 transition-all cursor-pointer shadow-[0_2px_0_#7f1d1d]"
            >
              <Mic className="w-4 h-4" />
              <span>Record Answer</span>
            </button>
          ) : (
            <button
              onClick={handleStopRecording}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-red-400 border border-red-500 font-bold text-xs uppercase tracking-wider animate-pulse active:translate-y-0.5 cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Stop Recording</span>
            </button>
          )}

          {/* Time Counter */}
          <div className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 font-mono text-sm text-amber-400 font-bold min-w-[70px] text-center">
            {formatTime(recordingSeconds)}
          </div>
        </div>

        {/* Local Playback & Reset */}
        {blobUrl && (
          <div className="flex items-center gap-2">
            <audio
              ref={localAudioRef}
              src={blobUrl}
              onEnded={handleAudioEnded}
              className="hidden"
            />
            <button
              onClick={togglePlayback}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs uppercase font-semibold cursor-pointer"
            >
              {isPlayingLocal ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Review Local</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                if (blobUrl) URL.revokeObjectURL(blobUrl);
                setBlobUrl(null);
                setRecordedBlob(null);
                setRecordingSeconds(0);
                setUploadSuccessLink(null);
                setUploadError(null);
              }}
              title="Discard recording"
              className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-red-400 border border-zinc-800 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Upload to Google Drive */}
        {recordedBlob && (
          <div className="flex items-center gap-2">
            {!uploadSuccessLink ? (
              <button
                onClick={handleUploadClick}
                disabled={isUploading}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#0066CC] hover:bg-[#0052a3] text-white font-bold text-xs uppercase tracking-wider border border-blue-400 active:translate-y-0.5 transition-all cursor-pointer shadow-[0_2px_0_#003366] disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Uploading to Drive...</span>
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-4 h-4" />
                    <span>Save to Google Drive</span>
                  </>
                )}
              </button>
            ) : (
              <a
                href={uploadSuccessLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 text-emerald-300 border border-emerald-600 text-xs font-bold uppercase hover:underline"
              >
                <Check className="w-4 h-4" />
                <span>Open in Drive</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* FEEDBACK STATUS & CONFIRMATION MODAL */}
      {uploadError && (
        <div className="mt-3 p-2 bg-red-950/80 border border-red-700 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadSuccessLink && (
        <div className="mt-2.5 text-[11px] text-zinc-400 flex items-center gap-1.5 bg-emerald-950/40 p-2 border border-emerald-800">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            Recording stored in your Google Drive folder <strong>&ldquo;IELTS Speaking Practice&rdquo;</strong> and shared with teacher/admin for review.
          </span>
        </div>
      )}

      {/* EXPLICIT CONFIRMATION MODAL FOR WORKSPACE API DATA UPLOAD */}
      {showConfirmUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-zinc-900 border-2 border-zinc-600 max-w-md w-full p-4 font-mono shadow-2xl">
            <h3 className="text-sm font-bold uppercase text-white mb-2 flex items-center gap-2">
              <CloudUpload className="w-4 h-4 text-blue-400" />
              Upload Audio to Google Drive?
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed mb-4">
              This action will upload your recording ({formatTime(recordingSeconds)}) to an <strong>&ldquo;IELTS Speaking Practice&rdquo;</strong> folder in your personal Google Drive and grant view access to your teacher (<strong>{ADMIN_EMAIL}</strong>) so they can review your speaking response.
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowConfirmUpload(false)}
                className="px-3 py-1.5 bg-zinc-800 text-zinc-300 border border-zinc-700 uppercase font-semibold hover:bg-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeDriveUpload}
                className="px-4 py-1.5 bg-[#0066CC] text-white border border-blue-400 uppercase font-bold hover:bg-[#0052a3] cursor-pointer"
              >
                Confirm &amp; Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
