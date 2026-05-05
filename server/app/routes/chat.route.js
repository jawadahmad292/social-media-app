const chatController = require("../controllers/chat.controller");
const express = require("express");
const router = express.Router();

const auth = require("../middleware/verifyToken.middleware");

router.get("/messages/:user1/:user2", auth, chatController.getMessages);
router.post("/messages", auth, chatController.sendMessage);

module.exports = router;
