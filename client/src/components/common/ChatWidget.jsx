import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ChatSupport from "../profile/ChatSupport";

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const chatRef = useRef(null);

  // Close chat when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Close chat on scroll or click outside
  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) setIsOpen(false);
    };

    const handleClickOutside = (event) => {
      if (isOpen && chatRef.current && !chatRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-transform hover:scale-110 z-50 animate-bounce-subtle"
          aria-label="Open Chat"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Window */}
      <ChatSupport isOpen={isOpen} onClose={() => setIsOpen(false)} containerRef={chatRef} />
    </>
  );
}

export default ChatWidget;
