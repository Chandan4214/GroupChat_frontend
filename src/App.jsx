import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import "./styles/chat.css";

const socket = io("https://grroupchat-bacakend.onrender.com");

export default function App() {
  const [username, setUsername] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
  // Define the handlers once
  const handleMessage = (data) => {
    setMessages((prev) => [
      ...prev,
      { type: "msg", username: data.username, text: data.text },
    ]);
  };

  const handleInfo = (msg) => {
    setMessages((prev) => [...prev, { type: "info", text: msg }]);
  };

  const handleUsers = (list) => {
    setUsers(list);
  };

  // Attach listeners
  socket.on("message", handleMessage);
  socket.on("info", handleInfo);
  socket.on("users", handleUsers);

  // Cleanup — remove exactly the same handlers
  return () => {
    socket.off("message", handleMessage);
    socket.off("info", handleInfo);
    socket.off("users", handleUsers);
  };
}, []);


  const handleLogin = () => {
    if (!username.trim()) return;
    socket.emit("login", username, (res) => {
      if (res.status === "ok") setLoggedIn(true);
      else alert(res.message);
    });
  };

  const sendMessage = () => {
  if (message.trim()) {
    socket.emit("message", message);
    setMessage("");
  }
};


  const showUsers = () => {
    socket.emit("who");
  };

  return (
    <div className="chat-container">
      <div className="chat-header">💬 Real-Time Group Chat App</div>

      {!loggedIn ? (
        <div className="login-box input-row">
          <input
            placeholder="Enter username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button className="send" onClick={handleLogin}>
            Login
          </button>
        </div>
      ) : (
        <>
          <div className="messages">
  {messages.map((m, i) => {
    if (m.type === "info") {
      return (
        <div key={i} className="message info">
          ℹ️ {m.text}
        </div>
      );
    }

    const isSelf = m.username === username;
    return (
      <div
        key={i}
        className={`message-row ${isSelf ? "self" : "other"}`}
      >
        <div className={`message ${isSelf ? "self" : "other"}`}>
          <strong>{m.username}:</strong> {m.text}
        </div>
      </div>
    );
  })}
</div>


          <div className="input-row">
            <input
              placeholder="Type message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button className="send" onClick={sendMessage}>
              Send
            </button>
            <button className="who" onClick={showUsers}>
              WHO
            </button>
          </div>

          <div className="user-list">
            <strong>Active Users:</strong>{" "}
            {users.length ? users.join(", ") : "None"}
          </div>
        </>
      )}
    </div>
  );
}
