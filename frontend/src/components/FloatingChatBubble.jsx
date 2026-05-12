import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import UserLoginRegister from "./UserLoginRegister";

export default function FloatingChatBubble() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Floating Chat Bubble */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        {/* Chat Window (optional) */}
        {isOpen && (
          <div className="w-96 sm:w-140 md:w-180 max-h-80 sm:max-h-150 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header with Close Button */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-linear-to-r from-blue-50 to-blue-25">
              <h3 className="text-sm font-semibold text-gray-800">Chat Support</h3>
              <button
                onClick={toggleChat}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-1 rounded-lg transition-all duration-200"
                title="Close Chat"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>

            {/* Chat Assistant Intro */}
            <div className="px-4 py-2 bg-linear-to-b from-blue-50 to-transparent border-b border-gray-100">
              <p className="text-xs leading-relaxed text-gray-700">
                Submit concerns, complaints, feedback, or incident reports through our online chat system. Get quick assistance and ensure your concerns are properly recorded and addressed.
              </p>
            </div>

            {/* UserLoginRegister Component */}
            <div className="overflow-y-auto flex-1">
              <UserLoginRegister />
            </div>
          </div>
        )}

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
