import React from 'react';
import { ExternalLink, Mic } from 'lucide-react';

interface HardwareChassisProps {
  children: React.ReactNode;
  micActive: boolean;
  micLevel: number; // 0..100
}

export const HardwareChassis: React.FC<HardwareChassisProps> = ({
  children,
  micActive,
  micLevel,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto p-2 sm:p-4 select-none font-mono">
      {/* Outer Hardware Module Casing - clean edge with no overlapping screws */}
      <div className="relative bg-[#1a1a1e] border-2 border-zinc-700 shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_2px_rgba(255,255,255,0.15)] p-2 sm:p-3 md:p-4 rounded-xs">
        {/* TOP STATUS BAR */}
        <div className="flex items-center justify-between px-2 py-1 mb-2 border-b border-zinc-800 text-[9px] text-zinc-500 font-bold uppercase tracking-wide">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-400">IELTS SPEAKING PRACTICE SYSTEM</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Mic VU Level Meter */}
            {micActive ? (
              <div className="flex items-center gap-1 bg-zinc-950 px-1.5 py-0.5 border border-zinc-800">
                <Mic className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
                <span className="text-[8px] text-emerald-400">MIC:</span>
                <div className="w-12 h-1.5 bg-zinc-900 overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-75"
                    style={{ width: `${Math.min(100, Math.max(8, micLevel))}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* MAIN HARDWARE CONTENT MOUNT */}
        <div className="space-y-3 bg-[#131316] border border-zinc-800 p-2 sm:p-3">
          {children}
        </div>

        {/* FOOTER */}
        <div className="mt-3 pt-2 px-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-zinc-400 font-medium">Sources:</span>
            <a
              href="https://onthiielts.com.vn/bo-de-du-doan-ielts-speaking-forecast-2026/"
              target="_blank"
              rel="noreferrer"
              className="text-amber-400 hover:underline flex items-center gap-1 font-medium"
            >
              <span>Forecast Q4 2026 (onthiielts.com.vn)</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">30 Part 1 Topics &amp; 55 Part 2/3 Cue Cards</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">British Council &amp; IDP IELTS Exam Bank</span>
          </div>
        </div>
      </div>
    </div>
  );
};
