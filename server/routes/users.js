const router = require("express").Router();
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/:username", async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.params.username.toLowerCase(),
    })
      .populate("likedTracks")
      .populate("uploadedTracks");

    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        likedTracks: user.likedTracks,
        uploadedTracks: user.uploadedTracks,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Ошибка получения пользователя", error: error.message });
  }
});

router.put("/me/update", authMiddleware, async (req, res) => {
  try {
    const { name, username, email, avatar } = req.body;

    if (username && username.toLowerCase() !== req.user.username) {
      const usernameTaken = await User.findOne({
        username: username.toLowerCase(),
        _id: { $ne: req.user._id },
      });

      if (usernameTaken) {
        return res.status(400).json({ message: "Username уже занят" });
      }
    }

    if (email && email.toLowerCase() !== req.user.email) {
      const emailTaken = await User.findOne({
        email: email.toLowerCase(),
        _id: { $ne: req.user._id },
      });

      if (emailTaken) {
        return res.status(400).json({ message: "Email уже занят" });
      }
    }

    req.user.name = name ?? req.user.name;
    req.user.username = username ? username.toLowerCase() : req.user.username;
    req.user.email = email ? email.toLowerCase() : req.user.email;
    req.user.avatar = avatar ?? req.user.avatar;

    await req.user.save();

    res.json({
      message: "Профиль обновлён",
      user: {
        id: req.user._id,
        name: req.user.name,
        username: req.user.username,
        email: req.user.email,
        avatar: req.user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Ошибка обновления профиля", error: error.message });
  }
});

module.exports = router;