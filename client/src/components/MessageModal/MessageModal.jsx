import { useState, useEffect, useRef } from "react";
import { useAuthContext } from "../../context/AuthContext";
import API from "../../api/axios";
import { socket } from "../../socket";
import styles from "./MessageModal.module.css";

export default function MessageModal({ recipientId, recipientName, onClose }) {
  const { user } = useAuthContext();
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Fetch messages between current user and recipient
    const fetchMessages = async () => {
      try {
        setLoading(true);
        console.log("Fetching messages between:", user.id, "and", recipientId);
        const res = await API.get(`/messages/${user.id}/${recipientId}`);
        console.log("Messages received:", res.data);
        setMessages(res.data || []);
      } catch (err) {
        console.error("Error fetching messages:", err);
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id && recipientId) {
      fetchMessages();
    }
  }, [user?.id, recipientId]);

  // Listen for new messages in real-time
  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      // Only show message if it's from or to the current conversation
      const senderId = newMessage.sender?._id ?? newMessage.sender ?? "";
      const receiverId = newMessage.receiver?._id ?? newMessage.receiver ?? "";

      if (
        (String(senderId) === String(user?.id) &&
          String(receiverId) === String(recipientId)) ||
        (String(senderId) === String(recipientId) &&
          String(receiverId) === String(user?.id))
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [user?.id, recipientId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    try {
      console.log("Sending message:", messageText, "to:", recipientId);
      const res = await API.post("/messages", {
        text: messageText,
        receiverId: recipientId,
      });
      console.log("Message sent response:", res.data);

      if (res.data.data) {
        setMessages((prev) => [...prev, res.data.data]);
        setMessageText("");
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <h2>{recipientName}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        <div className={styles.messagesContainer}>
          {loading ? (
            <div className={styles.loadingMessage}>Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className={styles.emptyMessage}>
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className={`${styles.message} ${
                  msg.sender === user?.id
                    ? styles.sentMessage
                    : styles.receivedMessage
                }`}
              >
                <p className={styles.messageText}>{msg.text}</p>
                <span className={styles.messageTime}>
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className={styles.messageForm} onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Type your message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className={styles.messageInput}
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!messageText.trim()}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
