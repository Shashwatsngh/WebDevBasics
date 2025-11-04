const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const userModel = require("./model/user");

// Middleware to serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/read", async (req, res) => {
  const users = await userModel.find();
  res.render("read", { users });
});

app.post("/submit", async (req, res) => {
  let { name, email, image } = req.body;
  console.log("Form Data Received:", { name, email, image });
    await userModel.create({ name, email, image });
    res.redirect("/read");
});

app.get("/delete/:id", async (req, res) => {
  const userId = req.params.id;
  await userModel.findByIdAndDelete(userId);
  res.redirect("/read");
});

app.get("/edit/:id", async (req, res) => {
  const userId = req.params.id;
  const user = await userModel.findById(userId);
  res.render("edit", { user });
});

app.post("/edit/:id", async (req, res) => {
  const userId = req.params.id;
  let { name, email, image } = req.body;
  await userModel.findByIdAndUpdate(userId, { name, email, image });
  res.redirect("/read");
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
