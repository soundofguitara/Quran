'use client';

import type { Ayah } from '@/types';

interface AyahTextProps {
  ayah: Ayah;
  isActive: boolean;
  activeWordIndex: number | null;
  onClick: () => void;
  onDoubleClick: () => void;
}

export default function AyahText({ ayah, isActive, activeWordIndex, onClick, onDoubleClick }: AyahTextProps) {
  const ayahBadge = ayah.numberInSurah;

  // Split text into words for word-level highlighting
  const words = ayah.text.split(/\s+/).filter(Boolean);
  const hasWordSync = isActive && activeWordIndex !== null;

  return (
    <span
      id={`ayah-${ayah.numberInSurah}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      className={`inline transition-all duration-300 ease-in-out cursor-pointer rounded-lg px-2 py-1 ${
        isActive
          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 shadow-sm shadow-emerald-200/30 dark:shadow-emerald-900/20'
          : 'hover:bg-gray-100 dark:hover:bg-slate-800'
      }`}
      style={isActive ? {
        borderInlineStart: '3px solid',
        borderColor: 'rgb(16 185 129)',
      } : undefined}
    >
      <span className="uthmani-text">
        {hasWordSync ? (
          // Word-level highlighting mode
          words.map((word, idx) => {
            const wordIdx = idx + 1; // 1-based to match Quran.com segments
            const isActiveWord = wordIdx === activeWordIndex;
            // Also highlight words that have already been read
            const isPastWord = activeWordIndex !== null && wordIdx < activeWordIndex;

            return (
              <span
                key={idx}
                className={`transition-all duration-200 ${
                  isActiveWord
                    ? 'text-emerald-600 dark:text-emerald-300 font-bold bg-emerald-200/60 dark:bg-emerald-800/60 rounded px-0.5 py-0.5 scale-105'
                    : isPastWord
                    ? 'text-emerald-700/80 dark:text-emerald-400/70'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
                style={isActiveWord ? {
                  textShadow: '0 0 8px rgba(16, 185, 129, 0.3)',
                } : undefined}
              >
                {word}{' '}
              </span>
            );
          })
        ) : (
          // Ayah-level highlighting (fallback or word sync not available)
          <span className={isActive ? 'text-emerald-700 dark:text-emerald-300' : ''}>
            {ayah.text}{' '}
          </span>
        )}
      </span>
      <span className={`inline-flex items-center justify-center text-xs align-middle mr-1 transition-colors duration-300 ${
        isActive
          ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
          : 'text-gray-400 dark:text-slate-500'
      }`}>
        {ayahBadge}
      </span>
    </span>
  );
}
