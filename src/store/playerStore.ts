import { create } from 'zustand';
import type { PlayerState, PlayerActions, Reciter, AyahTimingWithWords } from '@/types';

interface CombinedState extends PlayerState, PlayerActions {}

const defaultReciter: Reciter = {
  id: 7,
  name: 'عبدالرحمن السديس',
  server: 'https://server11.mp3quran.net/sds/',
  surahList: '',
};

export const usePlayerStore = create<CombinedState>()((set) => ({
  currentSurah: null,
  currentAyah: 0,
  currentReciter: defaultReciter,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playbackSpeed: 1,
  volume: 1,
  previousVolume: 1,
  isMuted: false,
  isLoading: false,
  currentAyahTimings: null as AyahTimingWithWords[] | null,
  error: null,
  quranComAudioUrl: null,
  activeWord: null,

  setSurah: (surah) => set(() => ({ currentSurah: surah, currentAyah: 1, activeWord: null })),
  setAyah: (ayah) => set(() => ({ currentAyah: ayah, activeWord: null })),
  setReciter: (reciter) => set(() => ({ currentReciter: reciter, quranComAudioUrl: null })),

  play: () => set(() => ({ isPlaying: true })),
  pause: () => set(() => ({ isPlaying: false })),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  seek: (time) => set(() => ({ currentTime: time })),

  setSpeed: (speed) => set(() => ({ playbackSpeed: speed })),

  setVolume: (volume) => set(() => ({
    volume,
    isMuted: volume === 0,
  })),

  mute: () => set((state) => ({
    previousVolume: state.volume,
    volume: 0,
    isMuted: true,
  })),

  unmute: () => set((state) => ({
    volume: state.previousVolume > 0 ? state.previousVolume : 0.8,
    isMuted: false,
  })),

  toggleMute: () => set((state) => {
    if (state.isMuted || state.volume === 0) {
      return {
        volume: state.previousVolume > 0 ? state.previousVolume : 0.8,
        isMuted: false,
      };
    }
    return {
      previousVolume: state.volume,
      volume: 0,
      isMuted: true,
    };
  }),

  setCurrentAyahTimings: (timings) => set(() => ({ currentAyahTimings: timings })),

  setLoading: (loading) => set(() => ({ isLoading: loading })),
  setError: (error) => set(() => ({ error })),

  updateTime: (time, duration) => set(() => ({ currentTime: time, duration })),

  setQuranComAudioUrl: (url) => set(() => ({ quranComAudioUrl: url })),
  setActiveWord: (word) => set(() => ({ activeWord: word })),

  resetPlayer: () => set(() => ({
    currentSurah: null,
    currentAyah: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    error: null,
    quranComAudioUrl: null,
    activeWord: null,
  })),
}));
