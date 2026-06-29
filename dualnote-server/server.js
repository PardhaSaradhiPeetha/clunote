require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");

const connectMongo = require("./database/mongodb");
const { verifyToken } = require("./middleware/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");
const tempRoutes = require("./routes/tempRoutes");
const { startTempCleanupCron } = require("./cron/tempCleanupCron");
const { setupSockets } = require("./socket");
const { corsOptions } = require("./config/cors");

const app = express();
const server = http.createServer(app);

app.use(cors(corsOptions));
setupSockets(server, corsOptions);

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

    await startTempCleanupCron();

    server.listen(process.env.PORT, () =>
      console.log(`Server running at http://localhost:${process.env.PORT}/`)
    );

  } catch (err) {
    console.error("Startup failed:", err);
    process.exit(1);
  }
};

startServer();
