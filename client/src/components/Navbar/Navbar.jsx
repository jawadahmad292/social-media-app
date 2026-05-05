import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../../Avatar/Avatar";
import API from "../../api/axios";
import styles from "./Navbar.module.css";
import { FaBell } from "react-icons/fa";

function Navbar({
  user,
  setShowPostModal,
  setShowProfileUpload,
  onLogout,
  onRefreshNotifications,
}) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshRef = useRef();

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (onRefreshNotifications) {
      onRefreshNotifications.current = fetchNotifications;
    }
  }, [onRefreshNotifications]);

  const fetchNotifications = async () => {
    try {
      const res = await API.get("/notify");
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.notifications.filter((n) => !n.isRead).length);
    } catch (err) {
      console.log("Error fetching notifications:", err);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await API.put(`/notify/read/${notificationId}`);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId ? { ...n, isRead: true } : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.log("Error marking notification as read:", err);
    }
  };

  return (
    <nav className={styles.nav}>
      <div>
        <h2>Welcome to Dashboard</h2>
      </div>

      <div className={styles.right}>
        <button
          className={styles.postBtn}
          onClick={() => setShowPostModal(true)}
        >
          Create Post
        </button>

        <button
          className={styles.postBtn}
          onClick={() => setShowProfileUpload(true)}
        >
          Upload Profile
        </button>

        <button
          className={styles.postBtn}
          onClick={() => navigate("/messages")}
        >
          Messages
        </button>

        <div className={styles.notificationContainer}>
          <button
            className={styles.notificationBtn}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <FaBell />
            {unreadCount > 0 && (
              <span className={styles.notificationBadge}>{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className={styles.notificationDropdown}>
              <h4>Notifications</h4>
              {notifications.length === 0 ? (
                <p>No notifications yet</p>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`${styles.notificationItem} ${!notification.isRead ? styles.unread : ""}`}
                    onClick={() => markAsRead(notification._id)}
                  >
                    <p>
                      <strong>{notification.fromUser?.username}</strong>{" "}
                      {notification.type === "follow_request" && "followed you"}
                      {notification.type === "like" && "liked your post"}
                      {notification.type === "comment" &&
                        "commented on your post"}
                    </p>
                    <small>
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div
          onClick={() => navigate(`/profile/${user._id}`)}
          style={{ cursor: "pointer" }}
        >
          <Avatar user={user} />
        </div>

        <button className={styles.logout} onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
