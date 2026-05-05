import { socket } from "../../socket";
// import socket from "../socket";
import { useEffect, useState, useRef } from "react";
import Navbar from "../../components/Navbar/Navbar";
import ProfileUploadModal from "../../components/ProfileUploadModal/ProfileUploadModal";
import CreatePostModal from "../../components/CreatePostModal/CreatePostModal";
import PostCard from "../../components/PostCard/PostCard";

function Dashboard() {
  const [showPostModal, setShowPostModal] = useState(false);
  const [showProfileUpload, setShowProfileUpload] = useState(false);
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const refreshNotificationsRef = useRef();
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (userId) {
      socket.emit("register", userId);
    }
  }, [user?.id, user?._id]);

  useEffect(() => {
    socket.on("follow-updated", (data) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.user._id === data.userId ? { ...p, user: data.updatedUser } : p,
        ),
      );
    });

    socket.on("new-notification", (data) => {
      if (refreshNotificationsRef.current) {
        refreshNotificationsRef.current();
      }
    });

    // ❤️ LIKE
    socket.on("postLiked", ({ postId, totalLikes }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likesCount: totalLikes } : p,
        ),
      );
    });

    // 💬 COMMENT
    socket.on("newComment", (data) => {
      const postId =
        data.postId || data.comment?.post || data.comment?.post?._id;
      if (!postId) return;

      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
            : p,
        ),
      );
    });

    // 👥 FOLLOW
    socket.on("followChanged", ({ followedId, action }) => {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.user._id === followedId) {
            return {
              ...p,
              user: {
                ...p.user,
                followersCount:
                  action === "followed"
                    ? (p.user.followersCount || 0) + 1
                    : (p.user.followersCount || 0) - 1,
              },
            };
          }
          return p;
        }),
      );
    });

    return () => {
      socket.off("follow-updated");
      socket.off("new-notification");
      socket.off("postLiked");
      socket.off("newComment");
      socket.off("followChanged");
    };
  }, []);

  useEffect(() => {
    fetchUser();
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      // const res = await fetch("http://localhost:8001/posts", {
      const res = await fetch("http://localhost:8003/posts", {
        credentials: "include",
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setPosts(data);
      }
    } catch (err) {
      console.error("Error loading feed:", err);
    }
  };

  const fetchUser = async () => {
    try {
      // const res = await fetch("http://localhost:8001/verify-auth", {
      const res = await fetch("http://localhost:8003/verify-auth", {
        credentials: "include",
      });

      const data = await res.json();

      if (data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  if (!user) return <h2>Loading...</h2>;

  return (
    <>
      <Navbar
        user={user}
        setShowPostModal={setShowPostModal}
        setShowProfileUpload={setShowProfileUpload}
        onLogout={logout}
        onRefreshNotifications={refreshNotificationsRef}
      />

      {showPostModal && (
        <CreatePostModal
          closeModal={() => {
            setShowPostModal(false);
            loadFeed();
          }}
          setPosts={setPosts}
          user={user}
        />
      )}

      {showProfileUpload && (
        <ProfileUploadModal
          closeModal={() => setShowProfileUpload(false)}
          user={user}
          setUser={setUser}
        />
      )}

      <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
        {posts.length === 0 ? (
          <p>No posts yet. Create one!</p>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              user={user}
              loadFeed={loadFeed}
            />
          ))
        )}
      </div>
    </>
  );
}

export default Dashboard;
