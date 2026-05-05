
let Comment = require("../models/comments.model");
let Post = require("../models/posts.model");
let { getIO } = require("../services/socket.service");

class CommentService {

  static async createComment(postId, userId, text) {

    let post = await Post.findById(postId);

    if (!post) {
      throw new Error(
        "This post is no longer Available"
      );
    }

    let comment = await Comment.create({
      post: postId,
      user: userId,
      text,
      parentComment: null
    });

    // Create notification for post owner if commenter is not the owner
    if (post.user.toString() !== userId.toString()) {
      const NotificationService = require("./notification.service");
      await NotificationService.createCommentNotification(
        post.user,
        userId,
        postId,
        comment._id
      );
    }

    comment = await Comment.findById(comment._id)
      .populate("user", "username profilePic")
      .lean();

    let io = getIO();

    // Emit to post owner (targeted) instead of broadcasting to all
    io.to(post.user.toString()).emit("newComment", {
      postId,
      comment,
    });
    // Also broadcast to all for UI updates
    io.emit("newComment", {
      postId,
      comment,
    });

    return comment;
  }


  static async getPostComments(postId) {

    try {

      let comments = await Comment.find({
        post: postId,
        parentComment: null
      })
        .populate(
          "user",
          "username profilePic"
        )
        .sort({ createdAt: 1 })
        .lean();


      let replies = await Comment.find({
        post: postId,
        parentComment: { $ne: null }
      })
        .populate(
          "user",
          "username profilePic"
        )
        .sort({ createdAt: 1 })
        .lean();


      comments = comments.map(comment => ({
        ...comment,
        replies: replies.filter(
          reply =>
            reply.parentComment?.toString()
            ===
            comment._id.toString()
        )
      }));

      return comments;

    }

    catch (err) {
      console.error(
        "Error in getPostComments:",
        err
      );
      throw err;
    }

  }



  static async updateComment(
    commentId,
    userId,
    txt
  ) {

    let comment =
      await Comment.findById(
        commentId
      );

    if (!comment) {
      throw new Error(
        "Comment not found"
      );
    }

    if (
      !comment.user.equals(
        userId
      )
    ) {
      throw new Error(
        "Unauthorized"
      );
    }

    comment.text = txt;

    await comment.save();

    return comment;

  }



  static async deleteComment(
    commentId,
    userId
  ) {

    let comment =
      await Comment.findById(
        commentId
      );

    if (!comment) {
      throw new Error(
        "Comment not found"
      );
    }

    if (
      !comment.user.equals(
        userId
      )
    ) {
      throw new Error(
        "Unauthorized"
      );
    }

    await Comment.deleteMany({
      parentComment: commentId
    });

    await Comment.findByIdAndDelete(
      commentId
    );

    return {
      message:
        "Comment deleted successfully"
    };

  }



  static async replyToComment(
    userId,
    postId,
    text,
    parentCommentId
  ) {

    let parent =
      await Comment.findById(
        parentCommentId
      );

    if (!parent) {
      throw new Error(
        "Parent comment not found"
      );
    }

    let reply =
      await Comment.create({

        user: userId,
        post: postId,
        text,
        parentComment: parentCommentId

      });

    reply =
      await Comment.findById(
        reply._id
      )
        .populate(
          "user",
          "username profilePic"
        )
        .lean();

    return reply;

  }

}

module.exports = CommentService;