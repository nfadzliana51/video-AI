# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **PREVIEW v01 — menunggu kelulusan. Belum final export.**

- Preview: `out/preview_v01.mp4` (1080×1920, 25 fps, 35.2 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)

## Flow (timeline output, bukan timecode footage asal)

| Output | Babak | Sumber (timecode asal) | Teks atas skrin |
|---|---|---|---|
| 0.00–1.84 | Hook | IMG_8784 0.00–1.84 | NAK BUAT KABINET? |
| 1.84–4.52 | Persoalan | IMG_8788 0.00–2.68 (punch-in pada pengunjung pegang kepala) | Tapi pening nak mula dari mana? |
| 4.52–7.52 | Penerangan | Kad motion | Sebelum jumpa pembekal kabinet, sediakan 3 perkara ini |
| 7.52–12.72 | Point 01 | Diagram ilustrasi (bertanda "ILUSTRASI") | Ukur ruang: panjang dinding → tinggi siling → tingkap, plug & paip air |
| 12.72–17.92 | Point 02 | IMG_8787 0.20–5.40 (zoom ke kalkulator/tangan, kemudian zoom out) | Tetapkan bajet: tahu julat bajet sebelum pilih design |
| 17.92–21.84 | Point 03 | IMG_8783 0.00–3.92 | Tanya soalan betul: Material · Kemasan · Tempoh siap |
| 21.84–25.76 | Contoh / jambatan | IMG_8785 0.00–3.92 | Bawa 3 perkara ni ke BIG HOME EXPO (logo) |
| 25.76–28.56 | Takeaway | Kad motion | Datang bersedia, bincang lebih yakin. |
| 28.56–35.20 | Info event + CTA | Latar IMG_8784 kabur | 18–20 Disember 2026 (Jumaat–Ahad) · 11 pagi–9 malam · Setia City Convention Centre (SCCC) · Ballroom · "Jumpa anda di sana!" (CTA SEMENTARA) |

Semua 5 klip digunakan sepenuhnya (jumlah footage ~17.9 s); kad motion mengisi baki untuk capai 30–40 s.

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
npm run render
```

`remotion.config.ts` menunjuk ke Chromium headless pada mesin cloud ini; buang baris `setBrowserExecutable` jika render di komputer lain.
