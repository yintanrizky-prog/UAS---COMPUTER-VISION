# AI Workout Duel — Multi-Exercise Challenge

Aplikasi web latihan kebugaran real-time berbasis **MediaPipe Pose** dan **PeerJS** untuk mode **Solo** maupun **Multiplayer Room**, dengan tampilan kamera, *scoreboard*, *timer*, panduan gerakan, serta *modal* peraturan sebelum bermain[cite: 3, 4, 5].

## Live Demo
- **GitHub Pages:** https://yintanrizky-prog.github.io/Praktek---Computer-Vision/[cite: 6]

## Fitur Utama
- **5 Jenis Gerakan**: Squat, Push-Up, Jumping Jack, Sit-Up / Crunch, dan Lunge[cite: 3, 4].
- **Pilihan Durasi**: 15, 30, 45, 60, dan 90 detik[cite: 4].
- **Sisi Pantau Fleksibel**: Otomatis, Depan, Kiri, dan Kanan[cite: 3, 4].
- **Peraturan Sebelum Main**: *Modal* aturan yang muncul saat memulai sesi (dapat dibuka ulang kapan saja lewat tombol **Peraturan**) lengkap dengan konfirmasi persetujuan dan ringkasan panduan gerakan terpilih.
- **Multiplayer Room (PeerJS)**: Buat room dengan kode acak, gabung room lawan, sinkronisasi mulai duel, serta pemantauan skor dan selisih repetisi secara *real-time*[cite: 3, 4, 5].
- **Panduan & Hitung Mundur**: Animasi panduan gerakan, *countdown* persiapan 7 detik, visualisasi sudut sendi pada kamera, serta rekap hasil akhir sesi[cite: 3, 4, 5].

## Struktur Proyek
- `index.html` — Struktur halaman, form kontrol, panel room, area kamera/kanvas, dan *modal* peraturan[cite: 4].
- `style.css` — Pengaturan tata letak responsif, tema gelap, dan gaya *modal* peraturan[cite: 5].
- `script.js` — Logika deteksi pose MediaPipe, perhitungan sudut sendi dan repetisi, *timer*, alur persetujuan aturan, serta sinkronisasi PeerJS[cite: 3].
- `README.md` — Dokumentasi proyek.

## Cara Menjalankan
1. Buka langsung tautan **GitHub Pages** di atas, atau jalankan secara lokal menggunakan **Live Server** di VS Code[cite: 6].
2. Izinkan akses **kamera** pada *browser* saat diminta.
3. Masukkan nama, pilih gerakan, durasi, dan sisi pantau, lalu setujui peraturan sebelum klik **Mulai Solo (7s)** atau **Buat Room**.

## Catatan Penggunaan
- Memerlukan koneksi internet aktif untuk memuat MediaPipe Tasks Vision, model Pose Landmarker, dan library PeerJS[cite: 3, 4].
- Pastikan pencahayaan cukup dan bagian tubuh yang dipantau terlihat jelas di dalam *frame* kamera agar pembacaan sudut sendi akurat[cite: 3].
