import styles from "./Avatar.module.css";

export default function Avatar({ src, username, user, size = "40px" }) {
  const defaultSrc = "https://i.imgur.com/HeIi0wU.png";
  const avatarSrc = src || user?.profilePic || defaultSrc;
  const avatarUsername = username || user?.username || "User";

  return (
    <img
      src={avatarSrc}
      alt={`${avatarUsername}'s avatar`}
      className={styles.avatar}
      style={{ width: size, height: size }}
    />
  );
}
