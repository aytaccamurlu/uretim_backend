const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
 const PORT = 3001;

let uretimDetaylari = [];

 const moment = require("moment-timezone")
const nowTR = moment().tz("Europe/Istanbul").format("YYYY-MM-DD HH:mm:ss")

const fs = require("fs");
const DB_PATH = "./db.json";
if (fs.existsSync(DB_PATH)) {
  const data = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  uretimDetaylari = data.uretimDetaylari || [];
}
function saveDB() {
  fs.writeFileSync(DB_PATH, JSON.stringify({ uretimDetaylari }, null, 2));
}
app.use(cors());
app.use(express.json());



// BAŞLAT
app.post("/baslat", (req, res) => {
  const { IsEmriNo,StokKod, Operasyon, Operator, PlanMiktar, GercekUretim, DurusSureleri, FireMiktar } = req.body;

  if (!IsEmriNo || !Operasyon || !Operator) {
    return res.status(400).json({ message: "İş Emri, Operasyon ve Operator gerekli!" });
  }

  const id = uuidv4();

  const yeniKayit = {
    id,
    IsEmriNo,
    StokKod,
    Operasyon,
    Operator,
BaslamaZamani: nowTR,
BitisZamani: nowTR,
    // BaslamaZamani: new Date().toISOString(),
    // BitisZamani: null,
    PlanMiktar: Number(PlanMiktar) || 0,
    GercekUretim: Number(GercekUretim) || 0,
    DurusSureleri: Number(DurusSureleri) || 0,
    FireMiktar: Number(FireMiktar) || 0
  };

  uretimDetaylari.push(yeniKayit);

  // REACT exact expected
  res.json({ message: "İş Emri Başlatıldı", id });
   saveDB();
});

// TÜM DETAY
app.get("/uretimDetaylari", (req, res) => {
  res.json(uretimDetaylari);
});

// BİTİR
app.post("/uretimgiris", (req, res) => {
  const { id } = req.body;
  const item = uretimDetaylari.find(i => i.id === id);

  if (!item) return res.status(400).json({ message: "kayıt yok" });

  item.BitisZamani = new Date().toISOString();
  res.json({ message: "ok" });
 saveDB();
});
// SİL
app.post("/sil", (req, res) => {
  console.log("[/sil] body:", req.body);

  const { id } = req.body;
  if (!id) {
    console.log("[/sil] hata: id yok");
    return res.status(400).json({ message: "id gerekli" });
  }

  const exists = uretimDetaylari.find(i => i.id === id);
  if (!exists) {
    console.log("[/sil] hata: kayıt bulunamadı, id:", id);
    return res.status(404).json({ message: "kayıt bulunamadı" });
  }

  uretimDetaylari = uretimDetaylari.filter(i => i.id !== id);
  console.log("[/sil] silindi:", id, "kalan:", uretimDetaylari.length);

  // opsiyonel: silme sonrası güncel listeyi dön
  res.json({ message: "silindi", id, kalanSayisi: uretimDetaylari.length, uretimDetaylari });
saveDB();
});

// GÜNCELLE
app.post("/guncelle", (req, res) => {
  const { id, PlanMiktar, GercekUretim, DurusSureleri, FireMiktar } = req.body;
  const item = uretimDetaylari.find(i => i.id === id);
  if (!item) return res.status(400).json({ message: "kayıt yok" });

  item.PlanMiktar = Number(PlanMiktar);
  item.GercekUretim = Number(GercekUretim);
  item.DurusSureleri = Number(DurusSureleri);
  item.FireMiktar = Number(FireMiktar);

  res.json({ message: "güncellendi" });
 saveDB();
});
app.listen(PORT, () => console.log(`Backend http://localhost:${PORT} çalışıyor`));
