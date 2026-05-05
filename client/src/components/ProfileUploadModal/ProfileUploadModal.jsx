import { useState } from "react";
import API from "../../api/axios";
import styles from "./ProfileUploadModal.module.css";

function ProfileUploadModal({ closeModal, user, setUser }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.profilePic || "");

  const uploadImage = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const saveProfile = async () => {
    if (!file) {
      alert("Select image first");
      return;
    }

    try {
      const userId = user?.id || user?._id;
      if (!userId) {
        throw new Error("User ID missing");
      }

      const fd = new FormData();
      fd.append("profilePic", file);

      const res = await API.put(`/users/${userId}`, fd);
      const data = res.data;

      if (data.user) {
        setUser(data.user);
      }
      closeModal();
    } catch (err) {
      console.error("Profile upload failed:", err);
      alert(err.response?.data?.message || err.message || "Upload failed");
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>Upload Profile</h2>

        <img
          src={preview || "https://i.imgur.com/HeIi0wU.png"}
          className={styles.avatar}
          alt="Profile preview"
        />

        <input type="file" accept="image/*" onChange={uploadImage} />

        <div className={styles.btns}>
          <button onClick={saveProfile}>Save</button>
          <button onClick={closeModal}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default ProfileUploadModal;
