// server.js (important parts)
const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { initDB } = require("./db");
const authRoutesFactory = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 5000;

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "https://your-frontend-url.vercel.app";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "dev_secret_replace_in_prod";
const NODE_ENV = process.env.NODE_ENV || "development";
const isProd = NODE_ENV === "production";

app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    name: "connect.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
    },
  })
);

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);

(async () => {
  const db = await initDB();
  app.use("/auth", authRoutesFactory(db));
  app.get("/", (req, res) => res.send("Auth backend running"));
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})();
