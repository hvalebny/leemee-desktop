const mongoose = require("./db");

const User = mongoose.model("User", {
  name: String,
  username: String,
  email: String,
  password: String,
  avatar: String,
  liked: [String]
});

const Room = mongoose.model("Room", {
  name: String,
  owner: String,
  users: [String],
  isPrivate: Boolean,
  mode: String
});

module.exports = { User, Room };