require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const connectMongo = require("./database/mongodb");
const { verifyToken } = require("./middleware/authMiddleware");
const authRoutes = require("./routes/authRoutes.js");
const folderRoutes = require("./routes/folderRoutes");
const fileRoutes = require("./routes/fileRoutes");
const tempRoutes = require("./routes/tempRoutes");
const TempFiles = require("./models/TempFiles");

const app = express();

connectMongo();

// CORS Setup
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());
app.use(express.json());

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "mysecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

//Auto delete temp files on startup and for every 3 hrs of file
(async () => {
  try {
    await TempFiles.deleteExpired();
    console.log("Initial temp cleanup done");
  } catch (e) {
    console.error("Initial temp cleanup failed", e);
  }
})();

setInterval(() => {
  TempFiles.deleteExpired().catch(console.error);
}, 10 * 60 * 1000);


// ========== ROUTES ==========
app.use("/auth", authRoutes);
app.use("/folders", verifyToken, folderRoutes);
app.use("/files", verifyToken, fileRoutes);
app.use("/temp", tempRoutes);

app.listen(process.env.PORT, () =>
  console.log(`Server running at http://localhost:${process.env.PORT}`)
);
