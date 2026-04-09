export interface AyahTiming {
  start: number;
  end: number;
}

/** Word-level segment within the full chapter audio */
export interface WordSegment {
  /** 1-based word index within the ayah */
  wordIndex: number;
  /** Start time in seconds within the full chapter audio */
  startSec: number;
  /** End time in seconds within the full chapter audio */
  endSec: number;
}

/** Complete timing data for a single ayah including word segments */
export interface AyahTimingWithWords {
  /** Ayah start time in seconds */
  start: number;
  /** Ayah end time in seconds */
  end: number;
  /** Word-level segments if available */
  words?: WordSegment[];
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
  currentAyahTimings: AyahTimingWithWords[] | null;
  isLoading: boolean;
  error: string | null;
  /** The Quran.com audio URL when available (overrides mp3quran.net) */
  quranComAudioUrl: string | null;
  /** Currently active word index (1-based) within the active ayah */
  activeWord: number | null;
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
  setCurrentAyahTimings: (timings: AyahTimingWithWords[] | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateTime: (time: number, duration: number) => void;
  resetPlayer: () => void;
  setQuranComAudioUrl: (url: string | null) => void;
  setActiveWord: (word: number | null) => void;
}
