import React, { useEffect, useState } from 'react';
import { PartType } from '../types';
import { Menu, X } from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface HeaderModuleProps {
  currentPart: PartType;
  onSelectPart: (part: PartType) => void;
  savedCount: number;
  onOpenSavedModal: () => void;
  onOpenCustomTopics: () => void;
  onOpenSettings: () => void;
}

export const HeaderModule: React.FC<HeaderModuleProps> = ({
  currentPart,
  onSelectPart,
  savedCount,
  onOpenSavedModal,
  onOpenCustomTopics,
  onOpenSettings,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectPart = (part: PartType) => {
    audioSynth.playClick(part === 'PART_1' ? 850 : 950);
    onSelectPart(part);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (active = false) =>
    `type-sm font-medium whitespace-nowrap shrink-0 ui-transition cursor-pointer py-1 border-b-2 ${
      scrolled
        ? active
          ? 'text-[#0F172A] border-[#1D4ED8]'
          : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:border-[#CBD5E1]'
        : active
          ? 'text-white border-white'
          : 'text-white/80 border-transparent hover:text-white hover:border-white/50'
    }`;

  return (
    <header
      id="site-header"
      className={`fixed top-0 inset-x-0 z-40 ui-transition ${
        scrolled || mobileMenuOpen
          ? 'bg-white/95 backdrop-blur-md border-b border-[#DCE3EC] text-[#0F172A]'
          : 'bg-transparent border-b border-transparent text-white'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element display brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`font-display text-[1.25rem] font-bold tracking-[-0.025em] whitespace-nowrap shrink-0 ui-transition ${
            scrolled || mobileMenuOpen ? 'text-[#0F172A]' : 'text-white'
          }`}
        >
          IELTS Forecast 2026
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => handleSelectPart('PART_1')}
            className={navLinkClass(currentPart === 'PART_1')}
          >
            Part 1
          </button>
          <button
            type="button"
            onClick={() => handleSelectPart('PART_2')}
            className={navLinkClass(currentPart === 'PART_2')}
          >
            Part 2 &amp; 3
          </button>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick(880);
              onOpenCustomTopics();
            }}
            className={navLinkClass(false)}
          >
            Custom topics
          </button>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick(900);
              onOpenSettings();
            }}
            className={navLinkClass(false)}
          >
            Preferences
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            id="btn-open-saved-vault"
            type="button"
            onClick={() => {
              audioSynth.playClick(850);
              onOpenSavedModal();
            }}
            className={`px-4 py-2 rounded-lg type-sm font-semibold whitespace-nowrap shrink-0 tabular-nums ui-transition cursor-pointer ${
              scrolled
                ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                : 'bg-white text-[#0F172A] hover:bg-white/90'
            }`}
          >
            Saved bank{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          className={`md:hidden p-2 -mr-2 rounded-lg ui-transition cursor-pointer ${
            scrolled || mobileMenuOpen ? 'text-[#0F172A] hover:bg-[#EBF0F6]' : 'text-white hover:bg-white/10'
          }`}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#DCE3EC] px-5 py-4 space-y-3 text-[#0F172A]">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleSelectPart('PART_1')}
              className={`text-left py-2 type-body font-medium cursor-pointer ${
                currentPart === 'PART_1' ? 'text-[#1D4ED8] font-semibold' : 'text-[#0F172A]'
              }`}
            >
              Part 1
            </button>
            <button
              type="button"
              onClick={() => handleSelectPart('PART_2')}
              className={`text-left py-2 type-body font-medium cursor-pointer ${
                currentPart === 'PART_2' ? 'text-[#1D4ED8] font-semibold' : 'text-[#0F172A]'
              }`}
            >
              Part 2 &amp; 3
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                audioSynth.playClick(880);
                onOpenCustomTopics();
              }}
              className="text-left py-2 type-body font-medium text-[#0F172A] cursor-pointer"
            >
              Custom topics
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                audioSynth.playClick(900);
                onOpenSettings();
              }}
              className="text-left py-2 type-body font-medium text-[#0F172A] cursor-pointer"
            >
              Preferences
            </button>
          </div>
          <div className="pt-3 border-t border-[#DCE3EC]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                audioSynth.playClick(850);
                onOpenSavedModal();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1D4ED8] text-white type-sm font-semibold tabular-nums cursor-pointer"
            >
              Saved bank{savedCount > 0 ? ` (${savedCount})` : ''}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
