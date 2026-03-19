const router = require("express").Router();
const { User } = require("./models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
  const hash = await bcrypt.hash(req.body.password, 5);

  const user = await User.create({
    name: req.body.name,
    username: req.body.username,
    email: req.body.email,
    password: hash,
    avatar: req.body.avatar
  });

  res.json(user);
});

router.post("/login", async (req, res) => {
  const user = await User.findOne({ username: req.body.username });
  if (!user) return res.sendStatus(404);

  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) return res.sendStatus(401);

  const token = jwt.sign({ id: user._id }, "secret");

  res.json({
    token,
    username: user.username,
    avatar: user.avatar
  });
});

module.exports = router;