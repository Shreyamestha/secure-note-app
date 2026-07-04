const express = require("express");
const mysql = require("mysql2");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

/* 🔴 CHANGE THIS */
const SECRET_KEY = "Shreya_mestha";

/* 🔴 CHANGE THIS */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Shreya@s7438",
  database: "secure_notes"
});

// ✅ DB Connection Check
db.connect((err) => {
  if (err) {
    console.log("❌ MySQL connection failed:", err);
  } else {
    console.log("✅ Connected to MySQL");
  }
});


// ================== 🔐 NEW ENCRYPTION ==================
const algorithm = "aes-256-cbc";
const key = crypto.createHash("sha256").update(SECRET_KEY).digest();
const iv = Buffer.alloc(16, 0); // fixed IV (simple for project)

// Encrypt
function encrypt(text) {
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

// Decrypt
function decrypt(text) {
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(text, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
// ======================================================


// 📝 Register
app.post("/register", (req, res) => {
  const { username, password, lock_pin } = req.body;

  db.query(
    "INSERT INTO users (username, password, lock_pin) VALUES (?,?,?)",
    [username, password, lock_pin],
    (err) => {
      if (err) {
        console.log(err);
        return res.send("Error in registration");
      }
      res.send("Registered");
    }
  );
});

// 🔑 Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.send("Error");
      }

      if (result.length > 0) {
        res.json(result[0]);
      } else {
        res.send("Invalid");
      }
    }
  );
});

// ➕ Add Note
app.post("/add-note", (req, res) => {
  const { user_id, note } = req.body;

  const enc = encrypt(note); // 🔐 encryption happens here

  db.query(
    "INSERT INTO notes (user_id, content) VALUES (?,?)",
    [user_id, enc],
    (err) => {
      if (err) {
        console.log(err);
        return res.send("Error saving note");
      }
      res.send("Saved");
    }
  );
});

// 📄 Get Notes
app.get("/notes/:id", (req, res) => {
  db.query(
    "SELECT * FROM notes WHERE user_id=?",
    [req.params.id],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.send("Error fetching notes");
      }

      const data = results.map((n) => ({
        id: n.id,
        content: decrypt(n.content) // 🔓 decryption here
      }));

      res.json(data);
    }
  );
});

// 🚀 Start Server
app.listen(5000, () => console.log("Server running on port 5000"));