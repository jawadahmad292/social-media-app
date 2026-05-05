import { useState } from "react";
import styles from "./CreatePost.module.css";
import API from "../../api/axios";
import { toast } from "react-toastify";

const CreatePost = ({ setPosts, closeModal }) => {
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const imageChange = (e) => {
    let file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const submitPost = async () => {
    try {
      const fd = new FormData();
      fd.append("title", caption);
      fd.append("caption", caption);
      if (image) {
        fd.append("image", image);
      }

      const res = await API.post("/posts", fd);

      setPosts((prev) => [res.data.post, ...prev]);
      toast.success("Post uploaded");
      setCaption("");
      setImage(null);
      setPreview("");
      closeModal();
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Post upload failed",
      );
      console.error("Create post error:", err);
    }
  };

  return (
    <div className={styles.box}>
      <textarea
        placeholder="Enter description"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />

      <input type="file" onChange={imageChange} />

      {preview && <img src={preview} className={styles.preview} />}

      <button onClick={submitPost}>Create Post</button>
    </div>
  );
};

export default CreatePost;
