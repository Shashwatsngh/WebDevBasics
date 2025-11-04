const express = require("express");
const app = express();

const fs = require("fs");

const path = require("path");

app.set("view engine", "ejs");

app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
  fs.readdir("./files", (err, files) => {
    res.render("index", { filesList: files });
  });
});

app.post("/create", (req, res) => {
  fs.writeFile(
    `./files/${req.body.title.split(" ").join("_")}.txt`,
    req.body.details,
    (err) => {
      if (err) {
        return res.status(500).send("Error creating file");
      }
      res.redirect("/");
    }
  );
});

app.get("/file/:filename", (req, res) => {
  const filename = req.params.filename;
  fs.readFile(`./files/${filename}`, "utf8", (err, data) => {
    if (err) {
      return res.status(404).send("File not found");
    }
    res.render("show", { fileName: filename, fileContent: data });
  });
});

app.get("/edit/:filename", (req, res) => {
  const filename = req.params.filename;
  fs.readFile(`./files/${filename}`, "utf8", (err, data) => {
    if (err) {
      return res.status(404).send("File not found");
    }
    res.render("edit", { fileName: filename, fileContent: data });
  });
});

app.post("/edit", (req, res) => {
  const newTitle = req.body.newTitle.split(" ").join("_") + ".txt";
  fs.rename(`./files/${req.body.title}`, `./files/${newTitle}`, (err) => {
    if (err) {
      return res.status(500).send("Error renaming file");
    }
    fs.writeFile(`./files/${newTitle}`, req.body.newDetails, (err) => {
      if (err) {
        return res.status(500).send("Error editing file");
      }
      res.redirect("/");
    });
  });

});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
