import styles from "./Avatar.module.css";

function Avatar({ user, size = "40" }) {
  const avatar = user?.profilePic || "https://i.imgur.com/HeIi0wU.png";

  return (
    <div className={styles.avatarBox}>
      <img
        src={avatar}
        alt="profile"
        className={styles.avatar}
        style={{
          width: size + "px",
          height: size + "px",
        }}
      />
    </div>
  );
}

export default Avatar;
