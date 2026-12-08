// Chatbot: a floating chat window.
// Questions go to the Express server (POST /api/chat). The server uses the
// real AI (OpenAI) when an OPENAI_API_KEY is set, and the simple keyword
// chatbot when it is not. If the server is off, utils/chatbotLogic.js answers.

import { useState, useRef, useEffect } from "react";
import { getReply } from "../utils/chatbotLogic.js";
import { askChatbot } from "../api.js";
import { useDestinations } from "../context/DestinationsContext.jsx";
import RobotIcon from "./RobotIcon.jsx";

const quickQuestions = [
  "Best time for Sylhet",
  "Plan a 3-day trip for me",
  "Cheap places for students",
];

function Chatbot() {
  const { destinations } = useDestinations();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [mode, setMode] = useState(null); // "ai", "keyword" or null
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hello! 👋 I am your travel assistant for Bangladesh. Ask me anything about places, budget or trip plans, in English or Bangla.",
    },
  ]);
  const bodyRef = useRef(null);

  // Scroll to the newest message
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const sendMessage = async (text) => {
    const question = text.trim();
    if (!question || isTyping) return;

    // The AI remembers the last messages (we skip the first greeting)
    const history = messages.slice(1).map((message) => ({
      role: message.from === "user" ? "user" : "assistant",
      content: message.text,
    }));

    setMessages((previous) => [...previous, { from: "user", text: question }]);
    setInput("");
    setIsTyping(true);

    let reply;
    try {
      const data = await askChatbot(question, history);
      reply = data && data.reply ? data.reply : getReply(question, destinations);
      setMode(data && data.source === "ai" ? "ai" : "keyword");
    } catch (error) {
      if (error.status === 429) {
        // The server asked us to slow down: show its message
        reply = error.message;
      } else {
        // Server is off or broken: use the local keyword chatbot
        reply = getReply(question, destinations);
        setMode("keyword");
      }
    }

    setIsTyping(false);
    setMessages((previous) => [...previous, { from: "bot", text: reply }]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <span className="chat-title">
              <RobotIcon size={34} />
              Travel Assistant
              {mode === "ai" && <span className="chat-badge">AI</span>}
            </span>
            <button
              type="button"
              className="chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="chat-body" ref={bodyRef}>
            {messages.map((message, index) => (
              <div key={index} className={`chat-msg ${message.from}`}>
                {message.text}
              </div>
            ))}

            {isTyping && (
              <div className="chat-msg bot chat-typing" aria-label="The assistant is typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
          </div>

          <div className="chat-quick">
            {quickQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => sendMessage(question)}
                disabled={isTyping}
              >
                {question}
              </button>
            ))}
          </div>

          {mode === "ai" && (
            <p className="chat-note">AI answers can have mistakes. Please check important details.</p>
          )}
          {mode === "keyword" && (
            <p className="chat-note">Basic mode: the AI is off or busy right now.</p>
          )}

          <form className="chat-input" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Type your question..."
              maxLength={300}
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit" disabled={isTyping}>
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating robot button (always visible, bottom-right corner) */}
      <div className="chat-launcher">
        {!isOpen && <div className="chat-hello">Hi! Ask me 👋</div>}
        <button
          type="button"
          className={`chat-toggle ${isOpen ? "open" : ""}`}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close chat" : "Open chat"}
        >
          {isOpen ? <span className="chat-x">✕</span> : <RobotIcon size={62} />}
        </button>
      </div>
    </>
  );
}

export default Chatbot;
