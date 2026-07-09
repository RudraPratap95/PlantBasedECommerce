import { useState, useRef, useEffect } from "react";
import { Send, X, MessageCircle, Bot } from "lucide-react";
import chatService from "../../services/chatService";

function ChatSupport({ isOpen, onClose, containerRef }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm your Nursery Assistant. How can I help you with your plants today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chatService.sendMessage(input);
      const botMessage = { role: "assistant", content: response.reply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I'm having trouble connecting right now. Please try again later." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div ref={containerRef} className="fixed bottom-6 right-6 w-96 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col z-50 overflow-hidden animate-slideUp transition-colors">
      {/* Header */}
      <div className="bg-green-700 text-white p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot size={24} />
          <h3 className="font-semibold text-lg">NURसरी Assistant</h3>
        </div>
        <button onClick={onClose} className="hover:bg-green-600 p-1 rounded-full transition">
          <X size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-4 h-96 overflow-y-auto bg-gray-50 dark:bg-slate-800/50 flex flex-col gap-3 transition-colors">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === "user"
                ? "bg-green-600 text-white rounded-br-none"
                : "bg-white dark:bg-slate-800 text-gray-800 dark:text-white border border-gray-200 dark:border-slate-700 rounded-bl-none shadow-sm"
                }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-500 dark:text-slate-400 text-xs px-3 py-2 rounded-full animate-pulse transition-colors">
              Typing...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 transition-colors">
        <input
          type="text"
          placeholder="Ask about plants..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1 outline-none text-gray-700 dark:text-slate-200 px-2 py-1 transition-colors"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

export default ChatSupport;
