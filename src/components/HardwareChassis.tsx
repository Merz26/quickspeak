import React from 'react';
import { ExternalLink } from 'lucide-react';

interface HardwareChassisProps {
  children: React.ReactNode;
  part1Count: number;
  part2Count: number;
}

export const HardwareChassis: React.FC<HardwareChassisProps> = ({
  children,
  part1Count,
  part2Count,
}) => {
  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0F172A]">
      <div className="flex-1">{children}</div>

      <footer className="mt-14 border-t border-[#DCE3EC] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 type-sm text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
            <span className="font-semibold text-[#0F172A]">IELTS Forecast 2026</span>
            <span aria-hidden="true">·</span>
            <span>
              {part1Count} Part 1 topics and {part2Count} Part 2 &amp; 3 cue cards
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>British Council &amp; IDP bank</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://onthiielts.com.vn/bo-de-du-doan-ielts-speaking-forecast-2026/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium"
            >
              <span>Forecast Q4 2026 source</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
