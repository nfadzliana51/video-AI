# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **PREVIEW v08 — menunggu kelulusan. Belum final export.** (v01–v07 disimpan untuk perbandingan)

- Preview: `out/preview_v08.mp4` (1080×1920, 25 fps, 49.12 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)
- Brand: BIG HOME EXPO + Norhendi Cabinet (logo sebaris) · Booth A57 & A58
- Audio v08: **VO ElevenLabs yang dibekalkan** (`audio/vo/vo_elevenlabs_luqman.mp3`, 48.1 s, tidak dipotong/dipercepat) + muzik event original (≈120.7 BPM) di-duck ~11 dB di bawah suara. Tiada bunyi footage/SFX.
- Durasi melebihi sasaran 30–40 s kerana VO sendiri 48.1 s; visual diselaraskan ikut suara.

## Flow v08 (timeline output; masa VO dianggar daripada jeda, bukan transkripsi)

| Output | Babak | Sumber (timecode asal) | VO (anggaran) | Teks atas skrin |
|---|---|---|---|---|
| 0.00–3.84 | Hook | IMG_8757 0.00–3.04 → IMG_8688 0.00–0.80 | Nak buat kabinet… | NAK BUAT KABINET? |
| 3.84–6.68 | Persoalan | IMG_8788 0.00–2.67 (0.94×) | Tapi pening… | Tapi pening nak mula dari mana? |
| 6.68–10.40 | Penerangan | Kad motion | Senang je. Sebelum datang expo… | Pastikan bawa ini: 01 · 02 (EXTRA) |
| 10.40–16.96 | Point 01 | Diagram ilustrasi → pelan lantai | Pertama, ukuran ruang… floor plan | Panjang dinding → Tinggi siling → Atau bawa floor plan rumah |
| 16.96–20.80 | Point 02 quick-cut (4 × 0.96 s) | DJI_0924 0.5 · IMG_7562 1.0 · IMG_8748 1.0 (skrin TV dikaburkan) · IMG_5398 3.2 | Kedua, ni extra… | 02 Design yang anda minat (EXTRA) |
| 20.80–24.12 | Point 02 moodboard | DJI_0924 · IMG_7562 · IMG_5398 · DJI_0914 | Gambar dari Instagram… | + Gambar atau screenshot pun boleh |
| 24.12–28.20 | Kenapa | IMG_8777 0.00–3.22 (0.79×) | Kenapa? Sebab… | Kenapa perlu bawa? |
| 28.20–34.28 | Jambatan | IMG_8683 0.00–5.20 (0.855×) | Jadi, bawa semua ni ke Norhendi Cabinet, Booth A57 dan A58 | Logo sebaris · BOOTH A57 & A58 |
| 34.28–36.84 | Takeaway | Kad motion (muzik breakdown + riser) | Datang bersedia… | Datang bersedia, bincang lebih yakin. |
| 36.84–49.12 | Info event + CTA (drop muzik) | Latar IMG_8784 kabur | Jumpa kami di BIG HOME EXPO… | Tarikh · masa · tempat · BOOTH A57 & A58 |

Tidak digunakan dalam v08: IMG_8682, IMG_1251, IMG_1258, IMG_1567, IMG_1575, IMG_1589, IMG_8783, IMG_8785, IMG_8787 (IMG_8784 hanya latar kabur kad akhir; DJI_0914 hanya dalam moodboard).

## Struktur projek

```
src/timeline.json      # SATU sumber timing: segmen + cue SFX (dipakai visual & audio)
src/BigHomeExpo.tsx    # babak S1–S9 (teks, kamera virtual, kad)
src/components.tsx     # Cam (punch-in/zoom berlabuh), PointLabel, Chip, Sweep, CardBG
src/theme.ts           # warna brand (kuning #FFF200 + putih atas gelap) & safe area
scripts/make_audio.py  # VO + muzik event original (di-duck bawah VO) melalui kod → public/audio/mix.wav
scripts/make_proxies.sh# jana proxy 1440×2560 daripada .MOV asal (tidak ubah fail asal)
public/brand, public/fonts (Inter Display, SIL OFL), public/audio
audio/vo/              # VO asal (ElevenLabs) — tidak diubah
audio/stems/           # music.wav, music_ducked.wav, vo_placed.wav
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
