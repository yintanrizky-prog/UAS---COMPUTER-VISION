import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const KONFIG_GERAKAN = {
  squat: {
    nama: "SQUAT",
    judulPanduan: "Contoh SQUAT",
    instruksi: "Posisikan pinggul, lutut, dan pergelangan kaki terlihat jelas di kamera",
    kiri: [23, 25, 27],
    kanan: [24, 26, 28],
    batasBawah: 105,
    batasAtas: 162,
    pesanTurun: "Turunkan pinggul lebih dalam (SQUAT)",
    pesanNaik: "Dorong pinggul naik hingga berdiri tegak"
  },
  pushup: {
    nama: "PUSH-UP",
    judulPanduan: "Contoh PUSH-UP",
    instruksi: "Arahkan kamera dari samping agar bahu, siku, dan pergelangan tangan terlihat",
    kiri: [11, 13, 15],
    kanan: [12, 14, 16],
    batasBawah: 98,
    batasAtas: 158,
    pesanTurun: "Tekuk siku hingga dada mendekati lantai",
    pesanNaik: "Dorong tubuh naik sampai lengan lurus"
  },
  jumpingjack: {
    nama: "JUMPING JACK",
    judulPanduan: "Contoh JUMPING JACK",
    instruksi: "Mundur sedikit agar seluruh tubuh (tangan & kaki) masuk frame",
    kiri: [23, 11, 13],
    kanan: [24, 12, 14],
    batasBawah: 55,
    batasAtas: 135,
    pesanTurun: "Buka kaki dan angkat tangan ke atas",
    pesanNaik: "Tutup kaki dan turunkan tangan ke samping"
  },
  situp: {
    nama: "SIT-UP / CRUNCH",
    judulPanduan: "Contoh SIT-UP",
    instruksi: "Posisikan bahu, pinggul, dan lutut terlihat dari sisi samping",
    kiri: [11, 23, 25],
    kanan: [12, 24, 26],
    batasBawah: 68,
    batasAtas: 118,
    pesanTurun: "Angkat badan/dada mendekati lutut",
    pesanNaik: "Turunkan badan kembali ke posisi awal"
  },
  lunge: {
    nama: "LUNGE",
    judulPanduan: "Contoh LUNGE",
    instruksi: "Posisikan pinggul, lutut, dan pergelangan kaki terlihat jelas di frame",
    kiri: [23, 25, 27],
    kanan: [24, 26, 28],
    batasBawah: 102,
    batasAtas: 158,
    pesanTurun: "Langkahkan kaki & tekuk lutut hingga ~90°",
    pesanNaik: "Kembali ke posisi tegak untuk menyelesaikan 1 rep"
  }
};

const el = {
  inputNama: document.getElementById("input-nama"),
  selectGerakan: document.getElementById("select-gerakan"),
  selectDurasi: document.getElementById("select-durasi"),
  selectSisi: document.getElementById("select-sisi"),
  btnSolo: document.getElementById("btn-solo"),
  btnBuatRoom: document.getElementById("btn-buat-room"),
  inputKodeRoom: document.getElementById("input-kode-room"),
  btnGabungRoom: document.getElementById("btn-gabung-room"),
  btnBukaAturan: document.getElementById("btn-buka-aturan"),
  btnBukaAturanRoom: document.getElementById("btn-buka-aturan-room"),
  roomSetup: document.getElementById("room-setup"),
  roomInfo: document.getElementById("room-info"),
  badgeRoom: document.getElementById("badge-room"),
  statusKoneksi: document.getElementById("status-koneksi"),
  btnMulaiDuel: document.getElementById("btn-mulai-duel"),
  btnKeluarRoom: document.getElementById("btn-keluar-room"),
  labelNamaKamu: document.getElementById("label-nama-kamu"),
  hudSkorKamu: document.getElementById("hud-skor-kamu"),
  hudGerakanLabel: document.getElementById("hud-gerakan-label"),
  hudWaktu: document.getElementById("hud-waktu"),
  hudSisi: document.getElementById("hud-sisi"),
  hudFps: document.getElementById("hud-fps"),
  btnReset: document.getElementById("btn-reset"),
  cardLawan: document.getElementById("card-lawan"),
  labelNamaLawan: document.getElementById("label-nama-lawan"),
  hudSkorLawan: document.getElementById("hud-skor-lawan"),
  hudSelisih: document.getElementById("hud-selisih"),
  video: document.getElementById("webcam"),
  canvas: document.getElementById("output-canvas"),
  guideTitle: document.getElementById("guide-title"),
  guideCanvas: document.getElementById("guide-canvas"),
  overlayPersiapan: document.getElementById("overlay-persiapan"),
  countdownAngka: document.getElementById("countdown-angka"),
  countdownInstruksi: document.getElementById("countdown-instruksi"),
  overlaySelesai: document.getElementById("overlay-selesai"),
  hasilJudul: document.getElementById("hasil-judul"),
  akhirNamaKamu: document.getElementById("akhir-nama-kamu"),
  akhirSkorKamu: document.getElementById("akhir-skor-kamu"),
  akhirVs: document.getElementById("akhir-vs"),
  kolomAkhirLawan: document.getElementById("kolom-akhir-lawan"),
  akhirNamaLawan: document.getElementById("akhir-nama-lawan"),
  akhirSkorLawan: document.getElementById("akhir-skor-lawan"),
  hasilDetail: document.getElementById("hasil-detail"),
  btnMainLagi: document.getElementById("btn-main-lagi"),
  statusBar: document.getElementById("status-bar"),
  modalAturan: document.getElementById("modal-aturan"),
  aturanFokusGerakan: document.getElementById("aturan-fokus-gerakan"),
  checkboxSetujuAturan: document.getElementById("checkbox-setuju-aturan"),
  btnKonfirmasiAturan: document.getElementById("btn-konfirmasi-aturan"),
  btnBatalAturan: document.getElementById("btn-batal-aturan"),
  btnTutupAturan: document.getElementById("btn-tutup-aturan")
};

const ctx = el.canvas.getContext("2d");
const guideCtx = el.guideCanvas.getContext("2d");
const drawingUtils = new DrawingUtils(ctx);

let poseLandmarker = null;
let aiSiap = false;
let fasePermainan = "idle";
let modeGerakan = "squat";
let skorKamu = 0;
let skorLawan = null;
let namaLawan = "Lawan";
let faseRep = "atas";
let sudutHalus = null;
let waktuSisa = 30;
let durasiTerpilih = 30;
let intervalCountdown = null;
let intervalTimer = null;
let waktuTerakhirVideo = -1;
let jumlahFrameFps = 0;
let waktuFpsTerakhir = performance.now();

let peer = null;
let koneksiPeer = null;
let adalahHost = false;
let kodeRoomAktif = "";

let aturanDisetujui = false;
let aksiTertundaSetelahAturan = null;

function setStatus(teks) {
  el.statusBar.textContent = teks;
}

function getNamaKamu() {
  const nilai = el.inputNama.value.trim();
  return nilai || "Pemain 1";
}

function perbaruiLabelPemain() {
  el.labelNamaKamu.textContent = getNamaKamu();
  el.akhirNamaKamu.textContent = getNamaKamu();
}

function perbaruiFokusAturan() {
  const cfg = KONFIG_GERAKAN[el.selectGerakan.value] || KONFIG_GERAKAN.squat;
  el.aturanFokusGerakan.innerHTML =
    `<strong>Gerakan Terpilih: ${cfg.nama}</strong> — ${cfg.instruksi}.`;
}

function perbaruiInfoGerakan() {
  modeGerakan = el.selectGerakan.value;
  durasiTerpilih = parseInt(el.selectDurasi.value, 10) || 30;
  const cfg = KONFIG_GERAKAN[modeGerakan];

  el.hudGerakanLabel.textContent = cfg.nama;
  el.guideTitle.textContent = cfg.judulPanduan;
  el.countdownInstruksi.textContent = cfg.instruksi;
  perbaruiFokusAturan();

  if (fasePermainan === "idle") {
    waktuSisa = durasiTerpilih;
    el.hudWaktu.textContent = String(waktuSisa);
  }
  faseRep = "atas";
  sudutHalus = null;
}

function bukaModalAturan(aksiSetelahSetuju = null) {
  aksiTertundaSetelahAturan = aksiSetelahSetuju;
  perbaruiFokusAturan();
  el.checkboxSetujuAturan.checked = aturanDisetujui;
  el.btnKonfirmasiAturan.disabled = !aturanDisetujui;
  el.btnKonfirmasiAturan.textContent = aksiSetelahSetuju
    ? "Setuju & Mulai (7s)"
    : "Setuju & Simpan";
  el.modalAturan.classList.remove("hidden");
}

function tutupModalAturan(batalkanAksi = true) {
  el.modalAturan.classList.add("hidden");
  if (batalkanAksi) {
    aksiTertundaSetelahAturan = null;
  }
}

function jalankanDenganAturan(aksi) {
  if (aturanDisetujui) {
    aksi();
    return;
  }
  bukaModalAturan(aksi);
}

function hitungSudut(a, b, c) {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;

  const dot = abx * cbx + aby * cby;
  const magAB = Math.hypot(abx, aby);
  const magCB = Math.hypot(cbx, cby);
  if (magAB === 0 || magCB === 0) return 180;

  const cosAngle = Math.max(-1, Math.min(1, dot / (magAB * magCB)));
  return (Math.acos(cosAngle) * 180) / Math.PI;
}

function pilihSisiTerbaik(landmarks, modeAktif, pilihanSisi) {
  const kiri = KONFIG_GERAKAN[modeAktif].kiri;
  const kanan = KONFIG_GERAKAN[modeAktif].kanan;

  if (pilihanSisi === "depan") return { indeks: kiri, label: "DEPAN" };
  if (pilihanSisi === "kiri") return { indeks: kiri, label: "KIRI" };
  if (pilihanSisi === "kanan") return { indeks: kanan, label: "KANAN" };

  const visKiri = ((landmarks[kiri[1]].visibility || 0) + (landmarks[kiri[2]].visibility || 0)) / 2;
  const visKanan = ((landmarks[kanan[1]].visibility || 0) + (landmarks[kanan[2]].visibility || 0)) / 2;

  return visKiri >= visKanan
    ? { indeks: kiri, label: "KIRI" }
    : { indeks: kanan, label: "KANAN" };
}

function prosesGerakan(sudutMentah, cfg) {
  sudutHalus = sudutHalus === null ? sudutMentah : sudutHalus * 0.65 + sudutMentah * 0.35;

  if (modeGerakan === "jumpingjack") {
    if (faseRep === "atas" && sudutHalus >= cfg.batasAtas) {
      faseRep = "bawah";
      setStatus(cfg.pesanNaik);
    } else if (faseRep === "bawah" && sudutHalus <= cfg.batasBawah) {
      faseRep = "atas";
      if (fasePermainan === "bermain") {
        skorKamu += 1;
        el.hudSkorKamu.textContent = String(skorKamu);
        kirimDataPeer({ tipe: "skor", skor: skorKamu });
        perbaruiSelisihLawan();
      }
      setStatus(`Repetition ${cfg.nama}: ${skorKamu}`);
    } else {
      setStatus(faseRep === "atas" ? cfg.pesanTurun : cfg.pesanNaik);
    }
    return;
  }

  if (faseRep === "atas" && sudutHalus <= cfg.batasBawah) {
    faseRep = "bawah";
    setStatus(cfg.pesanNaik);
  } else if (faseRep === "bawah" && sudutHalus >= cfg.batasAtas) {
    faseRep = "atas";
    if (fasePermainan === "bermain") {
      skorKamu += 1;
      el.hudSkorKamu.textContent = String(skorKamu);
      kirimDataPeer({ tipe: "skor", skor: skorKamu });
      perbaruiSelisihLawan();
    }
    setStatus(`Repetition ${cfg.nama}: ${skorKamu}`);
  } else {
    setStatus(faseRep === "atas" ? cfg.pesanTurun : cfg.pesanNaik);
  }
}

function gambarPanduanAnimasi() {
  const w = el.guideCanvas.width;
  const h = el.guideCanvas.height;
  const t = (performance.now() % 1800) / 1800;
  const g = Math.sin(t * Math.PI * 2) * 0.5 + 0.5;

  guideCtx.clearRect(0, 0, w, h);
  guideCtx.strokeStyle = "#38bdf8";
  guideCtx.fillStyle = "#38bdf8";
  guideCtx.lineWidth = 3;
  guideCtx.lineCap = "round";
  guideCtx.lineJoin = "round";

  const drawHead = (x, y, r = 5.5) => {
    guideCtx.beginPath();
    guideCtx.arc(x, y, r, 0, Math.PI * 2);
    guideCtx.stroke();
  };

  const drawSeg = (x1, y1, x2, y2) => {
    guideCtx.beginPath();
    guideCtx.moveTo(x1, y1);
    guideCtx.lineTo(x2, y2);
    guideCtx.stroke();
  };

  if (modeGerakan === "pushup") {
    const lantaiY = h - 18;
    const bahuX = 36;
    const pinggulX = 96;
    const bahuY = 44 + g * 18;
    const pinggulY = lantaiY - 12;

    drawHead(bahuX - 11, bahuY - 6, 5);
    drawSeg(bahuX, bahuY, pinggulX, pinggulY);
    drawSeg(pinggulX, pinggulY, w - 16, lantaiY);

    const sikuX = bahuX - 4 - g * 8;
    const sikuY = bahuY + (lantaiY - bahuY) * 0.55;
    drawSeg(bahuX, bahuY, sikuX, sikuY);
    drawSeg(sikuX, sikuY, bahuX + 2, lantaiY);

    guideCtx.save();
    guideCtx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    guideCtx.lineWidth = 1.5;
    drawSeg(12, lantaiY + 1, w - 12, lantaiY + 1);
    guideCtx.restore();
  } else if (modeGerakan === "situp") {
    const lantaiY = h - 16;
    const pinggulX = 76;
    const lututX = 48;
    const kakiX = 28;

    drawSeg(pinggulX, lantaiY, lututX, lantaiY - 24);
    drawSeg(lututX, lantaiY - 24, kakiX, lantaiY);

    const sudutTorso = -0.25 - g * 0.95;
    const panjangTorso = 34;
    const bahuX = pinggulX + Math.cos(sudutTorso) * panjangTorso;
    const bahuY = lantaiY + Math.sin(sudutTorso) * panjangTorso;

    drawSeg(pinggulX, lantaiY, bahuX, bahuY);
    drawHead(bahuX - 5, bahuY - 6, 5);
    drawSeg(bahuX, bahuY, bahuX - 16 - g * 6, bahuY + 6 - g * 8);

    guideCtx.save();
    guideCtx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    guideCtx.lineWidth = 1.5;
    drawSeg(14, lantaiY + 1, w - 14, lantaiY + 1);
    guideCtx.restore();
  } else if (modeGerakan === "lunge") {
    const cx = w * 0.5;
    const pinggulY = 44 + g * 18;
    const bahuY = pinggulY - 24;
    const bahuX = cx - g * 4;

    drawHead(bahuX, bahuY - 7, 5);
    drawSeg(bahuX, bahuY, cx, pinggulY);
    drawSeg(bahuX, bahuY + 6, bahuX - 12, bahuY + 15);

    const lututDepanX = cx - 22;
    const lututDepanY = pinggulY + 6 + g * 6;
    const kakiDepanX = cx - 26;
    const kakiDepanY = h - 10;
    drawSeg(cx, pinggulY, lututDepanX, lututDepanY);
    drawSeg(lututDepanX, lututDepanY, kakiDepanX, kakiDepanY);

    const lututBelakangX = cx + 18;
    const lututBelakangY = pinggulY + 14 + g * 14;
    const kakiBelakangX = cx + 32;
    const kakiBelakangY = h - 10;
    drawSeg(cx, pinggulY, lututBelakangX, lututBelakangY);
    drawSeg(lututBelakangX, lututBelakangY, kakiBelakangX, kakiBelakangY);
  } else if (modeGerakan === "jumpingjack") {
    const cx = w * 0.5;
    const lompatY = -g * 8;
    const kepalaY = 22 + lompatY;
    const pinggulY = 54 + lompatY;
    const lantaiY = h - 10;

    drawHead(cx, kepalaY, 5.5);
    drawSeg(cx, kepalaY + 5.5, cx, pinggulY);

    const bukaKaki = 9 + g * 18;
    drawSeg(cx, pinggulY, cx - bukaKaki, lantaiY + lompatY);
    drawSeg(cx, pinggulY, cx + bukaKaki, lantaiY + lompatY);

    const sudutTangan = Math.PI * 0.35 - g * (Math.PI * 0.72);
    const panjangLengan = 22;
    const bahuY = kepalaY + 10;
    drawSeg(
      cx,
      bahuY,
      cx - Math.cos(sudutTangan) * panjangLengan,
      bahuY + Math.sin(sudutTangan) * panjangLengan
    );
    drawSeg(
      cx,
      bahuY,
      cx + Math.cos(sudutTangan) * panjangLengan,
      bahuY + Math.sin(sudutTangan) * panjangLengan
    );
  } else {
    const cx = w * 0.5;
    const pinggulX = cx + g * 6;
    const pinggulY = 46 + g * 20;
    const bahuX = cx - g * 8;
    const bahuY = pinggulY - 22;

    drawHead(bahuX - g * 4, bahuY - 7, 5.5);
    drawSeg(bahuX, bahuY, pinggulX, pinggulY);
    drawSeg(bahuX, bahuY + 5, bahuX - 16 - g * 6, bahuY + 8 + g * 4);

    const lututX = pinggulX - 8 - g * 12;
    const lututY = pinggulY + 14 + g * 4;
    const kakiX = pinggulX - 4;
    const kakiY = h - 10;
    drawSeg(pinggulX, pinggulY, lututX, lututY);
    drawSeg(lututX, lututY, kakiX, kakiY);
  }

  requestAnimationFrame(gambarPanduanAnimasi);
}

function bersihkanTimer() {
  if (intervalCountdown) {
    clearInterval(intervalCountdown);
    intervalCountdown = null;
  }
  if (intervalTimer) {
    clearInterval(intervalTimer);
    intervalTimer = null;
  }
}

function mulaiPersiapan(durasiHitung = 7) {
  bersihkanTimer();
  perbaruiInfoGerakan();
  perbaruiLabelPemain();

  skorKamu = 0;
  faseRep = "atas";
  sudutHalus = null;
  el.hudSkorKamu.textContent = "0";
  el.overlaySelesai.classList.add("hidden");
  el.overlayPersiapan.classList.remove("hidden");
  fasePermainan = "persiapan";

  let hitungan = durasiHitung;
  el.countdownAngka.textContent = String(hitungan);
  setStatus(`Bersiap posisi ${KONFIG_GERAKAN[modeGerakan].nama} dalam ${hitungan} detik...`);

  intervalCountdown = setInterval(() => {
    hitungan -= 1;
    if (hitungan > 0) {
      el.countdownAngka.textContent = String(hitungan);
      setStatus(`Bersiap posisi ${KONFIG_GERAKAN[modeGerakan].nama} dalam ${hitungan} detik...`);
    } else {
      clearInterval(intervalCountdown);
      intervalCountdown = null;
      el.overlayPersiapan.classList.add("hidden");
      mulaiPermainanAktif();
    }
  }, 1000);
}

function mulaiPermainanAktif() {
  fasePermainan = "bermain";
  waktuSisa = durasiTerpilih;
  el.hudWaktu.textContent = String(waktuSisa);
  setStatus(`Mulai! Lakukan ${KONFIG_GERAKAN[modeGerakan].nama} secepatnya!`);

  intervalTimer = setInterval(() => {
    waktuSisa -= 1;
    el.hudWaktu.textContent = String(Math.max(0, waktuSisa));
    if (waktuSisa <= 0) {
      clearInterval(intervalTimer);
      intervalTimer = null;
      selesaikanPermainan();
    }
  }, 1000);
}

function selesaikanPermainan() {
  bersihkanTimer();
  fasePermainan = "selesai";

  const adaLawan = Boolean(koneksiPeer && koneksiPeer.open && skorLawan !== null);
  el.akhirSkorKamu.textContent = String(skorKamu);
  el.hasilDetail.textContent = `${KONFIG_GERAKAN[modeGerakan].nama} dalam ${durasiTerpilih} detik`;

  if (adaLawan) {
    el.akhirVs.classList.remove("hidden");
    el.kolomAkhirLawan.classList.remove("hidden");
    el.akhirNamaLawan.textContent = namaLawan;
    el.akhirSkorLawan.textContent = String(skorLawan);

    if (skorKamu > skorLawan) {
      el.hasilJudul.textContent = "KAMU MENANG!";
    } else if (skorKamu < skorLawan) {
      el.hasilJudul.textContent = "LAWAN MENANG!";
    } else {
      el.hasilJudul.textContent = "SERI!";
    }
  } else {
    el.hasilJudul.textContent = "WAKTU HABIS!";
    el.akhirVs.classList.add("hidden");
    el.kolomAkhirLawan.classList.add("hidden");
  }

  el.overlaySelesai.classList.remove("hidden");
  setStatus(`Selesai! Total repetisi ${getNamaKamu()}: ${skorKamu}.`);
}

function resetPermainan() {
  bersihkanTimer();
  fasePermainan = "idle";
  skorKamu = 0;
  faseRep = "atas";
  sudutHalus = null;
  durasiTerpilih = parseInt(el.selectDurasi.value, 10) || 30;
  waktuSisa = durasiTerpilih;

  el.hudSkorKamu.textContent = "0";
  el.hudWaktu.textContent = String(waktuSisa);
  el.hudSisi.textContent = "Sisi: -";
  el.overlayPersiapan.classList.add("hidden");
  el.overlaySelesai.classList.add("hidden");
  setStatus("Posisi direset. Siap memulai tantangan baru.");
}

function perbaruiSelisihLawan() {
  if (!koneksiPeer || !koneksiPeer.open || skorLawan === null) {
    el.hudSelisih.textContent = kodeRoomAktif ? "Menunggu skor lawan" : "Mode Solo";
    return;
  }

  const selisih = skorKamu - skorLawan;
  if (selisih > 0) {
    el.hudSelisih.textContent = `Unggul +${selisih}`;
  } else if (selisih < 0) {
    el.hudSelisih.textContent = `Tertinggal ${selisih}`;
  } else {
    el.hudSelisih.textContent = "Skor Sama";
  }
}

function kirimDataPeer(payload) {
  if (koneksiPeer && koneksiPeer.open) {
    koneksiPeer.send({
      ...payload,
      nama: getNamaKamu()
    });
  }
}

function ikatEventKoneksi(conn) {
  koneksiPeer = conn;

  conn.on("open", () => {
    el.statusKoneksi.textContent = "Terhubung dengan lawan";
    if (adalahHost) {
      el.btnMulaiDuel.classList.remove("hidden");
    }
    kirimDataPeer({ tipe: "halo", skor: skorKamu });
    perbaruiSelisihLawan();
  });

  conn.on("data", (data) => {
    if (!data || typeof data !== "object") return;
    if (data.nama) {
      namaLawan = data.nama;
      el.labelNamaLawan.textContent = namaLawan;
    }

    if (data.tipe === "halo" || data.tipe === "skor") {
      skorLawan = typeof data.skor === "number" ? data.skor : 0;
      el.hudSkorLawan.textContent = String(skorLawan);
      perbaruiSelisihLawan();
    } else if (data.tipe === "mulai") {
      if (data.gerakan && KONFIG_GERAKAN[data.gerakan]) {
        el.selectGerakan.value = data.gerakan;
      }
      if (data.durasi) {
        el.selectDurasi.value = String(data.durasi);
      }
      mulaiPersiapan(7);
    }
  });

  conn.on("close", () => {
    el.statusKoneksi.textContent = "Lawan terputus";
    el.btnMulaiDuel.classList.add("hidden");
    skorLawan = null;
    el.hudSkorLawan.textContent = "-";
    perbaruiSelisihLawan();
  });
}

function buatKodeAcak(panjang = 5) {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let hasil = "";
  for (let i = 0; i < panjang; i += 1) {
    hasil += huruf[Math.floor(Math.random() * huruf.length)];
  }
  return hasil;
}

function buatRoom() {
  if (typeof Peer === "undefined") {
    setStatus("Library PeerJS belum termuat. Periksa koneksi internet.");
    return;
  }
  if (peer) peer.destroy();

  adalahHost = true;
  kodeRoomAktif = buatKodeAcak(5);
  peer = new Peer(kodeRoomAktif);

  peer.on("open", (id) => {
    kodeRoomAktif = id;
    el.roomSetup.classList.add("hidden");
    el.roomInfo.classList.remove("hidden");
    el.badgeRoom.textContent = `ROOM: ${id}`;
    el.statusKoneksi.textContent = "Menunggu lawan masuk...";
    el.btnMulaiDuel.classList.add("hidden");
    setStatus(`Room ${id} dibuat. Bagikan kode room ke lawan.`);
  });

  peer.on("connection", (conn) => {
    ikatEventKoneksi(conn);
  });

  peer.on("error", (err) => {
    setStatus(`Gagal membuat room: ${err.message || err.type}`);
  });
}

function gabungRoom() {
  const kode = el.inputKodeRoom.value.trim().toUpperCase();
  if (!kode) {
    setStatus("Masukkan kode room terlebih dahulu.");
    return;
  }
  if (typeof Peer === "undefined") {
    setStatus("Library PeerJS belum termuat. Periksa koneksi internet.");
    return;
  }
  if (peer) peer.destroy();

  adalahHost = false;
  kodeRoomAktif = kode;
  peer = new Peer();

  peer.on("open", () => {
    const conn = peer.connect(kode);
    el.roomSetup.classList.add("hidden");
    el.roomInfo.classList.remove("hidden");
    el.badgeRoom.textContent = `ROOM: ${kode}`;
    el.statusKoneksi.textContent = "Menghubungkan ke room...";
    el.btnMulaiDuel.classList.add("hidden");
    ikatEventKoneksi(conn);
  });

  peer.on("error", (err) => {
    setStatus(`Gagal gabung room: ${err.message || err.type}`);
  });
}

function keluarRoom() {
  if (koneksiPeer) {
    koneksiPeer.close();
    koneksiPeer = null;
  }
  if (peer) {
    peer.destroy();
    peer = null;
  }
  adalahHost = false;
  kodeRoomAktif = "";
  skorLawan = null;
  namaLawan = "Lawan";

  el.roomInfo.classList.add("hidden");
  el.roomSetup.classList.remove("hidden");
  el.btnMulaiDuel.classList.add("hidden");
  el.labelNamaLawan.textContent = "Belum Terhubung";
  el.hudSkorLawan.textContent = "-";
  el.hudSelisih.textContent = "Mode Solo";
  setStatus("Keluar dari room. Kembali ke Mode Solo.");
}

function gambarSudut(a, b, c, sudut) {
  ctx.save();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(a.x * el.canvas.width, a.y * el.canvas.height);
  ctx.lineTo(b.x * el.canvas.width, b.y * el.canvas.height);
  ctx.lineTo(c.x * el.canvas.width, c.y * el.canvas.height);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px Arial";
  ctx.fillText(
    `${Math.round(sudut)}°`,
    b.x * el.canvas.width + 10,
    b.y * el.canvas.height - 10
  );
  ctx.restore();
}

function loopUtama(sekarang) {
  jumlahFrameFps += 1;
  if (sekarang - waktuFpsTerakhir >= 1000) {
    el.hudFps.textContent = `${jumlahFrameFps} FPS`;
    jumlahFrameFps = 0;
    waktuFpsTerakhir = sekarang;
  }

  if (el.video.readyState >= 2 && el.video.currentTime !== waktuTerakhirVideo) {
    waktuTerakhirVideo = el.video.currentTime;
    el.canvas.width = el.video.videoWidth;
    el.canvas.height = el.video.videoHeight;

    ctx.clearRect(0, 0, el.canvas.width, el.canvas.height);
    ctx.drawImage(el.video, 0, 0, el.canvas.width, el.canvas.height);

    if (aiSiap && poseLandmarker) {
      const hasil = poseLandmarker.detectForVideo(el.video, sekarang);
      const daftarPose = hasil.landmarks || [];

      if (daftarPose.length > 0) {
        const landmarks = daftarPose[0];
        drawingUtils.drawLandmarks(landmarks, { radius: 3, color: "#38bdf8" });
        drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
          color: "#60a5fa",
          lineWidth: 2
        });

        const sisiTerpilih = pilihSisiTerbaik(landmarks, modeGerakan, el.selectSisi.value);
        el.hudSisi.textContent = `Sisi: ${sisiTerpilih.label}`;

        const [idxA, idxB, idxC] = sisiTerpilih.indeks;
        const ptA = landmarks[idxA];
        const ptB = landmarks[idxB];
        const ptC = landmarks[idxC];

        if (ptA && ptB && ptC) {
          const sudut = hitungSudut(ptA, ptB, ptC);
          gambarSudut(ptA, ptB, ptC, sudut);

          if (fasePermainan === "bermain") {
            prosesGerakan(sudut, KONFIG_GERAKAN[modeGerakan]);
          }
        }
      } else {
        el.hudSisi.textContent = "Sisi: -";
        if (fasePermainan === "bermain") {
          setStatus("Tubuh belum terdeteksi kamera. Pastikan pencahayaan cukup.");
        }
      }
    }
  }

  requestAnimationFrame(loopUtama);
}

async function inisialisasi() {
  perbaruiInfoGerakan();
  perbaruiLabelPemain();
  gambarPanduanAnimasi();

  try {
    setStatus("Meminta akses kamera...");
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
      audio: false
    });
    el.video.srcObject = stream;
    await el.video.play();

    setStatus("Memuat model pose AI...");
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numPoses: 1
    });

    aiSiap = true;
    el.btnSolo.disabled = false;
    el.btnSolo.textContent = "Mulai Solo (7s)";
    el.btnBuatRoom.disabled = false;
    el.btnGabungRoom.disabled = false;
    setStatus("AI siap! Pilih gerakan & sisi pantau lalu klik Mulai Solo (7s) atau Buat Room.");

    requestAnimationFrame(loopUtama);
  } catch (err) {
    setStatus(`Gagal inisialisasi: ${err.message || err}`);
  }
}

function mulaiDuelHost() {
  kirimDataPeer({
    tipe: "mulai",
    gerakan: el.selectGerakan.value,
    durasi: parseInt(el.selectDurasi.value, 10) || 30
  });
  mulaiPersiapan(7);
}

el.inputNama.addEventListener("input", perbaruiLabelPemain);
el.selectGerakan.addEventListener("change", perbaruiInfoGerakan);
el.selectDurasi.addEventListener("change", perbaruiInfoGerakan);
el.selectSisi.addEventListener("change", () => {
  faseRep = "atas";
  sudutHalus = null;
});

el.btnBukaAturan.addEventListener("click", () => bukaModalAturan(null));
el.btnBukaAturanRoom.addEventListener("click", () => bukaModalAturan(null));
el.btnBatalAturan.addEventListener("click", () => tutupModalAturan(true));
el.btnTutupAturan.addEventListener("click", () => tutupModalAturan(true));
el.modalAturan.addEventListener("click", (e) => {
  if (e.target === el.modalAturan) {
    tutupModalAturan(true);
  }
});

el.checkboxSetujuAturan.addEventListener("change", () => {
  el.btnKonfirmasiAturan.disabled = !el.checkboxSetujuAturan.checked;
});

el.btnKonfirmasiAturan.addEventListener("click", () => {
  if (!el.checkboxSetujuAturan.checked) return;
  aturanDisetujui = true;
  const aksi = aksiTertundaSetelahAturan;
  aksiTertundaSetelahAturan = null;
  tutupModalAturan(false);
  if (typeof aksi === "function") {
    aksi();
  } else {
    setStatus("Peraturan sudah disetujui. Siap memulai permainan!");
  }
});

el.btnSolo.addEventListener("click", () => {
  jalankanDenganAturan(() => mulaiPersiapan(7));
});

el.btnMainLagi.addEventListener("click", () => {
  jalankanDenganAturan(() => {
    if (koneksiPeer && koneksiPeer.open && adalahHost) {
      kirimDataPeer({
        tipe: "mulai",
        gerakan: el.selectGerakan.value,
        durasi: parseInt(el.selectDurasi.value, 10) || 30
      });
    }
    mulaiPersiapan(7);
  });
});

el.btnReset.addEventListener("click", resetPermainan);

el.btnBuatRoom.addEventListener("click", buatRoom);
el.btnGabungRoom.addEventListener("click", gabungRoom);
el.btnKeluarRoom.addEventListener("click", keluarRoom);
el.btnMulaiDuel.addEventListener("click", () => {
  jalankanDenganAturan(mulaiDuelHost);
});

inisialisasi();