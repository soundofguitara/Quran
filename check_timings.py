import os

standard_counts = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
                   123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
                   112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
                   34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
                   54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
                   60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
                   14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28,
                   28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19,
                   36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11,
                   8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 6, 3, 6, 3, 5, 4, 5, 6]

timings_dir = os.path.join(os.environ.get('TEMP', '.'), 'sudais_timings')
files = sorted([f for f in os.listdir(timings_dir) if f.endswith('.txt') and f[0].isdigit()])

mismatches = []
print("Surah | Timing Lines | Expected Ayahs | Timing Ayahs (lines-1) | Match?")
print("-" * 70)

for surah_num in range(1, 115):
    fname = f"{surah_num:03d}.txt"
    fpath = os.path.join(timings_dir, fname)
    if fname not in files:
        mismatches.append((surah_num, "MISSING", None))
        continue
    with open(fpath, 'r', encoding='utf-8') as f:
        lines = [l.strip() for l in f if l.strip()]
    timing_ay = len(lines) - 1
    expected = standard_counts[surah_num - 1]
    match = "OK" if timing_ay == expected else f"MISMATCH (diff={timing_ay - expected})"
    if timing_ay != expected:
        mismatches.append((surah_num, match, timing_ay))
    print(f"  {surah_num:3d} | {len(lines):3d} lines  | {expected:4d} ayahs | {timing_ay:4d} ayahs | {match}")

if mismatches:
    print(f"\nFound {len(mismatches)} mismatches:")
    for surah, msg, timing in mismatches:
        print(f"  Surah {surah}: {msg} (timing_ayahs={timing})")
else:
    print("\nALL 114 surahs match perfectly!")
