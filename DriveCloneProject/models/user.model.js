const mongoose = require("mongoose");
require("dotenv").config();

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/mydatabase";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, lowercase: true, unique: true ,minlength: [3, "Username must be at least 3 characters long"]},
  email: { type: String, required: true, trim: true, lowercase: true, unique: true ,minlength: [5, "Email must be at least 5 characters long"]},
  password: { type: String, required: true, minlength: [5, "Password must be at least 6 characters long"] },
});

const User = mongoose.model("User", userSchema);

module.exports = User;