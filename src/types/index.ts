export interface AyahTiming {
  start: number;
  end: number;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  numberInQuran?: number;
}

export interface SurahData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
  ayahs: Ayah[];
}

export interface Reciter {
  id: number;
  name: string;
  server: string;
  surahList: string;
}

export interface TimingData {
  ayahKey: number;
  position: {
    start: number;
    end: number;
  };
}

export interface PlayerState {
  currentSurah: number | null;
  currentAyah: number;
  currentReciter: Reciter | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackSpeed: number;
  volume: number;
  previousVolume: number;
  isMuted: boolean;
  currentAyahTimings: Array<{ start: number; end: number }> | null;
  isLoading: boolean;
  error: string | null;
}

export interface PlayerActions {
  setSurah: (surah: number) => void;
  setAyah: (ayah: number) => void;
  setReciter: (reciter: Reciter) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setSpeed: (speed: number) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unmute: () => void;
  toggleMute: () => void;
  setCurrentAyahTimings: (timings: Array<{ start: number; end: number }> | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateTime: (time: number, duration: number) => void;
  resetPlayer: () => void;
}
