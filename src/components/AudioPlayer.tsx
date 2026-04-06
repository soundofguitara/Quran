'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { usePlayerStore } from '@/store/playerStore';

export default function AudioPlayer() {
  const {
    isPlaying, togglePlay, currentTime, duration, playbackSpeed,
    setSpeed, volume, setVolume, seek, isLoading, isMuted, toggleMute
  } = usePlayerStore();

  const [showSpeed, setShowSpeed] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (rect.right - e.clientX) / rect.width;
    seek(percent * duration);
  };

  const percent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 shadow-lg">
      {/* Progress bar */}
      <div
        ref={progressRef}
        onClick={handleProgressClick}
        className="relative w-full h-2 bg-gray-200 dark:bg-slate-700 cursor-pointer hover:h-3 transition-all"
      >
        <div
          className="h-full bg-gradient-to-l from-green-600 to-emerald-500 transition-all duration-150"
          style={{ width: `${percent}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-600 rounded-full shadow-lg transition-all"
          style={{ right: `${percent}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between px-4 py-3 gap-4">
        {/* Time */}
        <div className="flex items-center gap-2 text-sm font-mono text-gray-600 dark:text-gray-400 min-w-[120px]">
          <span>{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Center controls */}
        <div className="flex items-center gap-3">
          {/* Seek back 10s */}
          <button
            onClick={() => seek(Math.max(0, currentTime - 10))}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition"
            title="ترجيع 10 ثوانٍ"
          >
            <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>

          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            disabled={isLoading}
            className="p-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition disabled:opacity-50"
          >
            {isLoading ? (
              <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Seek forward 10s */}
          <button
            onClick={() => seek(Math.min(duration, currentTime + 10))}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition"
            title="تقديم 10 ثوانٍ"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Right controls: Speed + Volume */}
        <div className="flex items-center gap-3 min-w-[180px] justify-end">
          {/* Speed control */}
          <div className="relative">
            <button
              onClick={() => setShowSpeed(!showSpeed)}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 transition font-mono"
            >
              {playbackSpeed}x
            </button>
            {showSpeed && (
              <div className="absolute bottom-full left-0 mb-2 p-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-slate-700">
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setSpeed(s); setShowSpeed(false); }}
                    className={`block w-full px-4 py-2 text-sm rounded-md transition font-mono ${
                      s === playbackSpeed
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300'
                        : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
              title={isMuted || volume === 0 ? 'إلغاء الكتم' : 'كتم الصوت'}
            >
              {/* Muted icon */}
              {isMuted || volume === 0 ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : volume < 0.5 ? (
                /* Low volume icon */
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072" />
                </svg>
              ) : (
                /* Full volume icon */
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const newVolume = parseFloat(e.target.value);
                setVolume(newVolume);
              }}
              className="w-20 accent-emerald-600"
            />
            <span className="text-xs font-mono text-gray-400 dark:text-slate-500 min-w-[30px] text-center">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Close speed dropdown on outside click */}
      {showSpeed && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowSpeed(false)}
        />
      )}
    </div>
  );
}
