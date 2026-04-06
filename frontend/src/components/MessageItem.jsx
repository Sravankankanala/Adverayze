import React from "react";

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleString();
};

function MessageItem({ message, currentUserId, onDeleteMe, onDeleteAll, onTogglePin, pendingPinId }) {
  const isMine = message.senderId === currentUserId;

  return (
    <li className={`message-item ${message.pinned ? "is-pinned" : ""} ${isMine ? "mine" : "other"}`}>
      <div className="message-username">{message.username || "Unknown"}</div>
      <div className="message-content">
        {message.deletedForEveryone ? "This message was deleted" : message.content}
      </div>
      <div className="message-meta">{formatDate(message.timestamp)}</div>
      <div className="message-actions">
        <button onClick={() => onDeleteMe(message._id)}>Delete for me</button>
        <button onClick={() => onDeleteAll(message._id)}>Delete for everyone</button>
        <button
          onClick={() => onTogglePin(message._id)}
          disabled={message.deletedForEveryone || pendingPinId === message._id}
        >
          {message.pinned ? "Unpin" : "Pin"}
        </button>
      </div>
    </li>
  );
}

export default MessageItem;
