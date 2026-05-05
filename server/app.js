const { Server } = require("socket.io");
require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./app/routes/user.routes");
const postRoutes = require("./app/routes/posts.routes");
const commentRoutes = require("./app/routes/comment.routes");
const followRoutes = require("./app/routes/follow.routes");
const chatRoutes = require("./app/routes/chat.route");
const connectDB = require("./config/db");
const { socketSetup } = require("./app/services/socket.service");
const notificationRoutes = require("./app/routes/notification.routes");
const app = express();

// const server = http.createServer(app);
// socketSetup(server);
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
    credentials: true,
  },
});

// ✅ IMPORTANT: req.io inject
app.use((req, res, next) => {
  req.io = io;
  next();
});

socketSetup(io);

connectDB();

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/follow", followRoutes);
app.use("/", userRoutes);
app.use("/", postRoutes);
app.use("/", commentRoutes);
app.use("/", chatRoutes);
app.use("/", notificationRoutes);

app.use((err, req, res, next) => {
  if (err?.name === "MulterError") {
    return res.status(400).json({ error: err.message });
  }

  return next(err);
});

const port = process.env.PORT || 8003;
server.listen(port, () => {
  console.log(`http://localhost:${port}/HTML/login.html`);
});
