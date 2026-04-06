import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import MessageItem from "./components/MessageItem";
import PinnedMessages from "./components/PinnedMessages";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getOrCreateUserId = () => {
  const stored = localStorage.getItem("chatUserId");
  if (stored) return stored;
  const generated = `user-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem("chatUserId", generated);
  return generated;
};

const getOrCreateUsername = () => {
  const stored = localStorage.getItem("chatUsername");
  if (stored) return stored;
  const generated = `User-${Math.random().toString(36).slice(2, 6)}`;
  localStorage.setItem("chatUsername", generated);
  return generated;
};

function App() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingPinId, setPendingPinId] = useState("");
  const [userId] = useState(() => getOrCreateUserId());
  const [username, setUsername] = useState(() => getOrCreateUsername());

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/messages`);
      setMessages(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();

    const socket = io(API_URL);

    socket.on("message:new", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("message:delete", ({ message }) => {
      setMessages((prev) => prev.map((item) => (item._id === message._id ? message : item)));
    });

    socket.on("message:pin", (message) => {
      setMessages((prev) => prev.map((item) => (item._id === message._id ? message : item)));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = async () => {
    if (!content.trim()) return;
    try {
      if (!username.trim()) {
        setError("Username is required.");
        return;
      }
      await axios.post(`${API_URL}/api/messages`, { content, username, userId });
      setContent("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message.");
    }
  };

  const deleteForMe = async (messageId) => {
    try {
      await axios.put(`${API_URL}/api/messages/delete/me/${messageId}`, { userId });
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete message for me.");
    }
  };

  const deleteForEveryone = async (messageId) => {
    try {
      await axios.put(`${API_URL}/api/messages/delete/all/${messageId}`);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete message for everyone.");
    }
  };

  const togglePin = async (messageId) => {
    if (pendingPinId === messageId) return;
    try {
      setPendingPinId(messageId);
      const response = await axios.put(`${API_URL}/api/messages/pin/${messageId}`);
      const updated = response.data;
      setMessages((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to toggle pin.");
    } finally {
      setPendingPinId("");
    }
  };

  const visibleMessages = messages.filter((message) => !message.deletedFor.includes(userId));
  const pinnedMessages = visibleMessages.filter((message) => message.pinned && !message.deletedForEveryone);
  const regularMessages = visibleMessages.filter((message) => !message.pinned);
  const isUsernameTaken = messages.some((message) => {
    if (!message.username || !message.senderId) return false;
    return (
      message.username.trim().toLowerCase() === username.trim().toLowerCase() &&
      message.senderId !== userId
    );
  });

  return (
    <div className="app">
      <div className="container">
        <h1>Realtime Chat</h1>
        <section className="current-user-card">
          <p className="current-user-label">Current user</p>
          <p className="current-user-value">{username.trim() || userId}</p>
          <p className="current-user-id">ID: {userId}</p>
        </section>
        <section className="panel username-panel">
          <label htmlFor="username">Your name</label>
          <p className="username-help">Pick a unique display name for your messages.</p>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(event) => {
              const nextName = event.target.value;
              setUsername(nextName);
              localStorage.setItem("chatUsername", nextName);
            }}
            placeholder="Enter your name"
          />
          {isUsernameTaken ? (
            <p className="error inline-error">This name is already used by another user.</p>
          ) : null}
        </section>

        <PinnedMessages
          messages={pinnedMessages}
          onTogglePin={togglePin}
          pendingPinId={pendingPinId}
        />

        <section className="panel">
          <h2>Messages</h2>
          {loading ? (
            <p>Loading...</p>
          ) : regularMessages.length ? (
            <ul className="message-list">
              {regularMessages.map((message) => (
                <MessageItem
                  key={message._id}
                  message={message}
                  currentUserId={userId}
                  onDeleteMe={deleteForMe}
                  onDeleteAll={deleteForEveryone}
                  onTogglePin={togglePin}
                  pendingPinId={pendingPinId}
                />
              ))}
            </ul>
          ) : (
            <p className="empty">No messages yet.</p>
          )}
        </section>

        <section className="composer">
          <input
            type="text"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Type a message..."
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                sendMessage();
              }
            }}
          />
          <button onClick={sendMessage} disabled={isUsernameTaken || !username.trim()}>
            Send
          </button>
        </section>

        {error ? <p className="error">{error}</p> : null}
      </div>
    </div>
  );
}

export default App;
