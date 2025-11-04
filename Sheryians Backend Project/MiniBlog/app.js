const express = require("express");
const app = express();

const cookieParser = require("cookie-parser");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const mongoose = require("mongoose");
const User = require("./models/user");
const Post = require("./models/post");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");

// multer is used for file uploads, crypto for generating random bytes
const multer = require("multer");
const crypto = require("crypto");

// here we have two options for storing uploaded files: disk storage and memory storage
// we will use disk storage for this example
// memory storage stores files in memory as Buffer objects, which is not suitable for large files or production use, basically it means storing files in database
// disk storage stores files directly on the server's filesystem

//   destination: function (req, file, cb) {
// cb(null, "public/images/uploads");
//here we define the destination folder for uploaded files in this case "public/images/uploads"
// crypto.randomBytes(12, function (err, bytes) {
//   const fn = bytes.toString("hex") + path.extname(file.originalname);
//   cb(null, fn);
// here we generate a random filename using 12 random bytes converted to a hex string, and append the original file extension using path.extname
// all of this was for defining storage options for multer


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/images/uploads");
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(12, function (err, bytes) {
      const fn = bytes.toString("hex") + path.extname(file.originalname);
      cb(null, fn);
    });
  },
});

// initialize multer with the defined storage

const upload = multer({ storage: storage });

// file upload route
app.get("/upload", authenticate, async (req, res) => {
  const user = await User.findById(req.userId);
  res.render("profilePic", { user });
});

// file upload form submission
// here upload.single("image") is a multer middleware that handles single file upload with the field name "image" that is coming from the form
// in multer req object will have a file property that contains information about the uploaded file, and another property for body fields


// the proper way of using multer is making a folder config and making multerconfig.js file there but for simplicity we are doing it here
// in that case we will have to export the multer instance and import it here
// and then we will have to change upload.single("image") to multerConfig.upload.single("image") and so on wherever we use multer

app.post("/upload", authenticate, upload.single("image"), async (req, res) => {
  const user = await User.findById(req.userId);
  console.log(req.file);
  // res.send("File uploaded successfully");
  user.image = `/images/uploads/${req.file.filename}`; // store the file path in the user's image field
  await user.save();
  res.redirect("/profile");
});

// home route
app.get("/", (req, res) => {
  res.redirect("/register");
});

// registration and login routes
app.get("/register", (req, res) => {
  const error = req.query.error;
  if (error) {
    return res.render("register", { error });
  }

  res.render("register", { error: null });
});

app.get("/login", (req, res) => {
  res.render("login", { error: req.query.error });
});

// profile route
// profile route
app.get("/profile", authenticate, async (req, res) => {
  try {
    // Get the logged-in user
    const user = await User.findById(req.userId).populate("following", "_id");
    const followingIds = user.following.map((f) => f._id);

    // Get all users that are visible to this user
    const visibleUsers = await User.find({
      $or: [
        { _id: user._id }, // user's own posts
        { visibility: "public" }, // public users' posts
        { _id: { $in: followingIds } }, // followed users' posts
      ],
    }).select("_id");

    const visibleUserIds = visibleUsers.map((u) => u._id);

    // Find only posts from visible users
    const posts = await Post.find({ author: { $in: visibleUserIds } })
      .populate("author", "username image visibility")
      .sort({ createdAt: -1 });

    res.render("profile", { user, posts });
  } catch (err) {
    console.error(err);
    res.redirect("/login");
  }
});

// user registration form submission
app.post("/register", async (req, res) => {
  const { username, email, password, image, visibility } = req.body;
  if (await User.findOne({ email: email })) {
    return res.redirect("/register?error=Email%20already%20in%20use");
  }
  if (await User.findOne({ username: username })) {
    return res.redirect("/register?error=Username%20already%20in%20use");
  }
  if (
    password.length < 6 ||
    password.length > 20 ||
    !password.match(/[0-9]/) ||
    !password.match(/[a-z]/) ||
    !password.match(/[A-Z]/) ||
    !password.match(/[\@\#\$\%\^\&\+\=]/)
  ) {
    return res.redirect(
      "/register?error=Password%20must%20be%20at%20least%206%20characters%20long%2C%20contain%20at%20least%20one%20number%2C%20one%20uppercase%20letter%2C%20one%20lowercase%20letter%2C%20and%20one%20special%20character"
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  let user;
  if (image.trim() === "") {
    user = new User({
      username,
      email,
      password: hashedPassword,
    });
  } else {
    user = new User({ username, email, image, password: hashedPassword });
  }
  user.visibility = visibility;
  await user.save();
  res.redirect("/login");
});

// user login form submission
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    const token = jwt.sign({ userId: user._id }, "secretkey");
    res.cookie("token", token);
    res.redirect("/profile");
  } else {
    res.redirect("/login?error=Invalid%20email%20or%20password");
  }
});

// logout route
app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

// middleware to authenticate user
function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, "secretkey");
      req.userId = decoded.userId;
      next();
    } catch (err) {
      res.clearCookie("token");
      res.redirect("/login");
    }
  } else {
    res.redirect("/login");
  }
}

// create post
app.post("/create", authenticate, async (req, res) => {
  const { title, content } = req.body;
  const post = new Post({ title, content, author: req.userId });
  await post.save();

  let user = await User.findById(req.userId);
  user.posts.push(post._id);
  await user.save();
  res.redirect("/profile");
});

// edit posts
app.get("/edit/:postId", authenticate, async (req, res) => {
  const post = await Post.findById(req.params.postId);
  res.render("edit", { post });
});

app.post("/edit/:postId", authenticate, async (req, res) => {
  const { title, content } = req.body;
  await Post.findByIdAndUpdate(req.params.postId, { title, content });
  res.redirect("/profile");
});

// delete posts
app.get("/delete/:postId", authenticate, async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (post.author.toString() === req.userId) {
    await Post.findByIdAndDelete(req.params.postId);
    let user = await User.findById(req.userId);
    user.posts.pull(req.params.postId);
    await user.save();
  }

  res.redirect(req.get("referer") || "/profile");
});

// like/unlike posts
app.get("/like/:postId", authenticate, async (req, res) => {
  const post = await Post.findById(req.params.postId);

  if (!post) return res.redirect("back"); // safety

  // Toggle like
  if (post.likes.includes(req.userId)) {
    post.likes.pull(req.userId);
  } else {
    post.likes.push(req.userId);
  }
  await post.save();

  // Redirect back to the referring page
  res.redirect(req.get("referer") || "/profile");
});

app.post("/search", authenticate, async (req, res) => {
  try {
    const { query } = req.body;
    const user = await User.findById(req.userId).populate("following", "_id");
    const followingIds = user.following.map((f) => f._id);

    const visibleUsers = await User.find({
      $or: [
        { _id: user._id },
        { visibility: "public" },
        { _id: { $in: followingIds } },
      ],
    }).select("_id");

    const visibleUserIds = visibleUsers.map((u) => u._id);

    const posts = await Post.find({
      title: { $regex: query, $options: "i" },
      author: { $in: visibleUserIds },
    })
      .populate("author", "username image visibility")
      .sort({ createdAt: -1 });

    res.render("profile", { user, posts });
  } catch (err) {
    console.error(err);
    res.redirect("/login");
  }
});

// View posts of a specific user
app.get("/postsOf/:userId", authenticate, async (req, res) => {
  const user = await User.findById(req.params.userId)
    .populate("followers", "username image")
    .populate("following", "username image");

  const posts = await Post.find({ author: req.params.userId })
    .populate("author", "username image")
    .sort({ createdAt: -1 });

  let loggedInUserId = req.userId.toString();
  const following = await User.findById(loggedInUserId).select("following");
  const isFollowing = following.following.includes(user._id);

  res.render("postsOfAUser", {
    user,
    posts,
    loggedInUserId,
    isFollowing,
  });
});

// Follow/Unfollow route
app.get("/follow/:userId", authenticate, async (req, res) => {
  const loggedInUser = await User.findById(req.userId);
  const profileUserId = req.params.userId;

  if (!loggedInUser.following.includes(profileUserId)) {
    loggedInUser.following.push(profileUserId);
    await loggedInUser.save();

    const profileUser = await User.findById(profileUserId);
    profileUser.followers.push(loggedInUser._id);
    await profileUser.save();
  } else {
    loggedInUser.following.pull(profileUserId);
    await loggedInUser.save();

    const profileUser = await User.findById(profileUserId);
    profileUser.followers.pull(loggedInUser._id);
    await profileUser.save();
  }

  res.redirect(req.get("referer") || "/profile");
});

// search posts of a specific user
app.post("/searchPostsOfAUser/:userId", authenticate, async (req, res) => {
  const { query } = req.body;
  const user = await User.findById(req.params.userId);
  const posts = await Post.find({
    title: { $regex: query, $options: "i" },
    author: req.params.userId,
  })
    .populate("author", "username image")
    .sort({ createdAt: -1 });

  let loggedInUserId = req.userId.toString();
  const following = await User.findById(loggedInUserId).select("following");
  const isFollowing = following.following.includes(user._id);

  res.render("postsOfAUser", {
    user: user,
    posts,
    loggedInUserId,
    isFollowing,
  });
});

// settings routes
app.get("/settings/:userId", authenticate, async (req, res) => {
  const user = await User.findById(req.params.userId);
  const error = req.query.error ? req.query.error : null;
  res.render("settings", { user, error });
});

// update settings
app.post("/settings/:userId", authenticate, async (req, res) => {
  const {
    username,
    email,
    image,
    password,
    newPassword,
    confirmPassword,
    visibility,
  } = req.body;

  // Find the user
  const user = await User.findById(req.params.userId);

  if (
    newPassword.trim() !== "" &&
    !(await bcrypt.compare(password, user.password))
  ) {
    return res.redirect(
      `/settings/${req.params.userId}?error=Current%20password%20is%20incorrect`
    );
  }
  // If new passwords match, update the password
  if (newPassword.trim() !== "" && newPassword === confirmPassword) {
    user.password = await bcrypt.hash(newPassword, 10);
  } else if (newPassword.trim() !== "" && newPassword !== confirmPassword) {
    return res.redirect(
      `/settings/${req.params.userId}?error=New%20passwords%20do%20not%20match`
    );
  }

  // Update other fields
  if (username.trim() !== "") {
    user.username = username;
  }
  if (email.trim() !== "") {
    user.email = email;
  }
  if (image.trim() !== "") {
    user.image = image;
  }

  user.visibility = visibility;

  await user.save();
  res.redirect("/profile");
});

app.listen(3000);
