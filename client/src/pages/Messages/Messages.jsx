import { useEffect, useState } from "react";
import { useAuthContext } from "../../context/AuthContext";
import API from "../../api/axios";
import Avatar from "../../Avatar/Avatar";
import MessageModal from "../../components/MessageModal/MessageModal";
import styles from "./Messages.module.css";

export default function Messages() {
  const { user } = useAuthContext();
  const [followingUsers, setFollowingUsers] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFollowing = async () => {
      if (!user?.id && !user?._id) return;

      try {
        setLoading(true);
        const userId = user.id || user._id;
        const res = await API.get(`/follow/following/${userId}`);
        const following = res.data.following || [];
        setFollowingUsers(
          following.map((item) => ({
            _id: item.followedId?._id || item.followedId,
            username: item.followedId?.username || "Unknown",
            profilePic:
              item.followedId?.profilePic || "https://i.imgur.com/HeIi0wU.png",
          })),
        );
      } catch (err) {
        console.error("Error loading followed users:", err);
        setError("Unable to load followed users. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    fetchFollowing();
  }, [user]);

  return (
    <div className={styles.messagesPage}>
      <div className={styles.header}>
        <h1>Messages</h1>
        <p>Start a conversation with people you follow.</p>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading followed users...</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : followingUsers.length === 0 ? (
        <div className={styles.emptyState}>
          You are not following anyone yet.
          <br /> Follow people first and they will appear here.
        </div>
      ) : (
        <div className={styles.userList}>
          {followingUsers.map((recipient) => (
            <div key={recipient._id} className={styles.userCard}>
              <div className={styles.userInfo}>
                <Avatar user={recipient} size="56" />
                <div className={styles.userDetails}>
                  <strong>{recipient.username}</strong>
                  <span>{recipient._id}</span>
                </div>
              </div>
              <button
                className={styles.messageButton}
                type="button"
                onClick={() => setSelectedRecipient(recipient)}
              >
                Message
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedRecipient && (
        <MessageModal
          recipientId={selectedRecipient._id}
          recipientName={selectedRecipient.username}
          onClose={() => setSelectedRecipient(null)}
        />
      )}
    </div>
  );
}
