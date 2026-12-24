# Monster Clash 3D: catatan proyek

Arena pertarungan monster 3D, AI lawan AI atau dimainkan sendiri. Tujuan utamanya merekam video pendek (9:16 atau 16:9). Hasil akhirnya satu file mandiri: `arena3d.html`.

## Cara kerja dengan pemilik proyek

- Jawab dalam bahasa Indonesia, singkat, inti dulu.
- Semua fighter adalah desain orisinal dengan nama, bentuk, dan warna sendiri. Kalau pemilik mengirim gambar atau nama karakter terkenal, ambil idenya saja (misalnya "naga gemuk bersayap"), jangan meniru desainnya.
- Nama jurus tidak berubah saat mega. Cukup ditambah tanda `+`, dan efeknya yang naik.
- Kedua fighter selalu mulai dengan HP yang sama supaya adil.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm install` | Sekali di awal |
| `npm start` | Buka di `http://localhost:3000` |
| `npm run build` | Bangun ulang `arena3d.html`. Wajib setelah mengubah `src/` atau `src3d/` |
| `npm test` | Cek aturan pertarungan. Semua baris harus PASS |
| `TEAM=KG node sim.mjs 60 b` | Simulasi 60 fight untuk melihat keseimbangan |
| `ASPECT=16:9 TEAM=PG FPS=30 node render3d.mjs 5 out.mp4` | Render MP4. Butuh Playwright dan ffmpeg |

Render video 41 detik pada 30 fps memakan sekitar 8 menit di mesin cloud.

## Isi folder

- `src/game.js`: `CFG` (HP, cooldown, kecepatan, ukuran arena), daftar jurus `MOVES`, kontrol pemain, suara.
- `src/battle.js`: akurasi, critical, status, cuaca, terrain, dodge, clash.
- `src/ghost.js`, `src/ptero.js`, `src/dragon.js`: aturan Ghost, Stonewing, dan Dragonguy.
- `src3d/models.js`: bentuk 3D fighter. `anim.js`: gerakan (GSAP). `stage.js`: arena dan efek jurus. `hud.js`: tampilan HP dan kartu jurus.
- `assets/models/`: ekspor GLB. `1.glb` = normal, `1m.glb` = mega, dan seterusnya. File yang diganti akan dipakai sebagai pengganti model bawaan.
- `default.json` mencatat ekspor bawaan. Kalau model bawaan diubah di `models.js`, GLB dan catatan ini harus diekspor ulang, kalau tidak GLB lama dianggap model pengganti.

## Fighter

| Kode | Nama | Tipe | Jurus dan cooldown (detik) |
|---|---|---|---|
| H | Humanosaur | Grass / Poison | Protect 4, Synthesis 30, Solar Beam 5, Petal Dance 12 |
| Z | Zardman | Fire / Flying | Dragon Claw 3, Blast Burn 7, Air Slash 3.5, Ancient Power 5 |
| T | Turtleguy | Water | Flash Cannon 3, Aura Sphere 4, Dark Pulse 3.5, Hydro Cannon 7 |
| G | Ghost | Ghost / Poison | Shadow Ball 3, Sludge Wave 5, Focus Blast 5, Nasty Plot 8 |
| P | Stonewing | Rock / Flying | Dual Wingbeat 3, Stone Edge 5, Earthquake 6, Tailwind 16 |
| K | Dragonguy | Dragon / Flying | Draco Meteor 10, Hurricane 10, Thunderbolt 8, Extreme Speed 3 |

## Aturan yang sudah disepakati

- HP 2000. Mega Evolve terbuka di bawah 50% HP, sekali per fight. Pemain manusia memilih sendiri waktunya.
- Perubahan stat sementara, paling banyak 4 tingkat ke atas atau ke bawah.
- Kelemahan dan ketahanan tipe berlaku.
- Clash: jurus yang bertabrakan dengan power sama hancur dua-duanya. Kalau beda, yang lemah hancur dan damage pemenang berkurang.
- Dodge: cooldown 10 detik. Jurus dengan akurasi tinggi lebih sulit dihindari.
- Semua jurus punya cooldown. Sisa detiknya tampil di kartu.
- Priority move (`prio` di `MOVES`) keluar tanpa menunggu jeda antar jurus. Psychic Terrain memblokirnya terhadap lawan yang menapak tanah.
- Extreme Speed: charge 0,24 detik, lalu melesat seperti teleport ke depan musuh. Kebal projectile saat melesat.
- Mega Turtleguy: satu meriam besar di punggung, meriam tangan mengecil.
- Tombol Attach GLB dan Download ZIP disembunyikan. Nyalakan lagi dengan `CFG.attach = true` atau buka `arena3d.html?glb=1`.

Simulasi memakai langkah tetap 1/60 detik dan angka acak ber-seed (`G.rnd`), jadi seed yang sama menghasilkan fight yang sama. Untuk efek visual pakai `vr()`, bukan `G.rnd`, supaya hasil fight tidak ikut berubah.

## Status terakhir

- Keseimbangan belum rata. Dari 80 fight per lawan, Dragonguy menang 66 lawan Zardman, 35 lawan Humanosaur, 28 lawan Turtleguy, 13 lawan Stonewing, dan 0 lawan Ghost. Ghost paling kuat.
- Memendekkan jeda antar jurus Dragonguy (`CFG.tempo.K`) sudah dicoba dan tidak membantu. Dugaan berikutnya: cooldown 10/10/8 terlalu panjang.
- Belum dites di HP sungguhan. Video MP4 baru sejak perubahan clash, dodge, Stonewing, dan Dragonguy belum dirender.

## Menunggu keputusan pemilik

1. Apakah Dragonguy diperkuat dengan cooldown lebih pendek?
2. Render MP4 fight baru: 9:16 atau 16:9?
