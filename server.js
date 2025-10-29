// ===============================
// IMPORT MODULE
// ===============================
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// ===============================
// INISIALISASI APP
// ===============================
const app = express();
const PORT = process.env.PORT || 5000;

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json());

// ===============================
// KONEKSI DATABASE SQLITE
// ===============================
const dbPath = path.join(__dirname, 'database_baru.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Gagal koneksi ke database:', err.message);
  } else {
    console.log('✅ Terhubung ke database SQLite:', dbPath);
  }
});

// ===============================
// API ROUTES
// ===============================
app.get('/api/sayur', (req, res) => {
  const sql = `
    SELECT 
      id, 
      nama_kelompok_tani AS kelompokTani,
      nama_penanggung_jawab AS penanggungJawab,
      jenis_sayur AS jenis,
      harga,
      kota_kab AS kotaKab,
      kecamatan,
      alamat,
      telepon AS noTelepon
    FROM sayuran
  `;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('❌ Error query:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/sayur', (req, res) => {
  const { 
    nama_kelompok_tani, 
    nama_penanggung_jawab, 
    jenis_sayur, 
    harga, 
    kota_kab, 
    telepon, 
    kecamatan, 
    alamat 
  } = req.body;

  const sql = `
    INSERT INTO sayuran (
      nama_kelompok_tani,
      nama_penanggung_jawab,
      jenis_sayur,
      harga,
      kota_kab,
      telepon,
      kecamatan,
      alamat
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [
    nama_kelompok_tani, 
    nama_penanggung_jawab, 
    jenis_sayur, 
    harga, 
    kota_kab, 
    telepon, 
    kecamatan, 
    alamat
  ], function (err) {
    if (err) {
      console.error('❌ Gagal menambah data:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '✅ Data berhasil ditambahkan', id: this.lastID });
  });
});

app.delete('/api/sayur/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM sayuran WHERE id = ?';
  db.run(sql, [id], function (err) {
    if (err) {
      console.error('❌ Gagal menghapus data:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '✅ Data berhasil dihapus', deleted: this.changes });
  });
});

// ===============================
// SERVE FILE FRONTEND (HTML BIASA)
// ===============================
const frontendPath = path.join(__dirname, '..', 'frontend');

// Pastikan folder frontend ada
if (!fs.existsSync(frontendPath)) {
  console.error('❌ Folder frontend tidak ditemukan:', frontendPath);
} else {
  console.log('✅ Menyajikan file HTML statis dari:', frontendPath);

  app.use(express.static(frontendPath));

  // Route utama → tampilkan tampilan_awal.html
  app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'tampilan_awal.html'));
  });

  // Halaman lain
  const htmlPages = [
    'tampilan_pembeli.html',
    'tentang_kami.html',
    'dokumentasi_kami.html',
    'pusat_bantuan.html'
  ];

  htmlPages.forEach(page => {
    app.get(`/${page}`, (req, res) => {
      res.sendFile(path.join(frontendPath, page));
    });
  });
}

// ===============================
// JALANKAN SERVER
// ===============================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});
