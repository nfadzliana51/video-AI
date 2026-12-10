# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **FINAL EXPORT siap** (diluluskan daripada preview v12): `out/final/BigHomeExpo_Norhendi_FINAL_1080x1920.mp4` (H.264 CRF 16, AAC 320 kbps, 50.0 s, -14 LUFS). Preview v01–v12 disimpan untuk rujukan.

Kredit muzik untuk caption posting (semak syarat freetouse.com): *Music: "Creamy" by Limujii (freetouse.com)*

- Preview: `out/preview_v12.mp4` (1080×1920, 25 fps, 50.00 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)
- Brand: BIG HOME EXPO + Norhendi Cabinet (logo sebaris) · Booth A57 & A58
- Audio: **VO ElevenLabs yang dibekalkan** (`audio/vo/vo_elevenlabs_luqman.mp3`, 48.1 s, tidak dipotong/dipercepat, mula pada 0.20 s) + **muzik latar yang dibekalkan: "Creamy" oleh Limujii (freetouse.com)** (`audio/music/`), dimainkan dari 66.56 s supaya bahagian penuh lagu bermula tepat pada kad info event; di-duck ~14 dB di bawah suara. Tiada bunyi footage. (Muzik event jana-kod lama kekal sebagai fallback jika `music.file` dibuang.)
- v11: kesan setiap kali gambar ditunjuk, visual + bunyi pada frame yang sama (`cues.sfx`): gambar hook = flash + goncang kecil + bunyi tepek; quick-cut design = punch-in + flash + whoosh; jubin moodboard = flash + pop. SFX dijana melalui kod, ~10 dB di bawah puncak suara.
- v09: setiap babak dan teks disegerakkan dengan **masa perkataan sebenar** (transkripsi Whisper medium yang dijalankan setempat). Durasi melebihi sasaran 30–40 s kerana VO sendiri 48.1 s.

## Flow v12 (masa VO = masa perkataan sebenar + 0.20 s)

| Output (s) | Babak | Sumber (timecode asal) | VO bermula | Teks atas skrin |
|---|---|---|---|---|
| 0.00–3.84 | Hook | IMG_8757 0.00–3.04 → IMG_8688 0.00–0.80 + gambar `public/photos/` (dapur, wardrobe, kabinet TV) ditepek ikut perkataan | "Nak buat kabinet dapur (1.18), wardrobe (2.08) atau kabinet TV (2.80)…" | NAK BUAT KABINET? + label DAPUR / WARDROBE / KABINET TV |
| 3.84–6.64 | Persoalan | IMG_8788 0.00–2.63 (0.94×) | "Tapi pening…" 3.96 | Tapi pening nak mula dari mana? |
| 6.64–11.00 | Penerangan | Kad motion | "Senang je…" 6.75 · "bawa dua benda ni" 9.40 | Pastikan bawa ini: 01 · 02 (EXTRA) |
| 11.00–17.52 | Point 01 | Diagram ilustrasi → pelan lantai | "Pertama…" 11.13 · "Panjang dinding" 12.88 · "tinggi ceiling" 14.02 · "Atau… floor plan" 14.88 | Panjang dinding → Tinggi siling → Atau bawa floor plan rumah |
| 17.52–20.52 | Point 02 quick-cut (3 × 1.0 s) | DJI_0924 0.5 · IMG_7562 1.0 · IMG_8748 1.0 (skrin TV dikaburkan) | "Kedua, ni extra…" 17.65 | 02 Design yang anda minat (EXTRA) |
| 20.52–24.04 | Point 02 moodboard | DJI_0924 · IMG_7562 · IMG_5398 · DJI_0914 | "Gambar dari Instagram…" 20.72 | + Gambar atau screenshot pun boleh |
| 24.04–28.04 | Kenapa | IMG_8777 0.00–3.16 (0.79×) | "Kenapa?" 24.17 · "Sebab…" 24.96 | Kenapa perlu bawa? + sebab |
| 28.04–33.28 | Jambatan (a) | IMG_8683 0.00–5.24 | "Jadi, bawa semua ni ke Norhendi Cabinet di BIG HOME EXPO…" 28.17 | Bawa semua ni ke → logo sebaris (29.8) |
| 33.28–36.76 | Jambatan (b) | IMG_8757 2.95–6.19 (0.93×) | "Booth A57 dan A58" 34.16 | BOOTH A57 & A58 (34.1) |
| 36.76–39.32 | Takeaway | Kad motion (muzik breakdown + riser) | "Datang bersedia…" 36.89 · "bincang…" 38.12 | Datang bersedia, bincang lebih yakin. |
| 39.32–50.00 | Info event + CTA (drop muzik) | Latar IMG_8784 kabur | "Jumpa kami…" 39.45 · "18 hingga 20…" 41.44 · "dari pukul 11…" 43.38 · "di Ballroom…" 45.66 · tamat 48.17 | Logo → tarikh (41.4) → masa (43.4) → tempat (45.6) → BOOTH A57 & A58 (47.5) |

Tidak digunakan dalam v09: IMG_8682, IMG_1251, IMG_1258, IMG_1567, IMG_1575, IMG_1589, IMG_8783, IMG_8785, IMG_8787 (IMG_8784 hanya latar kabur kad akhir; IMG_5398 dan DJI_0914 hanya dalam moodboard).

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
