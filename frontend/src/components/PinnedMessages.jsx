import React from "react";

function PinnedMessages({ messages, onTogglePin, pendingPinId }) {
  if (!messages.length) {
    return (
      <section className="panel pinned-panel">
        <div className="pinned-header">
          <h2>Pinned Messages</h2>
          <span className="pin-count">0</span>
        </div>
        <p className="empty">No pinned messages.</p>
      </section>
    );
  }

  return (
    <section className="panel pinned-panel">
      <div className="pinned-header">
        <h2>Pinned Messages</h2>
        <span className="pin-count">{messages.length}</span>
      </div>
      <ul className="pinned-list">
        {messages.map((message) => (
          <li key={message._id} className="pinned-item">
            <div>
              <strong>{message.username || "Unknown"}:</strong> {message.content}
            </div>
            <button onClick={() => onTogglePin(message._id)} disabled={pendingPinId === message._id}>
              Unpin
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PinnedMessages;
