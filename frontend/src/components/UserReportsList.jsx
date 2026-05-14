import React, { useEffect, useState, useCallback } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import axiosInstance from "../lib/axios";
import { useAuth } from "../hooks/useAuth";
import { useReportSocket } from "../hooks/useReportSocket";
import UserReportCard from "./UserReportCard";

export default function UserReportsList({ onSelectReport }) {
  const { isAuthenticated, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Callback to fetch reports with proper error handling
  const fetchUserReports = useCallback(async () => {
    // Check if user is actually logged in
    if (!isAuthenticated) {
      setLoading(false);
      setError("Please log in to view your reports");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await axiosInstance.get("/reports/user/my-reports?limit=100", {
        withCredentials: true,
      });

      if (response.data.success) {
        setReports(response.data.data || []);
      } else {
        setError("Failed to fetch your reports");
      }
    } catch (err) {
      console.error("Error fetching user reports:", err);

      // Do not force logout here; a 401 means this data request was rejected.
      // Keep the auth state untouched and just show the user a retryable message.
      if (err.response?.status === 401) {
        setError("Unable to load your reports right now. Please refresh or log in again if needed.");
        setReports([]);
      } else {
        setError(err.response?.data?.message || "Error loading reports");
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleDelete = useCallback(async (reportId) => {
    setConfirmDeleteId(reportId);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!confirmDeleteId) return;
    try {
      setDeletingId(confirmDeleteId);
      await axiosInstance.delete(`/reports/${confirmDeleteId}`, { withCredentials: true });
      setReports((prev) => prev.filter((r) => r.id !== confirmDeleteId));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete report.");
    } finally {
      setDeletingId(null);
    }
  }, [confirmDeleteId]);

  const { onCommentAdded, onCommentRemoved, onReportUpdated, onReportDeleted, offCommentAdded, offCommentRemoved, offReportUpdated, offReportDeleted } = useReportSocket(null, user?.id, "user");

  const getUnreadReplyCount = useCallback((report) => {
    if (!report?.comments?.length) return 0;

    const lastSeenRaw = localStorage.getItem(`report-last-seen-user:${report.id}`);
    const lastSeenTime = lastSeenRaw ? new Date(lastSeenRaw).getTime() : 0;

    return report.comments.filter((comment) => {
      const isAdminComment = Boolean(comment.admin) || Boolean(comment.isAdmin) || Boolean(comment.adminId);
      return isAdminComment && new Date(comment.createdAt).getTime() > lastSeenTime;
    }).length;
  }, []);

  const handleSelectReport = useCallback((report) => {
    localStorage.setItem(`report-last-seen-user:${report.id}`, new Date().toISOString());
    onSelectReport?.(report.id);
  }, [onSelectReport]);

  useEffect(() => {
    fetchUserReports();
  }, [fetchUserReports]);

  useEffect(() => {
    const refreshReports = () => {
      fetchUserReports();
    };

    onCommentAdded(refreshReports);
    onCommentRemoved(refreshReports);
    onReportUpdated(refreshReports);
    onReportDeleted(refreshReports);

    return () => {
      offCommentAdded();
      offCommentRemoved();
      offReportUpdated();
      offReportDeleted();
    };
  }, [fetchUserReports, onCommentAdded, onCommentRemoved, onReportUpdated, onReportDeleted, offCommentAdded, offCommentRemoved, offReportUpdated, offReportDeleted]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-50">
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">My Reports</h3>
            <p className="text-xs text-slate-500">Track your submitted issues</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {reports.length} total
          </span>
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchUserReports()}
            className="flex items-center gap-1 rounded-lg bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
            title="Retry fetching reports"
          >
            <RotateCcw size={12} />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="text-xs font-medium text-slate-500">Loading your reports...</div>
        </div>
      ) : reports.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <AlertCircle size={28} className="text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No reports yet</p>
          <p className="mt-1 text-xs text-slate-500">Submit your first report to see it here.</p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 max-h-[45vh] overflow-y-auto px-4 py-4">
          {/* Delete Confirmation */}
          {confirmDeleteId && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3">
              <p className="text-xs font-medium text-rose-800">Delete this report?</p>
              <p className="mt-0.5 text-[11px] text-rose-600">This action cannot be undone.</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={confirmDelete}
                  disabled={!!deletingId}
                  className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {deletingId ? "Deleting..." : "Delete"}
                </button>
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  disabled={!!deletingId}
                  className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 border border-slate-200 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          <div className="space-y-4">
            {reports.map((report) => (
              <UserReportCard
                key={report.id}
                report={report}
                unreadCount={getUnreadReplyCount(report)}
                onSelect={() => handleSelectReport(report)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
