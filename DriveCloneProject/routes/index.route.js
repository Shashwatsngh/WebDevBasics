const express = require("express");
const router = express.Router();
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const cookieParser = require("cookie-parser");
router.use(cookieParser());
const upload = require("../config/multer.config");
const fileModel = require("../models/files.model");
const authMiddleware = require("../middlewares/auth");
const Firebase = require("../config/firebase.config"); // firebase

// we are passing the authMiddleware to this route to protect it
// only authenticated users can access this route
// the authMiddleware will verify the token and add the user to the req object
// we can access the user using req.user in this route
// it also allows us to access the user id using req.user.user._id
router.get("/home", authMiddleware, async (req, res) => {
  try {
    const userFiles = await fileModel.find({
      user:req.user.userId,
    });
    // userId is coming from authMiddleware where we set req.user = decodedToken;
    // ensure we pass an array to the template
    res.render("home", { files: userFiles });
  } catch (err) {
    console.error(err);
    res.render("home", { files: [] });
  }
});

// the file in upload.single("file") should match the name attribute in the input field in the form in home.ejs

// we are passing the authMiddleware to this route to protect it
// only authenticated users can upload files
// the authMiddleware will verify the token and add the user to the req object
// we can access the user using req.user in this route
// it also allows us to access the user id using req.user.user._id
router.post(
  "/upload-file",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    const newFile = await fileModel.create({
      path: req.file.path,
      originalname: req.file.originalname,
      user: req.user.userId,
    });
    res.json(newFile);
  }
);

router.get("/download/:path", authMiddleware, async (req, res) =>
{
  const loggedInUserId = req.user.userId;
  const path = req.params.path;
  const file = await fileModel.findOne({ path, user: loggedInUserId });
  if (!file) {
    return res.status(404).json({ message: "File not found" });
  }

  const signedUrl = await Firebase.storage().bucket().file(path).getSignedUrl({
    action: "read",
    expires: Date.now() + 1000 * 60 * 2, // 2 minutes
  });
  res.redirect(signedUrl[0]);
});

module.exports = router;
