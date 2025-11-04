const multer = require("multer");
const firebaseStorage = require("multer-firebase-storage");
const firebase = require("./firebase.config");
const serviceAccount = require("../driveclone-52dc1-firebase-adminsdk-fbsvc-201f1004ea.json");

const storage = firebaseStorage({
  credentials: firebase.credential.cert(serviceAccount),
  bucketName: "driveclone-52dc1.firebasestorage.app",
  unique: true,
});
// unique: true will append a unique identifier to the file name to avoid overwriting files with the same name, so if we upload a file named "image.png" multiple times, it will be stored as "image-123456.png", "image-789012.png", etc. instead of overwriting the existing file

const upload = multer({ storage: storage });

module.exports = upload;
