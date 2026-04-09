import { useEffect, useCallback } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { buildAudioUrl } from '@/lib/api';

export function useAudio(audioElementRef: React.RefObject<HTMLAudioElement | null>) {
  const { currentSurah, currentReciter, isPlaying, playbackSpeed, volume, quranComAudioUrl } = usePlayerStore();

  // Update source when surah, reciter, or quranComAudioUrl changes
  useEffect(() => {
    const audio = audioElementRef.current;
    if (!audio || !currentSurah || !currentReciter) return;

    // Use Quran.com audio URL when available (matches timing data perfectly)
    // Otherwise fall back to mp3quran.net
    let src: string;
    if (quranComAudioUrl) {
      // Quran.com URLs are relative to their CDN, ensure full URL
      src = quranComAudioUrl.startsWith('http')
        ? quranComAudioUrl
        : `https://download.quranicaudio.com/${quranComAudioUrl}`;
      console.log('[Audio] Using Quran.com audio:', src);
    } else {
      src = buildAudioUrl(currentReciter.server, currentSurah);
      console.log('[Audio] Using mp3quran.net audio:', src);
    }

    // Only reload if source actually changed
    if (audio.src !== src) {
      audio.pause();
      audio.src = src;
      audio.load();
      audio.playbackRate = playbackSpeed;
      audio.volume = volume;
    }
  }, [currentSurah, currentReciter, quranComAudioUrl, audioElementRef, playbackSpeed, volume]);

  // Handle play/pause
  useEffect(() => {
    const audio = audioElementRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(() => {
        usePlayerStore.getState().pause();
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, audioElementRef]);

  // Update playback speed
  useEffect(() => {
    const audio = audioElementRef.current;
    if (audio) audio.playbackRate = playbackSpeed;
  }, [playbackSpeed, audioElementRef]);

  // Update volume
  useEffect(() => {
    const audio = audioElementRef.current;
    if (audio) audio.volume = volume;
  }, [volume, audioElementRef]);

  const seek = useCallback((time: number) => {
    if (audioElementRef.current) {
      audioElementRef.current.currentTime = time;
    }
  }, [audioElementRef]);

  return { audioRef: audioElementRef, seek };
}
