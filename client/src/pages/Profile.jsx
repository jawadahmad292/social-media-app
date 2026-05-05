import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api/axios";
import { socket } from "../socket";
import { useAuthContext } from "../context/AuthContext";
import MessageModal from "../components/MessageModal/MessageModal";
import styles from "./Profile.module.css";

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser } = useAuthContext();

  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [showMessageModal, setShowMessageModal] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const handleFollowChanged = ({ followerId, followedId, action }) => {
      if (id === followedId) {
        setUserData((prev) =>
          prev
            ? {
                ...prev,
                followersCount:
                  (prev.followersCount || 0) + (action === "followed" ? 1 : -1),
              }
            : prev,
        );
      }

      if (id === followerId) {
        setUserData((prev) =>
          prev
            ? {
                ...prev,
                followingCount:
                  (prev.followingCount || 0) + (action === "followed" ? 1 : -1),
              }
            : prev,
        );
      }
    };

    const handlePostLiked = ({ postId, totalLikes }) => {
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId ? { ...post, likesCount: totalLikes } : post,
        ),
      );
    };

    const handleNewComment = (data) => {
      const postId =
        data.postId || data.comment?.post || data.comment?.post?._id;
      if (!postId) return;
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, commentsCount: (post.commentsCount || 0) + 1 }
            : post,
        ),
      );
    };

    socket.on("followChanged", handleFollowChanged);
    socket.on("postLiked", handlePostLiked);
    socket.on("newComment", handleNewComment);

    return () => {
      socket.off("followChanged", handleFollowChanged);
      socket.off("postLiked", handlePostLiked);
      socket.off("newComment", handleNewComment);
    };
  }, [id]);

  const fetchProfile = async () => {
    const res = await API.get(`/users/${id}`);
    setUserData(res.data.user);
    setPosts(res.data.posts || []);
  };

  const handleOpenMessage = () => {
    if (currentUser?.id === id) {
      alert("You cannot message yourself.");
      return;
    }
    setShowMessageModal(true);
  };

  return (
    <div className={styles.profilePage}>
      <div className={styles.profileHeader}>
        <div className={styles.profileInfo}>
          <img
            className={styles.profileAvatar}
            src={userData?.profilePic || "https://i.imgur.com/HeIi0wU.png"}
            alt={userData?.username || "Profile"}
          />
          <div className={styles.profileText}>
            <h1 className={styles.profileTitle}>
              {userData?.username || "User"}
            </h1>
            <p className={styles.profileSubtitle}>
              {userData?.bio || "No bio available."}
            </p>
          </div>
        </div>

        <div className={styles.profileRightSection}>
          <div className={styles.profileStats}>
            <div className={styles.statCard}>
              <p className={styles.statValue}>
                {userData?.followersCount || 0}
              </p>
              <p className={styles.statLabel}>Followers</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statValue}>
                {userData?.followingCount || 0}
              </p>
              <p className={styles.statLabel}>Following</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statValue}>
                {userData?.postsCount || posts.length}
              </p>
              <p className={styles.statLabel}>Posts</p>
            </div>
          </div>

          <div className={styles.profileActions}>
            <button
              className={styles.messageBtn}
              type="button"
              onClick={handleOpenMessage}
              disabled={currentUser?.id === id}
              title={
                currentUser?.id === id
                  ? "Cannot message yourself"
                  : "Send message"
              }
            >
              {currentUser?.id === id ? "Cannot Message" : "💬 Message"}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.postsSection}>
        <h2 className={styles.postsTitle}>Posts</h2>
        <div className={styles.postsGrid}>
          {posts.length === 0 ? (
            <div className={styles.noPosts}>No posts yet.</div>
          ) : (
            posts.map((post) => (
              <div className={styles.postCard} key={post._id}>
                {post.img ? (
                  <img
                    className={styles.postImage}
                    src={post.img}
                    alt={post.title || "Post image"}
                  />
                ) : null}
                <div className={styles.postInfo}>
                  <h3 className={styles.postTitle}>
                    {post.title || "Untitled"}
                  </h3>
                  <div className={styles.postMeta}>
                    {post.caption || "No caption"}
                  </div>
                  <div className={styles.postCounts}>
                    <span>❤️ {post.likesCount || 0}</span>
                    <span>💬 {post.commentsCount || 0}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showMessageModal && (
        <MessageModal
          recipientId={id}
          recipientName={userData?.username || "User"}
          onClose={() => setShowMessageModal(false)}
        />
      )}
    </div>
  );
}
