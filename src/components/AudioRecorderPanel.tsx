import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Play,
  Pause,
  Download,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { PartType } from '../types';
import { audioSynth } from '../utils/audio';

interface AudioRecorderPanelProps {
  currentPart: PartType;
  topicTitle: string;
  micActive: boolean;
  micLevel: number;
  onToggleMic: () => void;
}

const formatTime = (secs: number) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const AudioRecorderPanel: React.FC<AudioRecorderPanelProps> = ({
  currentPart,
  topicTitle,
  micActive,
  micLevel,
  onToggleMic,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isPlayingLocal, setIsPlayingLocal] = useState(false);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  const handleStartRecording = async () => {
    setRecorderError(null);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
      setRecordedBlob(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioSynth.playClick(900);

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
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : 'Please allow microphone access in your browser.';
      setRecorderError(`Microphone access error: ${errorMsg}`);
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

  const handleDownloadRecording = () => {
    if (!recordedBlob || !blobUrl) return;
    audioSynth.playClick(850);
    const cleanTopic = topicTitle.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const ext = recordedBlob.type.includes('mp4') ? 'mp4' : 'webm';
    const fileName = `IELTS_${currentPart}_${cleanTopic}_${timestamp}.${ext}`;

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    link.click();
  };

  return (
    <section className="bg-white border border-[#DCE3EC] rounded-2xl p-6 space-y-5">
      {/* Header + Mic Level Check Toggle */}
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="type-heading text-[#0F172A]">Voice recorder</h2>
        <button
          type="button"
          onClick={() => {
            audioSynth.playClick(900);
            onToggleMic();
          }}
          className={`type-sm font-medium ui-transition cursor-pointer whitespace-nowrap ${
            micActive ? 'text-[#047857]' : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          {micActive ? 'Stop mic check' : 'Test mic'}
        </button>
      </div>

      {/* Live Microphone Level Bar when active */}
      {micActive && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between type-sm text-[#475569] tabular-nums">
            <span>Microphone input</span>
            <span>{Math.min(100, Math.max(0, micLevel))}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#EBF0F6] overflow-hidden">
            <div
              className="h-full bg-[#047857] rounded-full transition-[width] duration-100 ease-out"
              style={{ width: `${Math.min(100, Math.max(6, micLevel))}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Recording Clock + Primary CTA */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div
            className={`type-heading tabular-nums ${
              isRecording ? 'text-[#DC2626]' : 'text-[#0F172A]'
            }`}
          >
            {formatTime(recordingSeconds)}
          </div>
          <div className="type-sm text-[#475569]">
            {isRecording
              ? 'Recording answer'
              : blobUrl
                ? 'Clip ready on this device'
                : 'Stays private in your browser'}
          </div>
        </div>

        {!isRecording ? (
          <button
            type="button"
            onClick={handleStartRecording}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold whitespace-nowrap shrink-0 ui-transition cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>Record</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStopRecording}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white type-sm font-semibold whitespace-nowrap shrink-0 ui-transition cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>Stop</span>
          </button>
        )}
      </div>

      {/* Local Playback & Device Download Row */}
      {blobUrl && (
        <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
          <audio
            ref={localAudioRef}
            src={blobUrl}
            onEnded={() => setIsPlayingLocal(false)}
            className="hidden"
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={togglePlayback}
              className="inline-flex items-center gap-2 type-sm font-semibold text-[#0F172A] hover:text-[#1D4ED8] ui-transition cursor-pointer"
            >
              {isPlayingLocal ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause playback</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Play recording</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (blobUrl) URL.revokeObjectURL(blobUrl);
                setBlobUrl(null);
                setRecordedBlob(null);
                setRecordingSeconds(0);
                setRecorderError(null);
              }}
              aria-label="Discard recording"
              title="Discard recording"
              className="p-2 rounded-lg text-[#475569] hover:text-[#DC2626] hover:bg-[#FEF2F2] ui-transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {recordedBlob && (
            <button
              type="button"
              onClick={handleDownloadRecording}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EBF0F6] text-[#0F172A] border border-[#DCE3EC] type-sm font-semibold ui-transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#1D4ED8]" />
              <span>Download audio</span>
            </button>
          )}
        </div>
      )}

      {/* Error feedback */}
      {recorderError && (
        <div className="pt-3 border-t border-[#E2E8F0] flex items-start gap-2 type-sm text-[#DC2626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{recorderError}</span>
        </div>
      )}
    </section>
  );
};
