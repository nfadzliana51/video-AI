# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **PREVIEW v02 — menunggu kelulusan. Belum final export.** (v01 disimpan untuk perbandingan)

- Preview: `out/preview_v02.mp4` (1080×1920, 25 fps, 36.56 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)
- Brand: BIG HOME EXPO + Norhendi Cabinet (logo sebaris pada babak jambatan & kad akhir)

## Flow v02 (timeline output, bukan timecode footage asal)

| Output | Babak | Sumber (timecode asal) | Teks atas skrin |
|---|---|---|---|
| 0.00–3.20 | Hook | IMG_8757 0.00–3.20 (booth Norhendi) | NAK BUAT KABINET? |
| 3.20–5.88 | Persoalan | IMG_8788 0.00–2.68 (punch-in) | Tapi pening nak mula dari mana? |
| 5.88–8.88 | Penerangan | Kad motion | Sebelum datang ke expo, pastikan bawa ini: 01 Ukuran ruang / floor plan · 02 Design yang anda minat (EXTRA) |
| 8.88–14.08 | Point 01 | Diagram ilustrasi | Ukuran ruang (atau bawa terus floor plan rumah): panjang dinding → tinggi siling → tingkap, plug & paip air |
| 14.08–19.28 | Point 02 (EXTRA) | IMG_8787 0.20–5.40 | Design yang anda minat — gambar atau screenshot pun boleh |
| 19.28–23.20 | Kenapa | IMG_8783 0.00–3.92 | Kenapa perlu bawa? Senang terangkan ruang & citarasa anda |
| 23.20–27.12 | Jambatan | IMG_8785 0.00–3.92 | Bawa semua ni ke [BIG HOME EXPO | Norhendi Cabinet] |
| 27.12–29.92 | Takeaway | Kad motion | Datang bersedia, bincang lebih yakin. |
| 29.92–36.56 | Info event + CTA | Latar IMG_8784 kabur | Logo sebaris · 18–20 Disember 2026 (Jumaat–Ahad) · 11 pagi–9 malam · Setia City Convention Centre (SCCC) · Ballroom · "Jumpa anda di sana!" (CTA SEMENTARA) |

## Struktur projek

```
src/timeline.json      # SATU sumber timing: segmen + cue SFX (dipakai visual & audio)
src/BigHomeExpo.tsx    # babak S1–S9 (teks, kamera virtual, kad)
src/components.tsx     # Cam (punch-in/zoom berlabuh), PointLabel, Chip, Sweep, CardBG
src/theme.ts           # warna brand (kuning #FFF200 + putih atas gelap) & safe area
scripts/make_audio.py  # muzik original + SFX melalui kod + ambien footage → public/audio/mix.wav
scripts/make_proxies.sh# jana proxy 1440×2560 daripada .MOV asal (tidak ubah fail asal)
public/brand, public/fonts (Inter Display, SIL OFL), public/audio
audio/stems/           # music.wav, sfx.wav, ambient.wav (boleh diedit/diganti)
```

## Cara edit & render semula

```bash
npm install
scripts/make_proxies.sh /folder/fail/MOV/asal   # proxy footage tidak disimpan dalam git
npm run audio                                    # jika ubah timeline/cue
npm run studio                                   # preview interaktif
npm run render   # tukar nama output dalam package.json untuk versi baharu
```

`remotion.config.ts` menunjuk ke Chromium headless pada mesin cloud ini; buang baris `setBrowserExecutable` jika render di komputer lain.
