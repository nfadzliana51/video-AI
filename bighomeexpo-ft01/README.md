# BIG HOME EXPO — VGC-FT01 (Edit Footage · Fast Track)

Status: **PREVIEW v05 — menunggu kelulusan. Belum final export.** (v01–v04 disimpan untuk perbandingan)

- Preview: `out/preview_v05.mp4` (1080×1920, 25 fps, 39.28 s, H.264 + AAC)
- Objektif: Awareness–Edutainment · Audience: orang yang nak buat kabinet
- Gaya: Point-by-Point Explainer (hybrid: footage expo + kad/diagram motion)
- Brand: BIG HOME EXPO + Norhendi Cabinet (logo sebaris) · Booth A57 & A58
- Audio v03: **muzik event original sahaja** (125 BPM, dijana melalui kod). Bunyi asal footage dan SFX dibuang.

## Flow v05 (timeline output, bukan timecode footage asal)

| Output | Babak | Sumber (timecode asal) | Teks atas skrin |
|---|---|---|---|
| 0.00–3.20 | Hook | IMG_8757 0.00–2.40 (booth Norhendi) → IMG_8688 0.00–0.80 (papan tanda + staf) | NAK BUAT KABINET? |
| 3.20–5.88 | Persoalan | IMG_8788 0.00–2.68 (punch-in) | Tapi pening nak mula dari mana? |
| 5.88–8.88 | Penerangan | Kad motion | Sebelum datang ke expo, pastikan bawa ini: 01 Ukuran ruang / floor plan · 02 Design yang anda minat (EXTRA) |
| 8.88–14.08 | Point 01 | Diagram ilustrasi: dinding + kabinet (tanpa tingkap/sink/plug) → pelan lantai rumah, dapur ditonjolkan | Ukuran ruang: Panjang dinding → Tinggi siling → Atau bawa floor plan rumah |
| 14.08–18.88 | Point 02 quick-cut (ikut beat, 0.96 s setiap satu) | IMG_1567 1.0 · IMG_1251 1.0 · IMG_1589 2.0 (skrin TV dikaburkan) · IMG_1258 0.4 · IMG_1575 2.4 | 02 Design yang anda minat (EXTRA) |
| 18.88–22.24 | Point 02 moodboard 6 gambar | IMG_1567 0.0/2.6 · IMG_1251 2.6/0.2 · IMG_1258 0.0 · IMG_1575 1.6 | + Gambar atau screenshot pun boleh |
| 22.24–26.16 | Kenapa | IMG_8682 0.00–3.92 (kaunter Norhendi; ada standee promosi dalam frame) | Kenapa perlu bawa? Senang terangkan ruang & citarasa anda |
| 26.16–30.08 | Jambatan | IMG_8683 0.40–4.32 (booth Norhendi penuh pelanggan; panel di bawah supaya papan tanda kelihatan) | Bawa semua ni ke [BIG HOME EXPO | Norhendi Cabinet] · BOOTH A57 & A58 |
| 30.08–33.28 | Takeaway (muzik breakdown + riser) | Kad motion | Datang bersedia, bincang lebih yakin. |
| 33.28–39.28 | Info event + CTA (drop muzik) | Latar IMG_8784 kabur | Logo sebaris · 18–20 Disember 2026 (Jumaat–Ahad) · 11 pagi–9 malam · Setia City Convention Centre (SCCC) · Ballroom · "Jumpa kami di BOOTH A57 & A58" |

Tidak digunakan dalam v05: IMG_8783, IMG_8785, IMG_8787 (IMG_8784 hanya sebagai latar kabur kad akhir).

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
