const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  senderId: {
    type: String,
    required: true,
    trim: true
  },
  username: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  deletedForEveryone: {
    type: Boolean,
    default: false
  },
  deletedFor: {
    type: [String],
    default: []
  },
  pinned: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model("Message", messageSchema);
