require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");

const connectMongo = require("./database/mongodb");
const { verifyToken } = require("./middleware/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");
const tempRoutes = require("./routes/tempRoutes");
const TempFiles = require("./models/TempFilesService");

const app = express();

const allowedOrigins = [process.env.FRONTEND_URL];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        origin.startsWith("http://172.")
      ) {
        return callback(null, true);
      }

      if (origin === process.env.FRONTEND_URL) {
        return callback(null, true);
      }

      console.error("Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());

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


// Routes
app.use("/auth", authRoutes);

app.use(verifyToken); 

app.use("/files", fileRoutes);
app.use("/temp", tempRoutes);

// Server Start
const startServer = async () => {
  try {
    await connectMongo();
    console.log("MongoDB connected");

    await TempFiles.deleteExpired();
    console.log("Initial temp cleanup done");

    // Temp DB cleanup
    setInterval(() => {
      TempFiles.deleteExpired().catch(console.error);
    }, 10 * 60 * 1000);

    app.listen(process.env.PORT, () =>
      console.log(`Server running at http://localhost:${process.env.PORT}/`)
    );

  } catch (err) {
    console.error("Startup failed:", err);
    process.exit(1);
  }
};

startServer();