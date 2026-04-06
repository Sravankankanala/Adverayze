const express = require("express");
const {
  sendMessage,
  getMessages,
  deleteMessageForMe,
  deleteMessageForEveryone,
  togglePinMessage
} = require("../controllers/messageController");

const router = express.Router();

router.post("/messages", sendMessage);
router.get("/messages", getMessages);
router.put("/messages/delete/me/:id", deleteMessageForMe);
router.put("/messages/delete/all/:id", deleteMessageForEveryone);
router.put("/messages/pin/:id", togglePinMessage);

module.exports = router;
