const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/leemee")
  .then(() => console.log("✅ Mongo connected"))
  .catch(e => console.log(e));

module.exports = mongoose;