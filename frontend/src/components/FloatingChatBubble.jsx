import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import CitizenPortalModal from "./CitizenPortalModal";

export default function FloatingChatBubble() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Floating Chat Bubble */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        <CitizenPortalModal open={isOpen} onClose={() => setIsOpen(false)} />

        {/* Chat Button */}
        <button
          onClick={toggleChat}
          className="bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full p-4 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 flex items-center justify-center shrink-0 w-16 h-16"
          title={isOpen ? "Close Chat" : "Open Chat"}
        >
          {isOpen ? (
            <X size={26} strokeWidth={2.5} />
          ) : (
            <MessageCircle size={26} strokeWidth={2} />
          )}
        </button>
      </div>
    </>
  );
}
