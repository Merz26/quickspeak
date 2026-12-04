import React from 'react';
import { X } from 'lucide-react';
import { LcdColorTheme } from '../types';
import { audioSynth } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  spinSpeedMs: number;
  onSpeedChange: (speed: number) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  autoRoll: boolean;
  onToggleAutoRoll: () => void;
  theme: LcdColorTheme;
  onThemeChange: (theme: LcdColorTheme) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  spinSpeedMs,
  onSpeedChange,
  volume,
  onVolumeChange,
  autoRoll,
  onToggleAutoRoll,
  theme,
  onThemeChange,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-4"
    >
      <div className="bg-white border border-[#DCE3EC] rounded-2xl max-w-lg w-full p-6 sm:p-8 text-[#0F172A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-[#E2E8F0]">
          <h2 id="settings-modal-title" className="type-heading text-[#0F172A]">
            Preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="p-2 -mr-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F6F9] ui-transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Controls */}
        <div className="py-6 space-y-6">
          {/* Stage Color Palette */}
          <div className="space-y-2">
            <span className="block type-sm font-semibold text-[#0F172A]">
              Topic stage surface
            </span>
            <div
              role="radiogroup"
              aria-label="Topic stage surface"
              className="grid grid-cols-3 p-1 rounded-xl bg-[#EBF0F6]"
            >
              {(
                [
                  { id: 'AMBER', name: 'Oxford cobalt' },
                  { id: 'GREEN', name: 'Forest pine' },
                  { id: 'MONO', name: 'Carbon ink' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={theme === t.id}
                  onClick={() => {
                    audioSynth.playClick(900);
                    onThemeChange(t.id);
                  }}
                  className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap ui-transition cursor-pointer ${
                    theme === t.id
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Draw Speed */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="type-sm font-semibold text-[#0F172A]">
                Topic draw speed
              </span>
              <span className="type-sm text-[#475569] tabular-nums">
                {(spinSpeedMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Topic draw speed"
              className="grid grid-cols-3 p-1 rounded-xl bg-[#EBF0F6]"
            >
              {[
                { label: 'Fast (0.6s)', ms: 600 },
                { label: 'Normal (1.2s)', ms: 1200 },
                { label: 'Slow (2.0s)', ms: 2000 },
              ].map((preset) => (
                <button
                  key={preset.ms}
                  type="button"
                  role="radio"
                  aria-checked={spinSpeedMs === preset.ms}
                  onClick={() => {
                    audioSynth.playClick(850);
                    onSpeedChange(preset.ms);
                  }}
                  className={`py-2 px-3 rounded-lg type-sm font-semibold whitespace-nowrap tabular-nums ui-transition cursor-pointer ${
                    spinSpeedMs === preset.ms
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Feedback Volume */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="type-sm font-semibold text-[#0F172A]">
                Interface audio volume
              </span>
              <span className="type-sm text-[#475569] tabular-nums">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Interface audio volume"
              className="grid grid-cols-4 p-1 rounded-xl bg-[#EBF0F6]"
            >
              {[
                { label: 'Mute', val: 0 },
                { label: '30%', val: 0.3 },
                { label: '70%', val: 0.7 },
                { label: '100%', val: 1.0 },
              ].map((step) => {
                const isActive = Math.abs(volume - step.val) < 0.15;
                return (
                  <button
                    key={step.label}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => {
                      audioSynth.playClick(750 + step.val * 300);
                      onVolumeChange(step.val);
                    }}
                    className={`py-2 px-2 rounded-lg type-sm font-semibold whitespace-nowrap tabular-nums ui-transition cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto-Draw Toggle */}
          <div className="pt-5 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
            <div>
              <div className="type-body font-semibold text-[#0F172A]">
                Automatic topic rotation
              </div>
              <p className="type-sm text-[#475569] mt-0.5">
                Draw a fresh question every 8 seconds for rapid speaking drills.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoRoll}
              aria-label="Toggle automatic topic rotation"
              onClick={() => {
                audioSynth.playClick(800);
                onToggleAutoRoll();
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full ui-transition cursor-pointer ${
                autoRoll ? 'bg-[#1D4ED8]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs ui-transition ${
                  autoRoll ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-5 border-t border-[#E2E8F0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white type-sm font-semibold ui-transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
