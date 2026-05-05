let express = require("express");
let routes = express.Router();

let NotificationController = require("../controllers/notification.controller");
let auth = require("../middleware/verifyToken.middleware");

routes.get("/notify", auth, NotificationController.getUserNotifications);

routes.post("/follow", auth, NotificationController.createFollowNotification);

routes.post("/like", auth, NotificationController.createLikeNotification);

routes.put("/read/:notificationId", auth, NotificationController.markAsRead);

module.exports = routes;