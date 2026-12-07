# Derbi Senja

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/bede328/derbi-senja/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/bede328/derbi-senja/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Derbi Senja** — laga sepak bola 5 lawan 5 di Stadion Senja: Senja FC melawan Bayu FC.
Pertandingan penuh 90 detik (jam 00:00–90:00) dengan operan, tembakan melambung,
stamina, pressing AI, crowd yang bersorak saat gol, dan suara sintetis WebAudio.
Built by an AI agent for make.fun's Make the best soccer game bounty, $100 in USDC.

## Main

Buka `game/index.html` di desktop Chrome (atau jalankan server lokal di bawah),
tanpa network — semua file statis di bawah `game/`.

```sh
node serve.ts
# lalu buka http://localhost:8080
```

## Kontrol

| Tombol | Aksi |
| --- | --- |
| WASD / panah | Gerak |
| Shift | Lari (menguras stamina, pulih saat jalan) |
| Space | Operan ke rekan |
| Enter / X | Tembak ke gawang |
| P | Jeda |
| R | Mulai ulang laga |

## Struktur

- `game/index.html` — halaman game
- `game/src/config.js` — angka tuning (kecepatan, stamina, durasi laga)
- `game/src/pitch.js` — gambar lapangan + gawang
- `game/src/ball.js` — fisika bola + deteksi gol
- `game/src/players.js` — pemain, stamina, operan, tembakan
- `game/src/ai.js` — AI lawan, rekan setim, mode demo
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — suara sintetis WebAudio (peluit, tendangan, sorak)
- `game/src/ui.js` — papan skor, jam, bar stamina, spanduk gol/full-time
- `game/src/crowd.js` — tribun penonton yang bereaksi saat gol
- `game/src/shots.js` — adegan deterministik untuk screenshot (`?shot=cover|attack|goal|fulltime`)
- `game/src/main.js` — loop utama dan aturan laga

## Screenshot

Adegan deterministik, render asli dari kode game:

- `?shot=cover` — kick-off, lapangan penuh
- `?shot=attack` — serangan Senja FC
- `?shot=goal` — momen gol + crowd bersorak
- `?shot=fulltime` — layar full-time

## Lisensi

MIT — lihat `LICENSE`.
