let Message = require("../models/chat.model");

let getMessages = async (user1, user2) => {
  let messages = await Message.find({
    $or: [
      { sender: user1, receiver: user2 },
      { sender: user2, receiver: user1 },
    ],
  }).sort({ createdAt: 1 });

  return messages;
};

let sendMessage = async (senderId, receiverId, text) => {
  let newMessage = await Message.create({
    sender: senderId,
    receiver: receiverId,
    text,
  });
  return newMessage;
};

module.exports = {
  getMessages,
  sendMessage,
};
