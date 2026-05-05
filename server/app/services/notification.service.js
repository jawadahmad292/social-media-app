const Notification = require("../models/notification.model");
const { getIO } = require("./socket.service");

class NotificationService {
  static async createFollowNotification(toUserId, fromUserId) {
    const notification = await Notification.create({
      user: toUserId,
      fromUser: fromUserId,
      type: "follow_request",
    });

    // Emit socket event for real-time notification
    const io = getIO();
    io.to(toUserId.toString()).emit("new-notification", { notification });

    return notification;
  }

  static async createLikeNotification(toUserId, fromUserId, postId) {
    const notification = await Notification.create({
      user: toUserId,
      fromUser: fromUserId,
      type: "like",
      post: postId,
    });

    // Emit socket event for real-time notification
    const io = getIO();
    io.to(toUserId.toString()).emit("new-notification", { notification });

    return notification;
  }

  static async createCommentNotification(toUserId, fromUserId, postId, commentId) {
    const notification = await Notification.create({
      user: toUserId,
      fromUser: fromUserId,
      type: "comment",
      post: postId,
      comment: commentId,
    });

    // Emit socket event for real-time notification
    const io = getIO();
    io.to(toUserId.toString()).emit("new-notification", { notification });

    return notification;
  }

  static async getUserNotifications(userId) {
    return Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate({ path: "fromUser", select: "username" });
  }
}

module.exports = NotificationService;
