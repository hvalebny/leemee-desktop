const router = require("express").Router();
const Room = require("../models/Room");
const authMiddleware = require("../middleware/authMiddleware");

const generateCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate("host", "username name avatar")
      .populate("currentTrack")
      .sort({ createdAt: -1 });

    res.json({ rooms });
  } catch (error) {
    res.status(500).json({ message: "Ошибка получения комнат", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate("host", "username name avatar")
      .populate("participants.user", "username name avatar")
      .populate("currentTrack")
      .populate("queue");

    if (!room) {
      return res.status(404).json({ message: "Комната не найдена" });
    }

    res.json({ room });
  } catch (error) {
    res.status(500).json({ message: "Ошибка получения комнаты", error: error.message });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Название комнаты обязательно" });
    }

    let code = generateCode();
    let exists = await Room.findOne({ code });

    while (exists) {
      code = generateCode();
      exists = await Room.findOne({ code });
    }

    const room = await Room.create({
      name,
      code,
      host: req.user._id,
      participants: [
        {
          user: req.user._id,
          username: req.user.username,
        },
      ],
    });

    const populatedRoom = await Room.findById(room._id)
      .populate("host", "username name avatar")
      .populate("participants.user", "username name avatar")
      .populate("currentTrack")
      .populate("queue");

    res.status(201).json({
      message: "Комната создана",
      room: populatedRoom,
    });
  } catch (error) {
    res.status(500).json({ message: "Ошибка создания комнаты", error: error.message });
  }
});

router.post("/join/by-code", authMiddleware, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: "Код комнаты обязателен" });
    }

    const room = await Room.findOne({ code: code.toUpperCase() });

    if (!room) {
      return res.status(404).json({ message: "Комната не найдена" });
    }

    const alreadyJoined = room.participants.some(
      (p) => p.user?.toString() === req.user._id.toString()
    );

    if (!alreadyJoined) {
      room.participants.push({
        user: req.user._id,
        username: req.user.username,
      });

      await room.save();
    }

    const populatedRoom = await Room.findById(room._id)
      .populate("host", "username name avatar")
      .populate("participants.user", "username name avatar")
      .populate("currentTrack")
      .populate("queue");

    res.json({
      message: "Успешный вход в комнату",
      room: populatedRoom,
    });
  } catch (error) {
    res.status(500).json({ message: "Ошибка входа в комнату", error: error.message });
  }
});

module.exports = router;