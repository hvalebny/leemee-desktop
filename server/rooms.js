const router = require("express").Router();
const { Room } = require("./models");

router.post("/", async (req, res) => {
  const room = await Room.create({
    ...req.body,
    users: [req.body.owner]
  });

  res.json(room);
});

router.get("/", async (req, res) => {
  res.json(await Room.find({ isPrivate: false }));
});

module.exports = router;