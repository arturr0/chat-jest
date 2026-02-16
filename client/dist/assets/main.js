
import React, { useState, useEffect } from "https://esm.sh/react";
import ReactDOM from "https://esm.sh/react-dom/client";
import { io } from "https://esm.sh/socket.io-client";

const socket = io();

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    socket.on("chat message", (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => socket.off("chat message");
  }, []);

  const send = () => {
    if (!input.trim()) return;
    socket.emit("chat message", input);
    setInput("");
  };

  return React.createElement("div", {},
    React.createElement("h1", {}, "Chat"),
    React.createElement("ul", {},
      messages.map((m, i) => React.createElement("li", { key: i }, m))
    ),
    React.createElement("input", {
      value: input,
      onChange: e => setInput(e.target.value)
    }),
    React.createElement("button", { onClick: send }, "Send")
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  React.createElement(App)
);
