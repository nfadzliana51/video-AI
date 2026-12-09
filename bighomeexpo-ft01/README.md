# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **PREVIEW v07 — menunggu kelulusan. Belum final export.** (v01–v06 disimpan untuk perbandingan)

- Preview: `out/preview_v07.mp4` (1080×1920, 25 fps, 39.28 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)
- Brand: BIG HOME EXPO + Norhendi Cabinet (logo sebaris) · Booth A57 & A58
- Audio v03: **muzik event original sahaja** (125 BPM, dijana melalui kod). Bunyi asal footage dan SFX dibuang.

## Flow v07 (timeline output, bukan timecode footage asal)

| Output | Babak | Sumber (timecode asal) | Teks atas skrin |
|---|---|---|---|
| 0.00–3.20 | Hook | IMG_8757 0.00–2.40 (booth Norhendi) → IMG_8688 0.00–0.80 (papan tanda + staf) | NAK BUAT KABINET? |
| 3.20–5.88 | Persoalan | IMG_8788 0.00–2.68 (punch-in) | Tapi pening nak mula dari mana? |
| 5.88–8.88 | Penerangan | Kad motion | Sebelum datang ke expo, pastikan bawa ini: 01 Ukuran ruang / floor plan · 02 Design yang anda minat (EXTRA) |
| 8.88–14.08 | Point 01 | Diagram ilustrasi: dinding + kabinet (tanpa tingkap/sink/plug) → pelan lantai rumah, dapur ditonjolkan | Ukuran ruang: Panjang dinding → Tinggi siling → Atau bawa floor plan rumah |
| 14.08–18.88 | Point 02 quick-cut (ikut beat, 0.96 s setiap satu) | DJI_0924 0.5 (bar marmar hijau) · IMG_7562 1.0 (dapur krim arch rotan) · IMG_8748 1.0 (kabinet TV, skrin TV dikaburkan) · IMG_5398 3.2 (island + kabinet arch kayu) · DJI_0914 4.0 (vanity bilik air) | 02 Design yang anda minat (EXTRA) |
| 18.88–22.24 | Point 02 moodboard 6 gambar | DJI_0924 0.0/1.8 · IMG_7562 0.0/0.4 · IMG_5398 3.0 (0.5×) · DJI_0914 2.9 | + Gambar atau screenshot pun boleh |
| 22.24–25.48 | Kenapa | IMG_8777 0.00–3.24 (kaunter Norhendi sibuk, staf menerangkan kepada pelanggan) | Kenapa perlu bawa? Senang terangkan ruang & citarasa anda |
| 25.48–30.08 | Jambatan | IMG_8683 0.40–5.00 (booth Norhendi penuh pelanggan; panel di bawah supaya papan tanda kelihatan) | Bawa semua ni ke [BIG HOME EXPO | Norhendi Cabinet] · BOOTH A57 & A58 |
| 30.08–33.28 | Takeaway (muzik breakdown + riser) | Kad motion | Datang bersedia, bincang lebih yakin. |
| 33.28–39.28 | Info event + CTA (drop muzik) | Latar IMG_8784 kabur | Logo sebaris · 18–20 Disember 2026 (Jumaat–Ahad) · 11 pagi–9 malam · Setia City Convention Centre (SCCC) · Ballroom · "Jumpa kami di BOOTH A57 & A58" |

Tidak digunakan dalam v07: IMG_8682 (diganti IMG_8777); IMG_1251, IMG_1258, IMG_1567, IMG_1575, IMG_1589 (diganti klip design baharu); IMG_8783, IMG_8785, IMG_8787 (IMG_8784 hanya sebagai latar kabur kad akhir).

## Struktur projek

```
src/timeline.json      # SATU sumber timing: segmen + cue SFX (dipakai visual & audio)
src/BigHomeExpo.tsx    # babak S1–S9 (teks, kamera virtual, kad)
src/components.tsx     # Cam (punch-in/zoom berlabuh), PointLabel, Chip, Sweep, CardBG
src/theme.ts           # warna brand (kuning #FFF200 + putih atas gelap) & safe area
scripts/make_audio.py  # muzik event original melalui kod (tiada bunyi footage/SFX) → public/audio/mix.wav
scripts/make_proxies.sh# jana proxy 1440×2560 daripada .MOV asal (tidak ubah fail asal)
public/brand, public/fonts (Inter Display, SIL OFL), public/audio
audio/stems/           # music.wav (boleh diganti dengan muzik berlesen)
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

Nama proxy DJI: `DJI_0914` = dji_mimo_20260914_101630…MP4, `DJI_0924` = dji_mimo_20260924_100802…MP4.
