import { useEffect, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '../ui/button';

/**
 * Reusable Chat Thread component for reports
 * Handles message list rendering, alignment, and auto-scrolling
 */
export const ChatThread = ({ 
  comments = [], 
  currentUserId, 
  currentUserIsAdmin, 
  onDeleteComment, 
  isDeleting = false,
  containerId = "chat-thread-container",
  primaryColorClass = "bg-teal-600",
  secondaryColorClass = "bg-white",
  accentColorClass = "text-teal-100"
}) => {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom whenever comments change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  return (
    <div 
      id={containerId}
      ref={scrollRef}
      className="space-y-4 mb-6 max-h-[400px] overflow-y-auto px-2 py-4 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col scroll-smooth"
    >
      {comments.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <MessageCircle className="w-12 h-12 text-slate-200 mb-2" />
          <p className="text-sm text-slate-400 font-medium">No comments yet</p>
          <p className="text-[10px] text-slate-300">Start the conversation</p>
        </div>
      ) : (
        [...comments]
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          .map((comment) => {
            const isOwnComment = currentUserIsAdmin
              ? comment.adminId === currentUserId
              : comment.userId === currentUserId;

            return (
              <div
                key={comment.id}
                className={`flex w-full ${isOwnComment ? "justify-end" : "justify-start"}`}
              >
                <div className={`relative group max-w-[85%] ${isOwnComment ? "flex flex-row-reverse items-start gap-2" : "flex items-start gap-2"}`}>
                  <div
                    className={`rounded-2xl px-4 py-2.5 shadow-sm transition-all duration-200 ${
                      isOwnComment
                        ? `${primaryColorClass} text-white rounded-br-none`
                        : `${secondaryColorClass} text-slate-800 border border-slate-200 rounded-bl-none hover:border-slate-300`
                    }`}
                  >
                    <p className="text-xs leading-relaxed break-words whitespace-pre-wrap overflow-wrap-anywhere">
                      {comment.message}
                    </p>
                    <div
                      className={`flex items-center gap-2 mt-1.5 ${
                        isOwnComment ? `justify-end ${accentColorClass}` : "text-slate-400"
                      }`}
                    >
                      <span className="text-[9px] font-bold uppercase tracking-tighter opacity-90">
                        {isOwnComment 
                          ? "Me" 
                          : (comment.isAdmin ? comment.admin?.username : (comment.user?.username || comment.user?.fullname)) || "User"}
                      </span>
                      <span className="text-[9px] opacity-70">
                        {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  
                  {onDeleteComment && (
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onDeleteComment(comment.id)}
                      disabled={isDeleting}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 rounded-full bg-white/10 hover:bg-red-50 hover:text-red-600 shadow-sm border border-slate-100 ${isOwnComment ? "mr-1" : "ml-1"}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })
      )}
    </div>
  );
};
