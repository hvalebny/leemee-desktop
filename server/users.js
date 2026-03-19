const router = require("express").Router();
const { User } = require("./models");

router.post("/add-friend", async (req, res) => {
  const { userId, friendName } = req.body;

  const friend = await User.findOne({ username: friendName });
  if (!friend) return res.sendStatus(404);

  await User.findByIdAndUpdate(userId, {
    $push: { friends: friend._id }
  });

  res.sendStatus(200);
});

module.exports = router;