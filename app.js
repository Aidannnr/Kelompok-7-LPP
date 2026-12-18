const path = require('node:path');

try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* .env opsional */ }

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const { sequelize, Produk, Pemain, Staf, Zona } = require('./models');
const seed = require('./utils/seed');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.locals.fmt = (n, d = 1) => (n === null || n === undefined || Number.isNaN(+n) ? '-' : (+n).toFixed(d));

// Data HUD global untuk layout & topbar ala Tycoon
const Upgrade = require('./classes/Upgrade');
app.locals.Upgrade = Upgrade;
app.use(async (req, res, next) => {
  try {
    const [semuaProduk, semuaPemain, semuaStaf, semuaZona] = await Promise.all([
      Produk.findAll({ attributes: ['koin', 'level'] }),
      Pemain.findAll({ order: [['aktif', 'DESC'], ['koinPribadi', 'DESC'], ['id', 'ASC']] }),
      Staf.findAll({ order: [['id', 'ASC']] }),
      Zona.findAll({ order: [['urutan', 'ASC']] }),
    ]);
    const aktif = semuaPemain.find((u) => u.aktif) || semuaPemain[0] || { id: 0, nama: 'Manager', avatar: '🧑‍💼', warna: '#18A7B5', peran: 'Manager', permata: 20 };
    const koin = semuaProduk.reduce((s, p) => s + p.koin, 0);
    const level = Math.max(1, ...semuaProduk.map((p) => p.level), 1 + Math.floor(koin / 400));
    const zonaTerbuka = semuaZona.filter((z) => z.terbuka).length;
    res.locals.hud = {
      koin,
      level,
      permata: aktif.permata || 20,
      energi: semuaStaf.length ? Math.round(semuaStaf.reduce((s, st) => s + st.energi, 0) / semuaStaf.length) : 100,
      bintang: Math.min(5, Math.max(2, Math.floor(zonaTerbuka * 0.75 + 1))),
      pemainAktif: aktif,
      semuaPemain,
      jumlahStaf: semuaStaf.length,
      zonaTerbuka,
      totalZona: semuaZona.length,
    };
    next();
  } catch (e) { next(e); }
});

app.use('/', require('./routes/index'));
app.use('/produk', require('./routes/produk'));
app.use('/ronde', require('./routes/ronde'));
app.use('/ai', require('./routes/ai'));
app.use('/pemain', require('./routes/pemain'));
app.use('/staf', require('./routes/staf'));
app.use('/zona', require('./routes/zona'));

app.use((req, res) => res.status(404).render('error', { title: '404', pesan: 'Halaman tidak ditemukan' }));
app.use((err, req, res, _next) => {
  console.error(err);
  if (req.headers.accept?.includes('application/json')) return res.status(400).json({ error: err.message });
  res.status(400).render('error', { title: 'Terjadi kesalahan', pesan: err.message });
});

const PORT = process.env.PORT || 3000;
(async () => {
  await sequelize.sync({ alter: true });
  if ((await Produk.count()) === 0) await seed();
  else await seed.ensureExtraSeed();
  app.listen(PORT, () => console.log(`Gudang Quest v3 jalan di http://localhost:${PORT}`));
})();

module.exports = app;
