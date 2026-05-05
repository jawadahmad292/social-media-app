// let bcrypt = require("bcrypt");
// let jwt = require("jsonwebtoken");
// const { uploadImageBuffer } = require("../services/cloudinary.service");

// let User = require("../models/users.model");

// let login = async (req, res) => {
//   try {
//     let { email, password } = req.body;
//     let foundUser = await User.findOne({ email: email });
//     if (!foundUser) {
//       return res.status(401).json({ message: "User not found" });
//     }
//     let validatePass = await bcrypt.compare(password, foundUser.password);
//     if (!validatePass) {
//       return res.status(401).json({ message: "Invalid password" });
//     }
//     let token = jwt.sign({ id: foundUser._id }, process.env.JWT_SECRET, {
//       expiresIn: "1h",
//     });
//     res.cookie("accessToken", token, {
//       httpOnly: true,
//       secure: false,
//       sameSite: "lax",
//     });
//     return res.json({
//       id: foundUser._id,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Error", error: err });
//   }
// };
// let signup = async (req, res) => {
//   try {
//     let { name, email, password } = req.body;
//     let existingUser = await User.findOne({ email: email });
//     if (existingUser) {
//       return res.status(400).json({ message: "User already exists" });
//     }
//     let hashedPassword = await bcrypt.hash(password, 10);
//     let newUser = new User({
//       username: name,
//       email,
//       password: hashedPassword,
//     });
//     await newUser.save();
//     return res.status(201).json({ message: "User created successfully" });
//   } catch (error) {
//     return res
//       .status(500)
//       .json({ message: "Error creating user", error: error.message });
//   }
// };

// let logout = async (req, res) => {
//   res.clearCookie("accessToken");
//   res.status(200).json({ message: "Logout Successful" });
// };
// let verify = async (req, res) => {
//   res.status(200).json({
//     authenticated: true,
//     user: {
//       id: req.user._id,
//       username: req.user.username,
//       email: req.user.email,
//       profilePic: req.user.profilePic,
//       visibility: req.user.visibility,
//     },
//   });
// };

// let updateUser = async (req, res) => {
//   try {
//     const userId = req.params.id;
//     const { username, password, visibility } = req.body;
//     let updateFields = {};
//     if (username) updateFields.username = username;
//     if (password) {
//       const bcrypt = require("bcrypt");
//       updateFields.password = await bcrypt.hash(password, 10);
//     }
//     if (visibility) updateFields.visibility = visibility;
//     if (req.file?.buffer) {
//       const uploadResult = await uploadImageBuffer(
//         req.file.buffer,
//         "social_media_app/profile_pics",
//       );
//       updateFields.profilePic = uploadResult.secure_url;
//     }
//     const updatedUser = await User.findByIdAndUpdate(
//       userId,
//       { $set: updateFields },
//       { new: true },
//     );
//     if (!updatedUser) {
//       return res.status(404).json({ message: "User not found" });
//     }
//     res.json({
//       user: {
//         id: updatedUser._id,
//         username: updatedUser.username,
//         email: updatedUser.email,
//         profilePic: updatedUser.profilePic,
//         visibility: updatedUser.visibility,
//       },
//     });
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Error updating user", error: err.message });
//   }
// };

// module.exports = { login, logout, signup, verify, updateUser };
// -------------------------------------------------------------------------------------------->>
let bcrypt = require("bcrypt");
let jwt = require("jsonwebtoken");
const { uploadImageBuffer } = require("../services/cloudinary.service");
const NotificationService = require("../services/notification.service");

let User = require("../models/users.model");

let login = async (req, res) => {
  try {
    let { email, password } = req.body;

    let foundUser = await User.findOne({ email });

    if (!foundUser) {
      return res.status(401).json({ message: "User not found" });
    }

    let validatePass = await bcrypt.compare(password, foundUser.password);

    if (!validatePass) {
      return res.status(401).json({ message: "Invalid password" });
    }

    let token = jwt.sign({ id: foundUser._id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.json({
      id: foundUser._id,
    });
  } catch (err) {
    res.status(500).json({ message: "Error", error: err.message });
  }
};

let signup = async (req, res) => {
  try {
    let { name, email, password } = req.body;

    let existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    let hashedPassword = await bcrypt.hash(password, 10);

    let newUser = new User({
      username: name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating user",
      error: error.message,
    });
  }
};

let logout = async (req, res) => {
  res.clearCookie("accessToken");
  res.status(200).json({ message: "Logout Successful" });
};

let verify = async (req, res) => {
  res.status(200).json({
    authenticated: true,
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      profilePic: req.user.profilePic,
      visibility: req.user.visibility,
      followers: req.user.followers,
      following: req.user.following,
    },
  });
};

let getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const Post = require("../models/posts.model");
    const Likes = require("../models/likes.model");
    const Comment = require("../models/comments.model");
    const Follow = require("../models/follow.model");

    const profileUser = await User.findById(id)
      .select("username profilePic visibility")
      .lean();

    if (!profileUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const posts = await Post.find({ user: id })
      .populate("user", "username profilePic")
      .sort({ createdAt: -1 })
      .lean();

    const postsWithCounts = await Promise.all(
      posts.map(async (post) => {
        const likesCount = await Likes.countDocuments({ post: post._id });
        const commentsCount = await Comment.countDocuments({
          post: post._id,
          parentComment: null,
        });
        return {
          ...post,
          likesCount,
          commentsCount,
        };
      }),
    );

    // Count followers, following, and posts from proper collections
    const followersCount = await Follow.countDocuments({ followedId: id });
    const followingCount = await Follow.countDocuments({ followerId: id });
    const postsCount = posts.length;

    res.status(200).json({
      user: {
        ...profileUser,
        followersCount,
        followingCount,
        postsCount,
      },
      posts: postsWithCounts,
    });
  } catch (err) {
    console.error("getUserProfile error:", err);
    res.status(500).json({ error: err.message });
  }
};

let updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const { username, password, visibility } = req.body;

    let updateFields = {};

    if (username) updateFields.username = username;

    if (password) {
      updateFields.password = await bcrypt.hash(password, 10);
    }

    if (visibility) updateFields.visibility = visibility;

    if (req.file?.buffer) {
      const uploadResult = await uploadImageBuffer(
        req.file.buffer,
        "social_media_app/profile_pics"
      );

      updateFields.profilePic = uploadResult.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profilePic: updatedUser.profilePic,
        visibility: updatedUser.visibility,
        followers: updatedUser.followers,
        following: updatedUser.following,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: "Error updating user",
      error: err.message,
    });
  }
};

// let followUser = async (req, res) => {
//   try {
//     const targetUserId = req.params.id;
//     const currentUserId = req.user._id;

//     if (targetUserId == currentUserId) {
//       return res.status(400).json({
//         message: "You cannot follow yourself",
//       });
//     }

//     const targetUser = await User.findById(targetUserId);
//     const currentUser = await User.findById(currentUserId);

//     if (!targetUser || !currentUser) {
//       return res.status(404).json({
//         message: "User not found",
//       });
//     }

//     if (targetUser.followers.includes(currentUserId)) {
//       return res.status(400).json({
//         message: "Already following",
//       });
//     }

//     targetUser.followers.push(currentUserId);
//     currentUser.following.push(targetUserId);

//     await targetUser.save();
//     await currentUser.save();

//     res.status(200).json({
//       message: "User followed successfully",
//     });

//     // 🔥 SOCKET EMIT YAHAN KARO
//     req.io.emit("follow-updated", {
//       userId: user._id,
//       updatedUser: user,
//     });



//   } catch (error) {
//     res.status(500).json({
//       message: "Follow failed",
//       error: error.message,
//     });
//   }
// };
// =============================================================================>>>
let followUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId == currentUserId) {
      return res.status(400).json({
        message: "You cannot follow yourself",
      });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const alreadyFollowing = targetUser.followers.some(
      (id) => id.toString() === currentUserId.toString(),
    );

    if (alreadyFollowing) {
      return res.status(400).json({
        message: "Already following",
      });
    }

    targetUser.followers.push(currentUserId);
    currentUser.following.push(targetUserId);

    await targetUser.save();
    await currentUser.save();

    // Create notification for the followed user
    await NotificationService.createFollowNotification(targetUserId, currentUserId);

    // ✅ SOCKET EMIT (FIXED)
    req.io.emit("follow-updated", {
      userId: targetUser._id,
      updatedUser: targetUser,
    });

    res.status(200).json({
      message: "User followed successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: "Follow failed",
      error: error.message,
    });
  }
};


// let unfollowUser = async (req, res) => {
//   try {
//     const targetUserId = req.params.id;
//     const currentUserId = req.user._id;

//     const targetUser = await User.findById(targetUserId);
//     const currentUser = await User.findById(currentUserId);

//     if (!targetUser || !currentUser) {
//       return res.status(404).json({
//         message: "User not found",
//       });
//     }

//     targetUser.followers = targetUser.followers.filter(
//       (id) => id.toString() !== currentUserId.toString()
//     );

//     currentUser.following = currentUser.following.filter(
//       (id) => id.toString() !== targetUserId.toString()
//     );

//     await targetUser.save();
//     await currentUser.save();

//     res.status(200).json({
//       message: "User unfollowed successfully",
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Unfollow failed",
//       error: error.message,
//     });
//   }
// };
// ==================================================================>
let unfollowUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    targetUser.followers = targetUser.followers.filter(
      (id) => id.toString() !== currentUserId.toString(),
    );

    currentUser.following = currentUser.following.filter(
      (id) => id.toString() !== targetUserId.toString(),
    );

    await targetUser.save();
    await currentUser.save();

    // ✅ SOCKET EMIT ADD KARO
    req.io.emit("follow-updated", {
      userId: targetUser._id,
      updatedUser: targetUser,
    });

    res.status(200).json({
      message: "User unfollowed successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: "Unfollow failed",
      error: error.message,
    });
  }
};

module.exports = {
  login,
  signup,
  logout,
  verify,
  getUserProfile,
  updateUser,
  followUser,
  unfollowUser,
};