

import { useState, useEffect, useMemo } from 'react';
import { useReportsPaginated, useUpdateReportStatus, useDeleteReport, useAddComment } from '../../hooks/useReports';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, Trash2, MessageCircle, X, Filter, Eye, Send, Clock as ClockIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useReportSocket } from '../../hooks/useReportSocket';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { getImageUrl } from '../../lib/imagehelper';
const Reports = () => {
  const queryClient = useQueryClient();
  const { user, isAdmin: currentUserIsAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [notification, setNotification] = useState('');
  const [notificationType, setNotificationType] = useState('success');

  const { data: reportsData, isLoading, isError } = useReportsPaginated(page, limit, statusFilter, categoryFilter);
  const updateStatusMutation = useUpdateReportStatus();
  const deleteMutation = useDeleteReport();
  const addCommentMutation = useAddComment('admin');
  const reports = useMemo(() => reportsData?.data || [], [reportsData?.data]);
  const pagination = reportsData?.pagination || {};
  const selectedReport = reports.find(r => r.id === selectedReportId);
  // Socket logic for real-time updates
  const { onCommentAdded, onCommentRemoved, onReportUpdated } = useReportSocket(selectedReportId, user?.id, 'admin');



  // Handle socket events
  useEffect(() => {
    onCommentAdded((data) => {
      const comment = data?.data;
      const reportId = comment?.reportId;
      const report = reports.find(r => r.id === reportId);
      if (report) {
        queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
        if (selectedReportId === reportId) {
          queryClient.setQueriesData({ queryKey: ['reportsPaginated'] }, (oldData) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              data: oldData.data.map((currentReport) => {
                if (currentReport.id !== reportId) return currentReport;
                const exists = currentReport.comments?.some((existingComment) => existingComment.id === comment.id);
                if (exists) return currentReport;
                return {
                  ...currentReport,
                  comments: [...(currentReport.comments || []), comment],
                };
              }),
            };
          });
        }
      }
    });

    onCommentRemoved((data) => {
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
      queryClient.setQueriesData({ queryKey: ['reportsPaginated'] }, (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: oldData.data.map(report => {
            if (report.id === selectedReportId) {
              return {
                ...report,
                comments: report.comments?.filter(c => c.id !== data.commentId)
              };
            }
            return report;
          })
        };
      });
    });

    onReportUpdated((data) => {
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
      queryClient.setQueriesData({ queryKey: ['reportsPaginated'] }, (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: oldData.data.map(report => {
            if (report.id === data.data.id) {
              return { ...report, ...data.data };
            }
            return report;
          })
        };
      });
    });
  }, [selectedReportId, onCommentAdded, onCommentRemoved, onReportUpdated, queryClient, reports]);

  const showNotification = (message, type = 'success') => {
    setNotification(message);
    setNotificationType(type);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleStatusUpdate = async (reportId, newStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ reportId, status: newStatus });
      showNotification('Report status updated successfully');
    } catch (error) {
      showNotification('Failed to update status', 'error');
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await deleteMutation.mutateAsync(reportId);
        showNotification('Report deleted successfully');
      } catch (error) {
        showNotification('Failed to delete report', 'error');
        console.error('Error deleting report:', error);
      }
    }
  };

  const handleAddComment = async (reportId) => {
    if (!newComment.trim()) {
      showNotification('Comment cannot be empty', 'error');
      return;
    }

    try {
      await addCommentMutation.mutateAsync({ reportId, message: newComment });
      setNewComment('');
      showNotification('Comment added successfully');
    } catch (error) {
      showNotification('Failed to add comment', 'error');
      console.error('Error adding comment:', error);
    }
  };

  const toggleExpandReport = (reportId) => {
    const isOpening = selectedReportId !== reportId;
    setSelectedReportId(isOpening ? reportId : null);
    // Mark comments as read when opening report
    if (isOpening) {
      localStorage.setItem(`report-last-seen-admin:${reportId}`, new Date().toISOString());
    }
  };

  // Count unread comments for a report
  const getUnreadCount = (report) => {
    const lastSeen = localStorage.getItem(`report-last-seen-admin:${report.id}`);
    const lastSeenTime = lastSeen ? new Date(lastSeen).getTime() : 0;
    return (report.comments || []).filter((comment) => {
      const isAdminComment = Boolean(comment.admin) || Boolean(comment.isAdmin) || Boolean(comment.adminId);
      return !isAdminComment && new Date(comment.createdAt).getTime() > lastSeenTime;
    }).length;
  };

  // Auto-scroll to bottom on new comments
  useEffect(() => {
    if (selectedReportId) {
      const chatContainer = document.getElementById('admin-chat-container');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }
  }, [selectedReportId, reportsData]);

  const handleImageError = (e) => {
    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"%3E%3Crect x="3" y="3" width="18" height="18" rx="2" ry="2"/%3E%3Ccircle cx="8.5" cy="8.5" r="1.5"/%3E%3Cpolyline points="21 15 16 10 5 21"/%3E%3C/svg%3E';
  };

  const getCategoryBgColor = (category) => {
    switch (category) {
      case 'INFRASTRUCTURE':
        return 'bg-primary/10 text-primary';
      case 'UTILITIES':
        return 'bg-blue-100 text-blue-700';
      case 'SANITATION':
        return 'bg-purple-100 text-purple-700';
      case 'PUBLIC_SAFETY':
        return 'bg-red-100 text-red-700';
      case 'HUMAN_SERVICES':
        return 'bg-cyan-100 text-cyan-700';
      case 'ENVIRONMENT':
        return 'bg-green-100 text-green-700';
      case 'TRANSPORTATION':
        return 'bg-amber-100 text-amber-700';
      case 'GOVERNMENT_SERVICES':
        return 'bg-indigo-100 text-indigo-700';
      case 'EMERGENCY':
        return 'bg-rose-100 text-rose-700';
      case 'OTHER':
        return 'bg-slate-100 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="alert alert-error">
        <span>Failed to load reports</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-block">
          <h1 className="text-4xl font-bold bg-linear-to-r from-primary to-blue-600 bg-clip-text text-transparent mb-2">
            Reports Management
          </h1>
          <p className="text-muted-foreground">Track and manage citizen reports</p>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div
          className={`mb-6 p-4 rounded-lg border ${
            notificationType === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notification}
        </div>
      )}

      {/* Filters Card */}
      <div className="mb-6 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Filters & Options</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                value={statusFilter || ''}
                onChange={(e) => {
                  setStatusFilter(e.target.value || null);
                  setPage(1);
                }}
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category
              </label>
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                value={categoryFilter || ''}
                onChange={(e) => {
                  setCategoryFilter(e.target.value || null);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                <option value="INFRASTRUCTURE">Infrastructure</option>
                <option value="UTILITIES">Utilities</option>
                <option value="SANITATION">Sanitation</option>
                <option value="PUBLIC_SAFETY">Public Safety</option>
                <option value="HUMAN_SERVICES">Human Services</option>
                <option value="ENVIRONMENT">Environment</option>
                <option value="TRANSPORTATION">Transportation</option>
                <option value="GOVERNMENT_SERVICES">Government Services</option>
                <option value="EMERGENCY">Emergency</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Items Per Page
              </label>
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                value={limit}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value));
                  setPage(1);
                }}
              >
                <option value={5}>5 Items</option>
                <option value={10}>10 Items</option>
                <option value={20}>20 Items</option>
                <option value={50}>50 Items</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-muted-foreground">Total Reports</p>
          <p className="text-3xl font-bold text-primary mt-2">{pagination.total || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-muted-foreground">Pending</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{reportsData?.statusCounts?.PENDING || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-muted-foreground">In Progress</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{reportsData?.statusCounts?.IN_PROGRESS || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-muted-foreground">Resolved</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{reportsData?.statusCounts?.RESOLVED || 0}</p>
        </div>
      </div>

      {/* Reports Table */}
      {reports.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
          <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No reports found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-linear-to-r from-slate-100 to-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Title</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Reporter</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Category</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Date</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reports.map((report, idx) => (
                  <tr key={report.id} className={`hover:bg-slate-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="text-primary font-semibold hover:underline text-sm"
                          onClick={() => toggleExpandReport(report.id)}
                        >
                          {report.title}
                        </button>
                        {getUnreadCount(report) > 0 && (
                          <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                            {getUnreadCount(report)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">{report.user.fullname}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getCategoryBgColor(report.category)}`}>
                        {report.category.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        className="px-3 py-1 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                        value={report.status}
                        onChange={(e) => handleStatusUpdate(report.id, e.target.value)}
                        disabled={updateStatusMutation.isPending}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleExpandReport(report.id)}
                          className="gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(report.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {selectedReportId && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => toggleExpandReport(selectedReportId)}
          />

          {/* Modal Content */}
          <div className="relative z-50 bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl max-h-[90vh] overflow-y-auto w-full mx-4">
            {/* Header */}
            <div className="sticky top-0 z-10 flex justify-between items-start p-6 border-b border-slate-200 bg-white">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedReport.title}</h2>
                <p className="text-sm text-slate-500 mt-1">
                  By <span className="font-semibold">{selectedReport.user.username}</span> • {formatDistanceToNow(new Date(selectedReport.createdAt), { addSuffix: true })}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => toggleExpandReport(selectedReportId)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Category & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Category</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-2 ${getCategoryBgColor(selectedReport.category)}`}>
                    {selectedReport.category.replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Status</p>
                  <select
                    className="mt-2 px-3 py-1 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    value={selectedReport.status}
                    onChange={(e) => handleStatusUpdate(selectedReport.id, e.target.value)}
                    disabled={updateStatusMutation.isPending}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
                <p className="text-slate-700 leading-relaxed">{selectedReport.description}</p>
              </div>

              {/* Photos */}
              {selectedReport.photos && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Photos</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(() => {
                      try {
                        const photoPaths = JSON.parse(selectedReport.photos);
                        return photoPaths.map((photoPath, index) => (
                          <img
                            key={index}
                            src={getImageUrl(photoPath)}
                            alt={`${selectedReport.title} - Photo ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg shadow-md"
                            onError={handleImageError}
                            loading="lazy"
                          />
                        ));
                      } catch {
                        return <p className="text-sm text-slate-500">Invalid photo data</p>;
                      }
                    })()}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  Comments ({selectedReport.comments.length})
                </h3>

                {/* Existing Comments - Chat Style */}
                <div 
                  className="space-y-4 mb-6 max-h-100 overflow-y-auto px-2 py-4 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col scroll-smooth"
                  id="admin-chat-container"
                >
                  {selectedReport.comments.length === 0 ? (
                    <div className="flex flex-col items-center py-8 text-center">
                      <MessageCircle className="w-12 h-12 text-slate-200 mb-2" />
                      <p className="text-sm text-slate-400">No comments yet</p>
                    </div>
                  ) : (
                    [...selectedReport.comments]
                      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                      .map((comment) => {
                        // Determine ownership: own when current user's id matches comment.userId or comment.admin.id
                        const isCommentAdmin = Boolean(comment.admin) || Boolean(comment.isAdmin) || Boolean(comment.adminId);
                        let isOwnComment = false;
                        if (isCommentAdmin) {
                          isOwnComment =
                            currentUserIsAdmin &&
                            ((comment.admin && comment.admin.id === user?.id) || comment.adminId === user?.id);
                        } else {
                          isOwnComment = (comment.user && comment.user.id === user?.id) || comment.userId === user?.id;
                        }

                        console.debug('ADMIN_COMMENT_DEBUG', {
                          commentId: comment.id,
                          isAdminFlag: comment.isAdmin,
                          adminObj: comment.admin,
                          adminId: comment.adminId,
                          userObj: comment.user,
                          userId: comment.userId,
                          computed: { isCommentAdmin, isOwnComment },
                          currentUserId: user?.id,
                        });

                        return (
                            <div
                              key={comment.id}
                              className={`flex w-full ${isOwnComment ? "justify-end" : "justify-start"}`}
                            >
                              <div className={`relative group max-w-[85%] ${isOwnComment ? "flex flex-row-reverse items-start gap-2" : "flex items-start gap-2"}`}>
                              <div
                                className={`rounded-2xl px-4 py-2.5 shadow-sm transition-all duration-200 ${
                                  isOwnComment
                                    ? "bg-primary text-white rounded-br-none hover:bg-primary/90"
                                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-none hover:border-primary/30"
                                }`}
                              >
                                <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
                                  {comment.message}
                                </p>
                                <div
                                  className={`flex items-center gap-2 mt-1 ${
                                    isOwnComment ? "justify-end text-primary-foreground/70" : "text-slate-400"
                                  }`}
                                >
                                  <span className="text-[10px] font-medium uppercase tracking-tighter opacity-80">
                                    {isOwnComment ? "Me" : comment.user?.username || "User"}
                                  </span>
                                  <span className="text-[10px]">
                                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              </div>
                              
                            </div>
                          </div>
                        );
                      })
                  )}
                  {/* Anchor for scrolling to bottom */}
                  <div id="chat-bottom-anchor" />
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddComment(selectedReport.id);
                    }}
                    className="flex gap-3"
                  >
                    <div className="flex-1">
                      <textarea
                        placeholder="Write a reply..."
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none h-12 min-h-12 max-h-30"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddComment(selectedReport.id);
                          }
                        }}
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={addCommentMutation.isPending || !newComment.trim()}
                      className="rounded-xl h-12 w-12 flex items-center justify-center p-0"
                    >
                      <Send className="w-5 h-5" />
                    </Button>
                  </form>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex justify-end gap-3 p-6 border-t border-slate-200 bg-white">
              <Button
                variant="outline"
                onClick={() => toggleExpandReport(selectedReportId)}
              >
                Close
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  handleDelete(selectedReport.id);
                  toggleExpandReport(selectedReportId);
                }}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Report
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <Button
            variant="outline"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <div className="flex gap-1 flex-wrap justify-center">
            {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => {
              let pageNum;
              if (pagination.totalPages <= 7) {
                pageNum = i + 1;
              } else if (page <= 4) {
                pageNum = i + 1;
              } else if (page >= pagination.totalPages - 3) {
                pageNum = pagination.totalPages - 6 + i;
              } else {
                pageNum = page - 3 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? 'default' : 'outline'}
                  onClick={() => setPage(pageNum)}
                  size="sm"
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>
          <Button
            variant="outline"
            onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default Reports;