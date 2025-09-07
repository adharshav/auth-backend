const express = require("express");
const bcrypt = require("bcrypt");

module.exports = function(db) {
  const router = express.Router();

  // Register
  router.post("/register", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: "Email and password required" });

      const hashed = await bcrypt.hash(password, 10);
      await db.runAsync("INSERT INTO users (email, password) VALUES (?, ?)", [email, hashed]);
      return res.json({ success: true, message: "Registered successfully" });
    } catch (err) {
      if (err && err.message && err.message.includes("UNIQUE")) {
        return res.status(400).json({ success: false, message: "Email already registered" });
      }
      console.error(err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });

  // Login
  router.post("/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: "Email and password required" });

      const user = await db.getAsync("SELECT * FROM users WHERE email = ?", [email]);
      if (!user) return res.status(400).json({ success: false, message: "Invalid credentials" });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ success: false, message: "Invalid credentials" });

      // store minimal user info in session
      req.session.user = { id: user.id, email: user.email };
      return res.json({ success: true, user: req.session.user });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });

  // Check auth / session
  router.get("/check", (req, res) => {
    if (req.session && req.session.user) {
      return res.json({ loggedIn: true, user: req.session.user });
    } else {
      return res.json({ loggedIn: false });
    }
  });

  // Logout
  router.post("/logout", (req, res) => {
    req.session.destroy(err => {
      res.clearCookie("connect.sid", { path: "/" });
      if (err) {
        console.error("Session destroy error:", err);
        return res.status(500).json({ success: false, message: "Could not log out" });
      }
      return res.json({ success: true, message: "Logged out" });
    });
  });

  return router;
};
