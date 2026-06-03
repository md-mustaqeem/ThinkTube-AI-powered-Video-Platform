import { useState, useRef, useEffect } from "react";

export default function AskAI({ open, setOpen }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  //  NEW: clear function
  const clearChat = () => {
    setMessages([]);
  };

  // auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendToAI = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);

    setInput("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "40px";
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:8081/api/chat/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.content }),
      });

      const data = await res.text();

      const aiMsg = { role: "ai", content: data };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Error: " + err.message },
      ]);
    }

    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendToAI();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="w-full max-w-2xl h-[90vh] bg-[#0f0f0f] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-800">
        {/*  Header */}
        <div className="flex justify-between items-center px-5 py-3 border-b border-gray-800 bg-[#141414]">
          <h2 className="text-lg font-semibold">🤖 AI Assistant</h2>

          {/*  NEW: Clear + Close */}
          <div className="flex items-center gap-3">
            <button
              onClick={clearChat}
              className="text-xs px-3 py-1 rounded-md bg-[#1f1f1f] hover:bg-[#2a2a2a] text-gray-300"
            >
              Clear
            </button>

            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-white text-lg"
            >
              ✕
            </button>
          </div>
        </div>

        {/*  Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll">
          {messages.length === 0 && (
            <p className="text-gray-400 text-center mt-10">
              Ask anything about this video...
            </p>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] px-4 py-2 rounded-xl text-sm whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-[#1e1e1e] text-gray-200"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-gray-400 text-sm">🤖 Thinking...</div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/*  Input */}
        <div className="p-3 border-t border-gray-800 bg-[#141414] flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type your message..."
            rows={1}
            className="flex-1 p-2 rounded-lg bg-[#1f1f1f] outline-none text-sm resize-none overflow-hidden max-h-[120px]"
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = e.target.scrollHeight + "px";
            }}
          />

          {/* FIXED BUTTON */}
          <button
            onClick={sendToAI}
            className="min-w-[45px] h-[35px] flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 transition shadow-md"
          >
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M21 12L3 3v6l12 3-12 3v6z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
