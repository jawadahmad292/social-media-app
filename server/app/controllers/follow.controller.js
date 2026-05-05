const followService = require("../services/follow.service");
const NotificationService = require("../services/notification.service");
const { getIO } = require("../services/socket.service");


let toggleFollow = async (req, res) => {
  try {
    const followerId = req.user.id;
    const followedId = req.body.followedId; // Read from request body

    const result = await followService.toggleFollow(
      followerId,
      followedId
    );

    // Send follow notification when user follows (not when unfollows)
    if (result.action === "followed") {
      await NotificationService.createFollowNotification(followedId, followerId);
    }

    // Emit to followed user that they have a new follower
    const io = getIO();
    io.to(followedId.toString()).emit("followChanged", {
      followerId,
      followedId,
      action: result.action,
    });

    res.status(200).json({ action: result.action });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


let getFollowers = async (req, res) => {
  try {
    let result = await followService.getFollowers(
      req.params.userId,
      req.user.id,
    );
    res.status(200).json({
      totalFollowers: result.totalFollowers,
      followers: result.followers,
    });
  } catch (err) {
    res.status(err.status || 400).json({ err: err.message });
  }
};

let getFollowing = async (req, res) => {
  try {
    let result = await followService.getFollowing(
      req.params.userId,
      req.user.id,
    );
    console.log(result);
    res.status(200).json({
      totalFollowing: result.totalFollowing,
      following: result.following,
    });

  } catch (err) {
    res.status(err.status || 400).json({ err: err.message });
  }
};

module.exports = { toggleFollow, getFollowers, getFollowing };
