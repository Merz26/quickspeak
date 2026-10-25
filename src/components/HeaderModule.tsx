import React from 'react';
import { AppUser } from '../types';
import { Bookmark, Mic, User as UserIcon, Shield, LogOut, LogIn, Settings } from 'lucide-react';
import { audioSynth } from '../utils/audio';

interface HeaderModuleProps {
  savedCount: number;
  onOpenSavedModal: () => void;
  micActive: boolean;
  onToggleMic: () => void;
  user: AppUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenAdminPanel: () => void;
  onOpenSettings: () => void;
}

export const HeaderModule: React.FC<HeaderModuleProps> = ({
  savedCount,
  onOpenSavedModal,
  micActive,
  onToggleMic,
  user,
  onSignIn,
  onSignOut,
  onOpenAdminPanel,
  onOpenSettings,
}) => {
  return (
    <header
      id="hardware-header"
      className="border-b border-zinc-700 bg-zinc-950 px-3 sm:px-4 py-2 sm:py-2.5 font-mono select-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* BRAND & MODEL PLATE */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 px-2 py-1 shadow-inner">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF4500]" />
            <span className="text-xs sm:text-sm font-bold tracking-wide text-zinc-100">
              IELTS Speaking Forecast Q4 2026
            </span>
          </div>

          <div className="hidden md:flex flex-col text-[10px] text-zinc-400">
            <span className="text-zinc-400 font-medium">
              Random Question Practice
            </span>
          </div>
        </div>

        {/* CONTROLS: AUTH, ADMIN, SETTINGS, MIC, SAVED VAULT */}
        <div className="flex flex-wrap items-center gap-2">
          {/* USER ACCOUNT / SIGN IN WITH GOOGLE */}
          {user ? (
            <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-700 px-2 py-1 text-[10px]">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-4 h-4 rounded-full"
                />
              ) : (
                <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
              )}
              <span className="text-zinc-200 font-bold max-w-[90px] sm:max-w-[130px] truncate">
                {user.displayName || user.email}
              </span>

              {/* ADMIN BADGE & BUTTON */}
              {user.role === 'admin' ? (
                <button
                  onClick={() => {
                    audioSynth.playClick(950);
                    onOpenAdminPanel();
                  }}
                  className="ml-1 px-2 py-0.5 bg-amber-400 hover:bg-amber-300 text-black text-[9px] font-extrabold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                  title="Open Administrator Panel"
                >
                  <Shield className="w-3 h-3 fill-black" />
                  <span>Admin</span>
                </button>
              ) : (
                <span className="ml-1 px-1.5 py-0.2 bg-zinc-800 text-zinc-400 text-[9px] uppercase font-semibold">
                  Student
                </span>
              )}

              {/* Logout */}
              <button
                onClick={() => {
                  audioSynth.playClick(600);
                  onSignOut();
                }}
                className="ml-1 text-zinc-500 hover:text-zinc-300 cursor-pointer p-0.5"
                title="Sign out"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                audioSynth.playClick(850);
                onSignIn();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 cursor-pointer transition-colors shadow-xs"
              title="Sign in with Google to connect Google Drive and save recordings"
            >
              <LogIn className="w-3.5 h-3.5 text-blue-600" />
              <span>Sign In</span>
            </button>
          )}

          {/* DEDICATED SEPARATE SETTINGS PAGE/MODAL BUTTON */}
          <button
            onClick={() => {
              audioSynth.playClick(900);
              onOpenSettings();
            }}
            className="flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 cursor-pointer transition-colors"
            title="Open System Settings & Audio / Theme Preferences"
          >
            <Settings className="w-3 h-3 text-amber-400" />
            <span>Settings</span>
          </button>

          {/* Audio Mic Monitor Toggle */}
          <button
            onClick={() => {
              audioSynth.playClick(900);
              onToggleMic();
            }}
            className={`flex items-center gap-1 px-2 py-1 text-[10px] uppercase font-bold border transition-colors cursor-pointer ${
              micActive
                ? 'bg-emerald-950 text-emerald-400 border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                : 'bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-zinc-200'
            }`}
            title="Toggle live microphone level monitor during speaking"
          >
            <Mic className="w-3 h-3" />
            <span className="hidden sm:inline">
              {micActive ? 'MIC: ON' : 'MIC: OFF'}
            </span>
          </button>

          {/* SAVED VAULT BUTTON */}
          <button
            id="btn-open-saved-vault"
            onClick={() => {
              audioSynth.playClick(850);
              onOpenSavedModal();
            }}
            className="flex items-center gap-1.5 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-[#FFCC00] hover:bg-[#ffd633] text-black border border-[#B38F00] shadow-[0_2px_0_#B38F00] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 fill-black" />
            <span>SAVED</span>
            <span className="px-1.5 py-0.2 bg-black text-[#FFCC00] text-[9px] font-extrabold">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
