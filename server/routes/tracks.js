const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Track = require("../models/Track");

const router = express.Router();

// =========================
// ПАПКИ
// =========================
const uploadsRoot = path.join(__dirname, "..", "uploads");
const tracksDir = path.join(uploadsRoot, "tracks");
const coversDir = path.join(uploadsRoot, "covers");

if (!fs.existsSync(uploadsRoot)) fs.mkdirSync(uploadsRoot, { recursive: true });
if (!fs.existsSync(tracksDir)) fs.mkdirSync(tracksDir, { recursive: true });
if (!fs.existsSync(coversDir)) fs.mkdirSync(coversDir, { recursive: true });

// =========================
// MULTER STORAGE
// =========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "audio") {
      cb(null, tracksDir);
    } else if (file.fieldname === "cover") {
      cb(null, coversDir);
    } else {
      cb(null, uploadsRoot);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (file.fieldname === "audio") {
    const allowedAudio = [".mp3", ".wav", ".ogg", ".m4a"];
    if (!allowedAudio.includes(ext)) {
      return cb(new Error("Неподдерживаемый аудиоформат"));
    }
  }

  if (file.fieldname === "cover") {
    const allowedImages = [".jpg", ".jpeg", ".png", ".webp"];
    if (!allowedImages.includes(ext)) {
      return cb(new Error("Неподдерживаемый формат обложки"));
    }
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

// =========================
// HELPERS
// =========================
const getBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;

const normalizeUrl = (req, filePath) => {
  if (!filePath) return "";

  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  const clean = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  return `${getBaseUrl(req)}/${clean}`;
};

// =========================
// GET ALL TRACKS
// =========================
router.get("/", async (req, res) => {
  try {
    const tracks = await Track.find().sort({ createdAt: -1 });

    const normalized = tracks.map((track) => ({
      ...track._doc,
      audioUrl: normalizeUrl(req, track.audioUrl),
      cover: normalizeUrl(req, track.cover),
    }));

    res.json({ tracks: normalized });
  } catch (err) {
    console.error("GET /tracks error:", err);
    res.status(500).json({ message: "Ошибка получения треков" });
  }
});

// =========================
// GET TRACK BY ID
// =========================
router.get("/:id", async (req, res) => {
  try {
    const track = await Track.findById(req.params.id);

    if (!track) {
      return res.status(404).json({ message: "Трек не найден" });
    }

    res.json({
      track: {
        ...track._doc,
        audioUrl: normalizeUrl(req, track.audioUrl),
        cover: normalizeUrl(req, track.cover),
      },
    });
  } catch (err) {
    console.error("GET /tracks/:id error:", err);
    res.status(500).json({ message: "Ошибка получения трека" });
  }
});

// =========================
// UPLOAD TRACK
// =========================
router.post(
  "/upload",
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { title, artist, album, year, uploadedBy } = req.body;

      if (!title || !artist) {
        return res.status(400).json({
          message: "Название и исполнитель обязательны",
        });
      }

      const audioFile = req.files?.audio?.[0];
      const coverFile = req.files?.cover?.[0];

      if (!audioFile) {
        return res.status(400).json({
          message: "MP3 файл обязателен",
        });
      }

      const newTrack = new Track({
        title: title.trim(),
        artist: artist.trim(),
        album: album?.trim() || "",
        year: year ? Number(year) : null,
        cover: coverFile ? `uploads/covers/${coverFile.filename}` : "",
        audioUrl: `uploads/tracks/${audioFile.filename}`,
        uploadedBy: uploadedBy || null,
        likesCount: 0,
      });

      await newTrack.save();

      res.status(201).json({
        message: "Трек успешно загружен",
        track: {
          ...newTrack._doc,
          audioUrl: normalizeUrl(req, newTrack.audioUrl),
          cover: normalizeUrl(req, newTrack.cover),
        },
      });
    } catch (err) {
      console.error("POST /tracks/upload error:", err);
      res.status(500).json({
        message: err.message || "Ошибка загрузки трека",
      });
    }
  }
);

// =========================
// DELETE TRACK
// =========================
router.delete("/:id", async (req, res) => {
  try {
    const track = await Track.findById(req.params.id);

    if (!track) {
      return res.status(404).json({ message: "Трек не найден" });
    }

    const deleteLocalFile = (filePath) => {
      if (!filePath) return;
      if (filePath.startsWith("http://") || filePath.startsWith("https://")) return;

      const fullPath = path.join(__dirname, "..", filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    };

    deleteLocalFile(track.audioUrl);
    deleteLocalFile(track.cover);

    await Track.findByIdAndDelete(req.params.id);

    res.json({ message: "Трек удалён" });
  } catch (err) {
    console.error("DELETE /tracks/:id error:", err);
    res.status(500).json({ message: "Ошибка удаления трека" });
  }
});

module.exports = router;