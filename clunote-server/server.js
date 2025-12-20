require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes.js");
const cloudRoutes = require("./routes/cloudRoutes");
const app = express();

// CORS Setup
app.use(
  cors({
    origin: "http://localhost:5173",//need to change here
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

// MongoDB
mongoose.set("strictQuery", false);

mongoose
  .connect(process.env.MONGO_URL, { tls:true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

//============Health Check=========
// Add this after session setup, before routes
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Backend is running",
    timestamp: new Date().toISOString()
  });
});

app.get("/test", (req, res) => {
  res.json({ message: "Test endpoint working!" });
});


// ========== ROUTES ==========
app.use("/auth", authRoutes);
app.use("/cloud", cloudRoutes);

app.listen(process.env.PORT, () =>
  console.log(`Server running at http://localhost:${process.env.PORT}`)
);
