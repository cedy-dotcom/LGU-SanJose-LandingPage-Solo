import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import {
  Calendar,
  MessageCircle,
  Tag,
  Trash2,
  Shield,
  Send,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  ImageIcon,
} from "lucide-react";
import axiosInstance from "../lib/axios";
import { useAuth } from "../hooks/useAuth";
import { useReportSocket } from "../hooks/useReportSocket";

const formatDateTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getPhotoUrls = (photos) => {
  if (!photos) return [];
  if (Array.isArray(photos)) return photos;
  try {
    const parsed = JSON.parse(photos);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [photos];
  }
};

const getPhotoSrc = (path) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${window.location.protocol}//${window.location.hostname}:3000${path}`;
};

const getStatusConfig = (status) => {
  switch (status) {
    case "PENDING":
      return {
        icon: <Clock size={12} />,
        color: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
      };
    case "IN_PROGRESS":
      return {
        icon: <AlertCircle size={12} />,
        color: "bg-sky-50 text-sky-700 border-sky-200",
        dot: "bg-sky-500",
      };
    case "RESOLVED":
      return {
        icon: <CheckCircle size={12} />,
        color: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
    default:
      return {
        icon: null,
        color: "bg-slate-50 text-slate-700 border-slate-200",
        dot: "bg-slate-500",
      };
  }
};

export default function UserReportDetail({ reportId, onDelete, onBack }) {
  const { user, isAdmin: currentUserIsAdmin } = useAuth();
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const repliesEndRef = useRef(null);

  // Socket connection for real-time updates
  const {
    onCommentAdded,
    onCommentRemoved,
    onReportUpdated,
    offCommentAdded,
    offCommentRemoved,
    offReportUpdated,
  } = useReportSocket(reportId, user?.id, "user");

  // Auto-scroll to latest reply
  const scrollToLatest = useCallback(() => {
    if (repliesEndRef.current) {
      repliesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    scrollToLatest();
  }, [comments, scrollToLatest]);

  // Fetch initial data
  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        setError("");
        const [reportResponse, commentsResponse] = await Promise.all([
          axiosInstance.get(`/reports/${reportId}`, { withCredentials: true }),
          axiosInstance.get(`/reports/${reportId}/comments`, {
            withCredentials: true,
          }),
        ]);

        if (reportResponse.data?.success) {
          setReport(reportResponse.data.data);
        } else {
          setError("Unable to load report details.");
        }

        if (commentsResponse.data?.success) {
          setComments(commentsResponse.data.data || []);
        }
      } catch (fetchError) {
        setError(
          fetchError.response?.data?.message || "Unable to load report details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (reportId) {
      fetchReport();
    }
  }, [reportId]);

  // Real-time socket listeners
  useEffect(() => {
    onCommentAdded((data) => {
      if (
        data?.data?.reportId === reportId ||
        data?.data?.reportId === undefined
      ) {
        setComments((prev) => {
          const exists = prev.some((c) => c.id === data.data.id);
          if (exists) return prev;
          return [...prev, data.data];
        });
      }
    });

    onCommentRemoved((data) => {
      if (data?.commentId) {
        setComments((prev) => prev.filter((c) => c.id !== data.commentId));
      }
    });

    onReportUpdated((data) => {
      if (data?.data) {
        setReport(data.data);
      }
    });

    return () => {
      offCommentAdded();
      offCommentRemoved();
      offReportUpdated();
    };
  }, [
    reportId,
    onCommentAdded,
    onCommentRemoved,
    onReportUpdated,
    offCommentAdded,
    offCommentRemoved,
    offReportUpdated,
  ]);

  const handleReplySubmit = async (event) => {
    event.preventDefault();
    const trimmed = replyMessage.trim();
    if (!trimmed) return;

    try {
      setIsPosting(true);
      const response = await axiosInstance.post(
        `/reports/${reportId}/comments`,
        { message: trimmed },
        { withCredentials: true, headers: { 'x-auth-role': 'user' } }
      );

      if (response.data?.success && response.data.data) {
        setComments((prev) => {
          const exists = prev.some((c) => c.id === response.data.data.id);
          if (exists) return prev;
          return [...prev, response.data.data];
        });
        setReplyMessage("");
      } else {
        setError("Unable to post your reply.");
      }
    } catch (postError) {
      setError(
        postError.response?.data?.message || "Unable to post your reply."
      );
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeleteReport = async () => {
    try {
      setIsDeleting(true);
      await axiosInstance.delete(`/reports/${reportId}`, {
        withCredentials: true,
      });
      onDelete?.(reportId);
      onBack?.();
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message || "Unable to delete report."
      );
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const photoUrls = useMemo(
    () => getPhotoUrls(report?.photos).map(getPhotoSrc),
    [report]
  );

  // Sort comments chronologically — oldest first
  const sortedComments = useMemo(() => {
    return [...comments].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
  }, [comments]);

  const statusConfig = report ? getStatusConfig(report.status) : null;

  /* ───────── Loading / Error / Not Found ───────── */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-500" />
          Loading report…
        </div>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="px-4 py-8">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="px-4 py-8">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
          Report not found.
        </div>
      </div>
    );
  }

  /* ───────── Main UI ───────── */

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* ── Scrollable area: report details + replies ── */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {/* ─── Report Details Section ─── */}
        <div className="px-4 py-4 border-b border-slate-100">
          {/* Title + Status + Delete */}
          <div className="flex items-start justify-between gap-2">
            <h2 className="min-w-0 flex-1 text-sm font-bold text-slate-900 leading-snug break-words overflow-wrap-anywhere">
              {report.title}
            </h2>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusConfig.color}`}
              >
                {statusConfig.icon}
                {report.status}
              </span>
              {report.status !== "RESOLVED" && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="rounded-full border border-rose-200 bg-rose-50 p-1 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700"
                  title="Delete report"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Delete Confirmation */}
          {showDeleteConfirm && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3">
              <p className="text-xs font-medium text-rose-800">
                Delete this report? This cannot be undone.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={handleDeleteReport}
                  disabled={isDeleting}
                  className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {isDeleting ? "Deleting…" : "Yes, delete"}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 border border-slate-200 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words overflow-wrap-anywhere whitespace-pre-wrap">
            {report.description}
          </p>

          {/* Meta: Category + Date */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
              <Tag size={10} />
              {report.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
              <Calendar size={10} />
              {formatDateTime(report.createdAt)}
            </span>
            {report.updatedAt && report.updatedAt !== report.createdAt && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                · Updated {formatDateTime(report.updatedAt)}
              </span>
            )}
          </div>

          {/* Photos */}
          {photoUrls.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {photoUrls.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt="Attachment"
                  className="h-20 w-28 rounded-lg object-cover flex-shrink-0 border border-slate-200"
                />
              ))}
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="mx-4 mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
            {error}
          </div>
        )}

        {/* ─── Replies Section ─── */}
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <MessageCircle size={14} className="text-teal-600" />
              <span className="text-xs font-semibold text-slate-700">
                Replies
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              {sortedComments.length}{" "}
              {sortedComments.length === 1 ? "reply" : "replies"}
            </span>
          </div>

          {sortedComments.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center">
              <MessageCircle size={22} className="text-slate-200" />
              <p className="mt-1.5 text-[11px] text-slate-400">
                No replies yet
              </p>
            </div>
          ) : (
            <div className="space-y-3 flex flex-col">
              {sortedComments.map((comment) => {
                // Determine author type robustly: prefer explicit `admin` object or `isAdmin` flag
                const isCommentAdmin = Boolean(comment.admin) || Boolean(comment.isAdmin) || Boolean(comment.adminId);

                let isOwnComment = false;
                if (isCommentAdmin) {
                  // Admin comments are 'own' only when current user is an admin and ids match
                  isOwnComment = currentUserIsAdmin && comment.admin?.id === user?.id;
                } else {
                  // Regular user comments are own when the comment.userId matches logged-in user id
                  isOwnComment = comment.userId === user?.id;
                }

                const authorName = isCommentAdmin
                  ? comment.admin?.username || "Admin"
                  : comment.user?.fullname || comment.user?.username || "User";

                // Debug: log comment shape and computed ownership to browser console
                // Remove or comment out after troubleshooting
                // eslint-disable-next-line no-console
                console.debug('COMMENT_DEBUG', {
                  id: comment.id,
                  isAdminFlag: comment.isAdmin,
                  hasAdminObj: Boolean(comment.admin),
                  adminId: comment.adminId,
                  userId: comment.userId,
                  computed: { isCommentAdmin, isOwnComment },
                  currentUserId: user?.id,
                  currentUserIsAdmin,
                  comment,
                });
                const avatarInitial = authorName ? authorName.charAt(0).toUpperCase() : "U";

                return (
                  <div
                    key={comment.id}
                    className={`flex w-full ${isOwnComment ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`flex items-end gap-3 ${isOwnComment ? "flex-row-reverse" : ""}`}>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs flex-shrink-0">
                        <span className="font-semibold">{avatarInitial}</span>
                      </div>

                      <div
                        className={`max-w-[70%] rounded-2xl px-3.5 py-2 ${
                          isOwnComment
                            ? "bg-teal-600 text-white rounded-br-none"
                            : "bg-slate-100 text-slate-800 border border-slate-200 rounded-bl-none"
                        }`}
                      >
                        {!isOwnComment && (
                          <p className="text-[11px] font-semibold mb-1">{authorName}</p>
                        )}

                        <p className="text-xs leading-relaxed break-words overflow-wrap-anywhere whitespace-pre-wrap">
                          {comment.message}
                        </p>

                        <p className={`mt-1 text-[9px] ${isOwnComment ? "text-teal-100 text-right" : "text-slate-400 text-left"}`}>
                          {formatTime(comment.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div ref={repliesEndRef} />
        </div>
      </div>

      {/* ── Fixed reply input at bottom ── */}
      <div className="flex-shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <form onSubmit={handleReplySubmit} className="flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <textarea
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (replyMessage.trim()) handleReplySubmit(e);
                }
              }}
              placeholder="Write a reply…"
              rows={1}
              className="w-full min-h-[36px] max-h-[80px] resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-teal-400 focus:ring-1 focus:ring-teal-200"
              disabled={isPosting}
            />
          </div>
          <button
            type="submit"
            disabled={isPosting || !replyMessage.trim()}
            className="rounded-full bg-teal-600 p-2.5 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 flex-shrink-0"
            title="Send reply"
          >
            <Send size={14} />
          </button>
        </form>
      </div>
    </div>
  );
}
