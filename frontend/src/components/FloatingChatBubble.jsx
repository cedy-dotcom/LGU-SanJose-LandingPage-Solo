import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MessageCircle, X, User, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import UserLoginRegister from "./UserLoginRegister";
import ReportForm from "./ReportForm";
import UserReportsList from "./UserReportsList";
import UserReportDetail from "./UserReportDetail";

export default function FloatingChatBubble() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);

  // Check if user is logged in and auto-open chat if redirected from login
  useEffect(() => {
    // Check if openChat parameter is present in URL
    const params = new URLSearchParams(location.search);
    if (params.get("openChat") === "true") {
      setIsOpen(true);
      // Clean up the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);

  // Prevent body scroll when chat is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      setShowReportForm(false);
      setSelectedReportId(null);
      setIsOpen(false);
      navigate("/?openChat=true");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  // Hide the chat bubble if the current path is "/Map"
  if (location.pathname === "/Map") {
    return null;
  }

  return (
    <>
      {/* Floating Chat Bubble */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        {/* Chat Window (optional) */}
        {isOpen && (
          <div className="w-80 sm:w-96 md:w-[28rem] lg:w-[50vw] max-h-[85vh] sm:max-h-[85vh] md:max-h-[85vh] lg:max-h-[85vh] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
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
                {isAuthenticated
                  ? "Welcome! Manage your account or submit concerns, complaints, feedback, or incident reports."
                  : "Submit concerns, complaints, feedback, or incident reports through our online chat system. Get quick assistance and ensure your concerns are properly recorded and addressed."}
              </p>
            </div>

            {/* Chat Content */}
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              {isAuthenticated ? (
                showReportForm ? (
                  <div className="overflow-y-auto flex-1">
                    <ReportForm
                      onBack={() => setShowReportForm(false)}
                      onSubmitSuccess={() => setShowReportForm(false)}
                    />
                  </div>
                ) : selectedReportId ? (
                  <div className="flex flex-col h-full min-h-0">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center">
                      <button
                        onClick={() => setSelectedReportId(null)}
                        className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                      >
                        ← Back to My Reports
                      </button>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto">
                      <UserReportDetail
                        reportId={selectedReportId}
                        onDelete={() => setSelectedReportId(null)}
                        onBack={() => setSelectedReportId(null)}
                      />
                    </div>
                  </div>
                ) : (
                  // User Profile, Actions, and Reports List
                  <div className="flex flex-col h-full min-h-0">
                    {/* Fixed Header - User Info and Submit Button */}
                    <div className="p-4 space-y-3 flex-shrink-0 border-b border-gray-100">
                      {/* User Info */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 text-sm">{user?.fullname || 'User'}</p>
                            </div>
                          </div>
                          <button
                            onClick={handleLogout}
                            className="p-1.5 hover:bg-red-100 rounded-lg transition flex-shrink-0"
                            title="Logout"
                          >
                            <LogOut className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>

                      {/* Submit Report Button */}
                      <div className="flex justify-center">
                        <button
                          onClick={() => setShowReportForm(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-50 hover:bg-green-100 rounded-lg transition text-sm"
                        >
                          <span className="text-lg">📋</span>
                          <span className="text-gray-800 font-medium">Submit a Report</span>
                        </button>
                      </div>
                    </div>

                    {/* Scrollable Reports List */}
                    <div className="flex-1 min-h-0 overflow-hidden">
                      <UserReportsList
                        key={isOpen ? "open" : "closed"}
                        onSelectReport={setSelectedReportId}
                      />
                    </div>
                  </div>
                )
              ) : (
                <div className="overflow-y-auto flex-1">
                  <UserLoginRegister />
                </div>
              )}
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
