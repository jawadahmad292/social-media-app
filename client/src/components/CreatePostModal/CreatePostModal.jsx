import { useState } from "react";
import styles from "./CreatePostModal.module.css";
import CreatePost from "../CreatePost/CreatePost";

function CreatePostModal({ closeModal, setPosts, user }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>Create Post</h2>
        <CreatePost setPosts={setPosts} closeModal={closeModal} user={user} />
        <button onClick={closeModal} className={styles.closeBtn}>
          Close
        </button>
      </div>
    </div>
  );
}

export default CreatePostModal;
