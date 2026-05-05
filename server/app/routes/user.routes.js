const express = require("express");
const routes = express.Router();
const upload = require("../middleware/upload.middleware");

const authController = require("../controllers/auth.controller");
const authentication = require("../middleware/verifyToken.middleware");

routes.post("/signup", authController.signup);
routes.post("/login", authController.login);
routes.post("/logout", authController.logout);
routes.get("/verify-auth", authentication, authController.verify);
routes.get("/auth/me", authentication, authController.verify);
routes.get("/users/:id", authController.getUserProfile);

routes.put(
  "/users/:id",
  authentication,
  upload.single("profilePic"),
  authController.updateUser,
);


routes.post("/follow/:id", authentication, authController.followUser);
routes.post("/unfollow/:id", authentication, authController.unfollowUser);

module.exports = routes;
