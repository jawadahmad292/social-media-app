import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./PostCard.module.css";
import API from "../../api/axios";
import { FaHeart, FaComment, FaEllipsisH, FaReply } from "react-icons/fa";
import Avatar from "../Avatar/Avatar";

export default function PostCard({ post, user, loadFeed }) {
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);

  const [replyText, setReplyText] = useState({});
  const [showReply, setShowReply] = useState({});

  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editCaption, setEditCaption] = useState(post.caption);

  const [showDropdown, setShowDropdown] = useState(false);

  const currentUserId = (user?.id || user?._id)?.toString();

  const isFollowingInitial =
    post.isFollowing ??
    post.user?.followers?.some((id) => id.toString() === currentUserId);

  const [following, setFollowing] = useState(isFollowingInitial);

  useEffect(() => {
    if (showComments) fetchComments();
  }, [showComments]);

  const fetchComments = async () => {
    try {
      const res = await API.get(`/posts/${post._id}/comments`);
      setComments(Array.isArray(res.data) ? res.data : res.data.comments || []);
    } catch (err) {
      console.error(err);
    }
  };

  const likePost = async () => {
    try {
      await API.put(`/posts/${post._id}/like`);
      loadFeed();
    } catch (err) {
      console.log(err);
    }
  };

  const deletePost = async () => {
    await API.delete(`/posts/${post._id}`);
    loadFeed();
  };

  const updatePost = async () => {
    await API.put(`/posts/${post._id}`, {
      title: editTitle,
      caption: editCaption,
    });

    setEditMode(false);
    loadFeed();
  };

  const addComment = async () => {
    if (!commentText.trim()) return;

    await API.post(`/posts/${post._id}/comments`, { text: commentText });

    setCommentText("");
    fetchComments();
  };

  const addReply = async (commentId) => {
    if (!replyText[commentId]?.trim()) return;

    await API.post(`/comments/${commentId}/reply`, {
      text: replyText[commentId],
      postId: post._id,
    });

    setReplyText({ ...replyText, [commentId]: "" });
    setShowReply({ ...showReply, [commentId]: false });

    fetchComments();
  };

  const isOwner = post.user?._id?.toString() === currentUserId;

  const handleFollow = async () => {
    const targetUserId =
      post.user?._id?.toString() || post.user?.id?.toString();

    if (!targetUserId) return;

    try {
      const res = await API.post("/follow/toggle", {
        followedId: targetUserId,
      });

      if (res.data.action === "followed") {
        setFollowing(true);
      } else {
        setFollowing(false);
      }

      loadFeed(); // refresh feed
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div
          className={styles.user}
          onClick={() =>
            post.user?._id && navigate(`/profile/${post.user._id}`)
          }
          style={{ cursor: "pointer" }}
        >
          <Avatar src={post.user?.profilePic} username={post.user?.username} />
          <h4>{post.user?.username || "User"}</h4>
        </div>

        {isOwner ? (
          <div className={styles.dropdown}>
            <FaEllipsisH onClick={() => setShowDropdown(!showDropdown)} />

            {showDropdown && (
              <div className={styles.menu}>
                <button onClick={() => setEditMode(true)}>Edit</button>
                <button onClick={deletePost}>Delete</button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={handleFollow} className={styles.followBtn}>
            {following ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>

      {editMode ? (
        <div className={styles.editInputs}>
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />

          <textarea
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
          />

          <button onClick={updatePost}>Save</button>
          <button onClick={() => setEditMode(false)}>Cancel</button>
        </div>
      ) : (
        <>
          <h3>{post.title}</h3>
          <p>{post.caption}</p>
        </>
      )}

      {post.img && <img src={post.img} className={styles.postImg} />}

      <div className={styles.actions}>
        <button onClick={likePost}>
          <FaHeart /> {post.likesCount || 0}
        </button>

        <button onClick={() => setShowComments(!showComments)}>
          <FaComment /> {post.commentsCount || 0}
        </button>
      </div>

      {showComments && (
        <div className={styles.comments}>
          <div className={styles.addComment}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add comment..."
            />
            <button onClick={addComment}>Post</button>
          </div>

          {comments.map((comment) => (
            <div key={comment._id} className={styles.comment}>
              <p>
                <strong>{comment.user?.username}</strong>: {comment.text}
              </p>

              <button
                onClick={() =>
                  setShowReply({
                    ...showReply,
                    [comment._id]: !showReply[comment._id],
                  })
                }
              >
                <FaReply /> Reply
              </button>

              {showReply[comment._id] && (
                <div className={styles.reply}>
                  <input
                    value={replyText[comment._id] || ""}
                    onChange={(e) =>
                      setReplyText({
                        ...replyText,
                        [comment._id]: e.target.value,
                      })
                    }
                  />

                  <button onClick={() => addReply(comment._id)}>Reply</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
