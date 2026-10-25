import React from 'react';
import { Gauge, Volume2, VolumeX, X, Sliders, Moon, Sun, Info } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 font-mono select-none">
      <div className="bg-zinc-950 border-2 border-zinc-700 max-w-lg w-full p-4 sm:p-6 text-zinc-100 shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              SETTINGS &amp; PREFERENCES
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SETTINGS ITEMS */}
        <div className="space-y-5">
          {/* LCD DISPLAY COLOR THEME */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase text-zinc-300 mb-2">
              <span>LCD Matrix Color Palette</span>
              <span className="text-[10px] text-zinc-500 font-normal">Active: {theme}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'AMBER', name: 'Amber Glow', colorClass: 'bg-[#ffb703] text-black' },
                  { id: 'GREEN', name: 'Phosphor Green', colorClass: 'bg-[#10b981] text-black' },
                  { id: 'MONO', name: 'Monochrome', colorClass: 'bg-zinc-100 text-black' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    audioSynth.playClick(900);
                    onThemeChange(t.id);
                  }}
                  className={`p-2 text-xs font-bold uppercase border transition-all cursor-pointer ${
                    theme === t.id
                      ? `${t.colorClass} border-white shadow-[0_2px_0_rgba(0,0,0,0.5)]`
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* GACHA SPIN SPEED */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase text-zinc-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#FF4500]" />
                Randomizer Reel Speed
              </span>
              <span className="text-[#FF4500] font-mono text-xs font-bold">
                {(spinSpeedMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Fast (0.6s)', ms: 600 },
                { label: 'Normal (1.2s)', ms: 1200 },
                { label: 'Slow (2.0s)', ms: 2000 },
              ].map((preset) => (
                <button
                  key={preset.ms}
                  onClick={() => {
                    audioSynth.playClick(850);
                    onSpeedChange(preset.ms);
                  }}
                  className={`p-2 text-xs font-semibold uppercase border transition-all cursor-pointer ${
                    spinSpeedMs === preset.ms
                      ? 'bg-[#FF4500] text-white border-white shadow-[0_2px_0_#992600]'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* AUDIO SYNTH CLICK & BEEP VOLUME */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase text-zinc-300 mb-2">
              <span className="flex items-center gap-1.5">
                {volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
                Hardware Audio Feedback
              </span>
              <span className="text-emerald-400 font-mono text-xs font-bold">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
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
                    onClick={() => {
                      audioSynth.playClick(750 + step.val * 300);
                      onVolumeChange(step.val);
                    }}
                    className={`p-2 text-xs font-semibold uppercase border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white border-white shadow-[0_2px_0_#064e3b]'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* AUTO-ROLL INTERVAL TOGGLE */}
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase text-zinc-200">
                Auto-Roll Carousel
              </div>
              <div className="text-[10px] text-zinc-500 mt-0.5">
                Automatically cycles a new question every 8 seconds for continuous speaking drills.
              </div>
            </div>
            <button
              onClick={() => {
                audioSynth.playClick(800);
                onToggleAutoRoll();
              }}
              className={`px-3 py-1.5 text-xs font-bold uppercase border transition-all cursor-pointer ${
                autoRoll
                  ? 'bg-amber-500 text-black border-white shadow-[0_2px_0_#b45309]'
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {autoRoll ? 'ENABLED (8s)' : 'DISABLED'}
            </button>
          </div>
        </div>

        {/* FOOTER CLOSE */}
        <div className="mt-6 pt-3 border-t border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase border border-zinc-600 cursor-pointer"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
