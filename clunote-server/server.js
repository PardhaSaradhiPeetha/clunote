require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { verifyToken } = require("./middleware/authMiddleware");
const session = require("express-session");
const connectMongo = require("./database/mongodb");
const authRoutes = require("./routes/authRoutes.js");
const fileRoutes = require("./routes/fileRoutes");
const tempRoutes = require("./routes/tempRoutes");
const TempFiles = require("./models/TempFiles");
const app = express();

connectMongo();

// CORS Setup
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());
app.use(express.json());

app.use(verifyToken);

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


app.use("/auth", authRoutes);
app.use("/files", fileRoutes);
app.use("/temp", tempRoutes);

app.listen(process.env.PORT, () =>
  console.log(`Server running at http://localhost:${process.env.PORT}/`)
);
