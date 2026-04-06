'use client';

import type { Ayah } from '@/types';

interface AyahTextProps {
  ayah: Ayah;
  isActive: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
}

export default function AyahText({ ayah, isActive, onClick, onDoubleClick }: AyahTextProps) {
  // Get ayah number in decorative format
  const ayahBadge = ayah.numberInSurah;

  return (
    <span
      id={`ayah-${ayah.numberInSurah}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      className={`inline transition-all duration-300 cursor-pointer ${
        isActive
          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg px-2 py-1'
          : 'hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg px-2 py-1'
      }`}
    >
      <span className="uthmani-text">{ayah.text} </span>
      <span className="inline-flex items-center justify-center text-xs text-gray-400 dark:text-slate-500 align-middle mr-1">
        {ayahBadge}
      </span>
    </span>
  );
}
