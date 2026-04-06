import { useEffect, useRef, useCallback } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { buildAudioUrl } from '@/lib/api';

export function useAudio(audioElementRef: React.RefObject<HTMLAudioElement | null>) {
  const { currentSurah, currentReciter, isPlaying, playbackSpeed, volume } = usePlayerStore();

  // Update source when surah or reciter changes
  useEffect(() => {
    const audio = audioElementRef.current;
    if (!audio || !currentSurah || !currentReciter) return;

    audio.pause();
    audio.src = buildAudioUrl(currentReciter.server, currentSurah);
    audio.load();
    audio.playbackRate = playbackSpeed;
    audio.volume = volume;
  }, [currentSurah, currentReciter, audioElementRef]);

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
