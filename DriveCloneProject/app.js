const express = require("express");
const app = express();
const userRouter = require("./routes/user.route");
const indexRouter = require("./routes/index.route");
require("dotenv").config();
const connectDB = require("./config/db");
connectDB(); // connect to the database
const cookieParser = require("cookie-parser");


app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // to parse form data

const { body, validationResult } = require("express-validator");

// setting the view engine to ejs

app.set("view engine", "ejs");

// app.get("/", (req, res) => {
//   res.render("index");
// });


// using the index router for all index related routes
// for accessing the index routes we dont need any prefix
// for example, to access the /home route in index.route.js, we can just use /home
app.use("/", indexRouter);


// using the user router for all user related routes
// for accessing the user routes we need to use the /user prefix
// for example, to access the /test route in user.route.js, we need to use /user/test
app.use("/user", userRouter);




app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

// we added a script in package.json to run this file using nodemon
// "start": "nodemon app.js"
// now we can run the file using the command "npm start" in the terminal
