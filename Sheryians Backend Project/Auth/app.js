const express = require("express");
const app = express();

const cookieParser = require("cookie-parser");
app.use(cookieParser());

const bcrypt = require("bcrypt");

const mongoose = require("mongoose");
const User = require("./models/user");

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const jwt = require("jsonwebtoken");

app.get("/", (req, res) => {
  res.render("register");
});

app.get("/login", async (req, res) => {
  res.render("login");
});

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 12);
  const user = new User({ email, password: hashedPassword });
  await user.save();
  res.redirect("/login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user) {
    const validPassword = await bcrypt.compare(password, user.password);
    if (validPassword) {
      res.cookie("token", jwt.sign({ email: user.email }, "secret"));
      return res.render("welcome");
    }
    return res.send("Invalid username or password");
  }
  return res.send("Invalid username or password");
});

app.get("/welcome", (req, res) => {
  const token = req.cookies.token;
  if (token) {
    try {
      jwt.verify(token, "secret");
      return res.render("welcome");
    } catch (err) {
      return res.redirect("/login");
    }
  }
  return res.redirect("/login");
});

app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

app.listen(3000);

/*
------------------------------------------------------------
 JWT AUTHENTICATION SUMMARY
------------------------------------------------------------

1. JWT Structure:
   A JWT has three Base64URL-encoded parts:
   header.payload.signature

   Example:
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
   .
   eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MzA1OTY2NjF9
   .
   dGhv6qRrIWhsU7_wmQk9FpOBwlkYPXQAkb8L6x8uRVY

   • Header  → Algorithm & token type (e.g., HS256, JWT)
   • Payload → Data/claims (e.g., { email, iat, exp })
   • Signature → HMACSHA256(header + payload, secret)

2. Signing vs. Encryption:
   • JWTs are SIGNED, not ENCRYPTED.
   • The payload (email, etc.) is Base64URL-encoded — readable but protected
     against tampering using the secret key.
   • Anyone can decode it, but only the server with the secret can verify it.

3. jwt.sign(payload, secret, options):
   • Creates a new token.
   • The signature is generated using the secret.
   • Example:
       jwt.sign({ email }, "secret", { expiresIn: "1h" });

4. jwt.verify(token, secret):
   • Recomputes the signature using the same secret.
   • Ensures the token is genuine and unmodified.
   • Returns the decoded payload if valid, or throws an error if invalid/expired.

5. Common JWT Claims:
   • iat → "Issued At" time (Unix timestamp when token was created)
   • exp → Expiration time (token expiry)
   • nbf → "Not Before" time (token valid after this timestamp)

6. Security Notes:
   • Always use a strong secret (never "secret" in production).
   • Tokens can be read (decoded) but cannot be modified without invalidating the signature.
   • To hide data completely, use encryption (JWE) instead of plain JWT.
   • Use short expiration times (e.g., 15 min) and refresh tokens if needed.

------------------------------------------------------------
*/
