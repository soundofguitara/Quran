/**
 * Map mp3quran.net reciter names to EveryAyah.com timing identifiers.
 *
 * EveryAyah serves ayah-level millisecond timing files at:
 *   https://everyayah.com/data/timings_files/{timingId}.zip
 * Each ZIP contains surah files (001.txt – 114.txt), one ms timestamp per line.
 * Timestamps are cumulative endpoints from the start of the surah MP3.
 *
 * The `aliases` are lowercase substrings matched against
 * reciter.server + reciter.name to find the closest timing file.
 */

export interface ReciterTimingConfig {
  everyAyahId: string;
  aliases: string[];
}

export const RECITER_TIMING_MAP: ReciterTimingConfig[] = [
  { everyAyahId: "Abdul_Basit_Murattal",  aliases: ["abdulbasitmurattal", "abdulsamad", "murattal", "عبد الباسطMurattal"] },
  { everyAyahId: "Abdul_Basit_Mujawwad", aliases: ["abdulbasitmujawwad", "mujawwad", "مجود", "عبد الباسطمجد"] },
  { everyAyahId: "Sudais",               aliases: ["sds", "sudais", "السديس", "عبدالرحمن السديس", "abdurrahmaan"] },
  { everyAyahId: "Husary",               aliases: ["husr", "husary", "الحصري", "محمود خليل الحصري"] },
  { everyAyahId: "Minshawy_Murattal",    aliases: ["minsh", "minshawimurattal", "المنشاوي", "محمد صديق المنشاوي"] },
  { everyAyahId: "Shatri",               aliases: ["shat", "shatri", "أبو بكر الشاطري", "shaatree", "abu bakr"] },
  { everyAyahId: "Hudhaify",             aliases: ["hthfi", "hudhaify", "huth", "الحذيفي", "علي الحذيفي"] },
  { everyAyahId: "Abdullah_Basfar",      aliases: ["basfar", "عبدالله بصفر", "عبد الله بصفر"] },
  { everyAyahId: "Nasser_Alqatami",      aliases: ["qtm", "qatami", "القطامي", "ناصر القطامي"] },
  { everyAyahId: "Yasser_Ad-Dussary",    aliases: ["yasser", "aldosari", "الدوسري", "ياسر الدوسري"] },
  { everyAyahId: "Saud_Ash_Shuraym",     aliases: ["shur", "shuraym", "الشريم", "سعود الشريم"] },
  { everyAyahId: "Muhsin_Al-Qasim",      aliases: ["muaiq", "muaiqly", "القاسم", "محسن القاسم"] },
  { everyAyahId: "Salah_al_Budair",      aliases: ["bud", "budair", "البدير", "صلاح البدير"] },
  { everyAyahId: "Ahmed_ibn_ali_al_ajamy", aliases: ["ajm", "ajamy", "العيجمي", "أحمد العجمي"] },
];

/**
 * Find the EveryAyah timing ID for a given reciter.
 */
export function findEveryAyahTimingId(reciter: {
  server: string;
  name?: string;
}): string | null {
  const searchText = `${reciter.server} ${reciter.name ?? ""}`.toLowerCase();

  for (const config of RECITER_TIMING_MAP) {
    for (const alias of config.aliases) {
      if (searchText.includes(alias.toLowerCase())) {
        return config.everyAyahId;
      }
    }
  }
  return null;
}
