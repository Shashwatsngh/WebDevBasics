const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/miniblog");
const Schema = mongoose.Schema;

const postSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
  likes: [{ type: Schema.Types.ObjectId, ref: "User" }]
});

const Post = mongoose.model("Post", postSchema);
module.exports = Post;
