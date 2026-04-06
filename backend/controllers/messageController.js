const Message = require("../models/Message");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sendMessage = async (req, res) => {
  try {
    const { content, username, userId } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Message content is required." });
    }
    if (!username || !username.trim()) {
      return res.status(400).json({ message: "Username is required." });
    }
    if (!userId || !userId.trim()) {
      return res.status(400).json({ message: "userId is required." });
    }

    const safeUsername = escapeRegex(username.trim());
    const existing = await Message.findOne({
      username: { $regex: `^${safeUsername}$`, $options: "i" },
      senderId: { $ne: userId.trim() }
    });
    if (existing) {
      return res.status(409).json({ message: "Username already taken. Please choose another name." });
    }

    const created = await Message.create({
      senderId: userId.trim(),
      username: username.trim(),
      content: content.trim()
    });

    req.app.get("io").emit("message:new", created);
    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ message: "Failed to send message.", error: error.message });
  }
};

const getMessages = async (_req, res) => {
  try {
    const messages = await Message.find().sort({ timestamp: 1 });
    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch messages.", error: error.message });
  }
};

const deleteMessageForMe = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId || !userId.trim()) {
      return res.status(400).json({ message: "userId is required." });
    }

    const updated = await Message.findByIdAndUpdate(
      id,
      { $addToSet: { deletedFor: userId.trim() } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Message not found." });
    }

    req.app.get("io").emit("message:delete", {
      type: "me",
      userId: userId.trim(),
      messageId: updated._id,
      message: updated
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete message for user.", error: error.message });
  }
};

const deleteMessageForEveryone = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Message.findByIdAndUpdate(
      id,
      { deletedForEveryone: true, pinned: false },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Message not found." });
    }

    req.app.get("io").emit("message:delete", {
      type: "everyone",
      messageId: updated._id,
      message: updated
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete message for everyone.", error: error.message });
  }
};

const togglePinMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await Message.findById(id);

    if (!existing) {
      return res.status(404).json({ message: "Message not found." });
    }

    if (existing.deletedForEveryone) {
      return res.status(400).json({ message: "Cannot pin a deleted message." });
    }

    existing.pinned = !existing.pinned;
    const updated = await existing.save();

    req.app.get("io").emit("message:pin", updated);
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to pin/unpin message.", error: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  deleteMessageForMe,
  deleteMessageForEveryone,
  togglePinMessage
};
