/**
 * Reciter timing map — links mp3quran.net reciter identities to
 * two high-quality timing sources:
 *
 * 1. Quran.com V4 API  — `/chapter_recitations/{id}/{ch}?segments=true`
 *    Returns per-verse timestamp_from / timestamp_to (ms) for the full chapter MP3.
 *    Does NOT require ZIP downloads; fast JSON response.
 *
 * 2. EveryAyah.com     — `https://everyayah.com/data/timings_files/{id}.zip`
 *    ZIP of per-surah text files with cumulative ms timestamps.
 *    Requires download + extraction; used as fallback.
 */

// ─── Quran.com V4 Reciter Map ──────────────────────────────────────────────
export interface QuranComReciterConfig {
  quranComId: number;
  nameAr: string;
  style?: string;
  /** Lowercase substrings matched against reciter.server + reciter.name */
  aliases: string[];
}

/**
 * Quran.com V4 reciters that support `?segments=true` with verse-level timestamps.
 * Each entry maps to a Quran.com reciter ID.
 */
export const QURANCOM_RECITER_MAP: QuranComReciterConfig[] = [
  {
    quranComId: 2,
    nameAr: 'عبد الباسط عبد الصمد',
    style: 'مرتل',
    aliases: ['abdulbasitmurattal', 'abdulsamad', 'عبد الباسط', 'abdelbaset'],
  },
  {
    quranComId: 1,
    nameAr: 'عبد الباسط عبد الصمد',
    style: 'مجوّد',
    aliases: ['abdulbasitmujawwad', 'مجود'],
  },
  {
    quranComId: 3,
    nameAr: 'عبدالرحمن السديس',
    aliases: ['sds', 'sudais', 'السديس', 'عبدالرحمن السديس', 'abdurrahmaan'],
  },
  {
    quranComId: 4,
    nameAr: 'أبو بكر الشاطري',
    aliases: ['shat', 'shatri', 'أبو بكر الشاطري', 'shaatree', 'abu_bakr_ash-shatree', 'abu bakr'],
  },
  {
    quranComId: 5,
    nameAr: 'هاني الرفاعي',
    aliases: ['rifai', 'rifa3i', 'الرفاعي', 'هاني الرفاعي', 'hani'],
  },
  {
    quranComId: 6,
    nameAr: 'محمود خليل الحصري',
    aliases: ['husr', 'husary', 'الحصري', 'محمود خليل الحصري'],
  },
  {
    quranComId: 7,
    nameAr: 'مشاري راشد العفاسي',
    aliases: ['afas', 'afasy', 'العفاسي', 'مشاري', 'alafasy', 'mishary'],
  },
  {
    quranComId: 8,
    nameAr: 'محمد صديق المنشاوي',
    style: 'مجوّد',
    aliases: ['minshawy_mujawwad', 'المنشاوي مجود'],
  },
  {
    quranComId: 9,
    nameAr: 'محمد صديق المنشاوي',
    style: 'مرتل',
    aliases: ['minsh', 'minshawimurattal', 'المنشاوي', 'محمد صديق المنشاوي'],
  },
  {
    quranComId: 10,
    nameAr: 'سعود الشريم',
    aliases: ['shur', 'shuraym', 'الشريم', 'سعود الشريم'],
  },
  {
    quranComId: 11,
    nameAr: 'محمد الطبلاوي',
    aliases: ['tablawi', 'الطبلاوي', 'محمد الطبلاوي', 'tablaway'],
  },
  {
    quranComId: 12,
    nameAr: 'محمود خليل الحصري',
    style: 'معلم',
    aliases: ['husary_muallim', 'الحصري معلم', 'muallim'],
  },
];

// ─── EveryAyah.com Timing Map ──────────────────────────────────────────────
export interface ReciterTimingConfig {
  everyAyahId: string;
  aliases: string[];
}

/**
 * EveryAyah per-reciter timing ZIPs.
 * Used as fallback when Quran.com mapping is not available.
 */
export const RECITER_TIMING_MAP: ReciterTimingConfig[] = [
  { everyAyahId: 'Abdul_Basit_Murattal',   aliases: ['abdulbasitmurattal', 'abdulsamad', 'murattal', 'عبد الباسط'] },
  { everyAyahId: 'Abdul_Basit_Mujawwad',   aliases: ['abdulbasitmujawwad', 'مجود'] },
  { everyAyahId: 'Sudais',                 aliases: ['sds', 'sudais', 'السديس', 'عبدالرحمن السديس', 'abdurrahmaan'] },
  { everyAyahId: 'Husary',                 aliases: ['husr', 'husary', 'الحصري', 'محمود خليل الحصري'] },
  { everyAyahId: 'Minshawy_Murattal',      aliases: ['minsh', 'minshawimurattal', 'المنشاوي', 'محمد صديق المنشاوي'] },
  { everyAyahId: 'Shatri',                 aliases: ['shat', 'shatri', 'أبو بكر الشاطري', 'shaatree', 'abu bakr'] },
  { everyAyahId: 'Hudhaify',               aliases: ['hthfi', 'hudhaify', 'huth', 'الحذيفي', 'علي الحذيفي'] },
  { everyAyahId: 'Abdullah_Basfar',         aliases: ['basfar', 'عبدالله بصفر', 'عبد الله بصفر'] },
  { everyAyahId: 'Nasser_Alqatami',         aliases: ['qtm', 'qatami', 'القطامي', 'ناصر القطامي'] },
  { everyAyahId: 'Yasser_Ad-Dussary',       aliases: ['yasser', 'aldosari', 'الدوسري', 'ياسر الدوسري'] },
  { everyAyahId: 'Saud_Ash_Shuraym',        aliases: ['shur', 'shuraym', 'الشريم', 'سعود الشريم'] },
  { everyAyahId: 'Muhsin_Al-Qasim',         aliases: ['muaiq', 'muaiqly', 'القاسم', 'محسن القاسم'] },
  { everyAyahId: 'Salah_al_Budair',         aliases: ['bud', 'budair', 'البدير', 'صلاح البدير'] },
  { everyAyahId: 'Ahmed_ibn_ali_al_ajamy',   aliases: ['ajm', 'ajamy', 'العجمي', 'أحمد العجمي'] },
  // Extended entries from EveryAyah.com directory
  { everyAyahId: 'Abdullaah_3awwaad_Al-Juhaynee_128kbps', aliases: ['juhaynee', 'الجهني', 'عبدالله عواد الجهني'] },
  { everyAyahId: 'Abdullah_Matroud_128kbps',  aliases: ['matroud', 'المطرود', 'عبدالله المطرود'] },
  { everyAyahId: 'Ahmed_Neana_128kbps',       aliases: ['neana', 'نعينع', 'أحمد نعينع'] },
  { everyAyahId: 'Akram_AlAlaqimy_128kbps',   aliases: ['alaqimy', 'العلاقمي', 'أكرم العلاقمي'] },
  { everyAyahId: 'Ali_Hajjaj_AlSuesy_128kbps', aliases: ['suesy', 'السويسي', 'علي حجاج السويسي'] },
  { everyAyahId: 'Khaalid_Abdullaah_al-Qahtaanee_192kbps', aliases: ['qahtaanee', 'القحطاني', 'خالد القحطاني'] },
  { everyAyahId: 'Muhammad_Al_Tablaway',       aliases: ['tablawi', 'الطبلاوي', 'محمد الطبلاوي', 'tablaway'] },
  { everyAyahId: 'Muhammad_Ayyoob_bin_Muhammad_Yoosuf_Timings', aliases: ['ayyoob', 'أيوب', 'محمد أيوب'] },
  { everyAyahId: 'Sahl_Yassin_128kbps',       aliases: ['sahl', 'ياسين', 'سهل ياسين'] },
  { everyAyahId: 'Salaah_AbdulRahman_Bukhatir_128kbps', aliases: ['bukhatir', 'بخاطر', 'صلاح بخاطر', 'بو خاطر'] },
  { everyAyahId: 'Aziz_Alili_128kbps',        aliases: ['alili', 'عزيز عليلي'] },
  { everyAyahId: 'Hudhaify_128kbps',          aliases: ['hudhaify_128', 'حذيفي'] },
  { everyAyahId: 'Husary_Timings',            aliases: ['husary_timings'] },
];

// ─── Lookup Functions ──────────────────────────────────────────────────────

/**
 * Find the Quran.com reciter ID for a given mp3quran.net reciter.
 * Returns null if no match found.
 */
export function findQuranComReciterId(reciter: {
  server: string;
  name?: string;
}): number | null {
  const searchText = `${reciter.server} ${reciter.name ?? ''}`.toLowerCase();

  for (const config of QURANCOM_RECITER_MAP) {
    for (const alias of config.aliases) {
      if (searchText.includes(alias.toLowerCase())) {
        return config.quranComId;
      }
    }
  }
  return null;
}

/**
 * Find the EveryAyah timing ID for a given reciter.
 */
export function findEveryAyahTimingId(reciter: {
  server: string;
  name?: string;
}): string | null {
  const searchText = `${reciter.server} ${reciter.name ?? ''}`.toLowerCase();

  for (const config of RECITER_TIMING_MAP) {
    for (const alias of config.aliases) {
      if (searchText.includes(alias.toLowerCase())) {
        return config.everyAyahId;
      }
    }
  }
  return null;
}

/**
 * Check whether the given reciter has exact (non-estimated) timing support.
 * Used by UI to show a sync badge next to supported reciters.
 */
export function hasExactTimings(reciter: {
  server: string;
  name?: string;
}): 'qurancom' | 'everyayah' | null {
  if (findQuranComReciterId(reciter)) return 'qurancom';
  if (findEveryAyahTimingId(reciter)) return 'everyayah';
  return null;
}
