const router = require("express").Router();
const multer = require("multer");

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (_, file, cb) => cb(null, Date.now() + ".mp3")
});

const upload = multer({ storage });

router.post("/", upload.single("file"), (req, res) => {
  res.json({ url: "http://localhost:5000/uploads/" + req.file.filename });
});

module.exports = router;