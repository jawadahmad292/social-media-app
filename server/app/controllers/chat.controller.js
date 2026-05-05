const chatService = require("../services/chat.service");
const { getIO } = require("../services/socket.service");

let getMessages = async (req, res) => {
  const { user1, user2 } = req.params;

  try {
    const messages = await chatService.getMessages(user1, user2);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Error fetching messages" });
  }
};

let sendMessage = async (req, res) => {
  try {
    const { text, receiverId } = req.body;
    const senderId = req.user.id;

    const newMessage = await chatService.sendMessage(
      senderId,
      receiverId,
      text,
    );

    const io = getIO();
      io.to(receiverId.toString()).emit("new_message", newMessage);

    res.status(201).json({
      message: "Message sent",
      data: newMessage,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to send message" });
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
