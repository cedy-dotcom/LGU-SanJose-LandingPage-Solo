import { useEffect, useState } from 'react';
import { useReportSocket } from '@/hooks/useReportSocket';

/**
 * Example: Report Detail Component with Real-time Comments
 * 
 * This component demonstrates:
 * - Joining a specific report room
 * - Listening for report updates
 * - Listening for new comments in real-time
 * - Listening for comment deletions
 */
export function ReportDetailExample({ reportId }) {
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  // Get user info from localStorage/auth context
  const userId = localStorage.getItem('userId') || 'guest';
  const userRole = localStorage.getItem('userRole') || 'user';
  const token = localStorage.getItem('token') || '';

  // Setup Socket.IO connection and listeners
  const {
    isConnected,
    onReportUpdated,
    onCommentAdded,
    onCommentRemoved,
    offReportUpdated,
    offCommentAdded,
    offCommentRemoved,
  } = useReportSocket(reportId, userId, userRole);

  useEffect(() => {
    // Update connection status display
    setConnectionStatus(isConnected ? '🟢 Connected' : '🔴 Disconnected');
  }, [isConnected]);

  useEffect(() => {
    // Fetch initial report and comments
    const fetchReportData = async () => {
      try {
        setLoading(true);
        const [reportRes, commentsRes] = await Promise.all([
          fetch(`http://localhost:3000/api/reports/${reportId}`, {
            credentials: 'include',
          }),
          fetch(`http://localhost:3000/api/reports/${reportId}/comments`, {
            credentials: 'include',
          }),
        ]);

        const reportData = await reportRes.json();
        const commentsData = await commentsRes.json();

        if (reportData.success) {
          setReport(reportData.data);
        }
        if (commentsData.success) {
          setComments(commentsData.data);
        }
      } catch (error) {
        console.error('Error fetching report data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [reportId]);

  useEffect(() => {
    // Listen for report updates
    onReportUpdated((data) => {
      console.log('📝 Report updated:', data);
      if (data.success) {
        setReport(data.data);
      }
    });

    // Listen for new comments
    onCommentAdded((data) => {
      console.log('💬 New comment added:', data);
      if (data.success) {
        setComments((prev) => [data.data, ...prev]);
      }
    });

    // Listen for comment deletions
    onCommentRemoved((data) => {
      console.log('🗑️ Comment deleted:', data);
      setComments((prev) =>
        prev.filter((comment) => comment.id !== data.commentId)
      );
    });

    // Cleanup listeners on unmount
    return () => {
      offReportUpdated();
      offCommentAdded();
      offCommentRemoved();
    };
  }, [onReportUpdated, onCommentAdded, onCommentRemoved, offReportUpdated, offCommentAdded, offCommentRemoved]);

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!newComment.trim() || !token) {
      alert('Please log in and enter a comment');
      return;
    }

    try {
      setIsPosting(true);
      const response = await fetch(
        `http://localhost:3000/api/reports/${reportId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          credentials: 'include',
          body: JSON.stringify({ message: newComment }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setNewComment('');
        // Socket event will update comments automatically
      } else {
        alert('Failed to post comment: ' + data.message);
      }
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Error posting comment');
    } finally {
      setIsPosting(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading report...</div>;
  }

  if (!report) {
    return <div className="p-6">Report not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Connection Status */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{report.title}</h1>
        <span className="text-sm font-medium">{connectionStatus}</span>
      </div>

      {/* Report Details */}
      <div className="mb-6 rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="mb-4 flex gap-3">
          <span className="inline-block rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
            {report.category}
          </span>
          <span
            className={`inline-block rounded px-3 py-1 text-sm font-medium ${
              report.status === 'RESOLVED'
                ? 'bg-green-100 text-green-800'
                : report.status === 'IN_PROGRESS'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
            }`}
          >
            {report.status}
          </span>
        </div>

        <p className="mb-4 text-gray-700">{report.description}</p>

        {report.photo && (
          <img
            src={`http://localhost:3000${report.photo}`}
            alt="Report"
            className="mb-4 max-w-full rounded"
          />
        )}

        <div className="text-sm text-gray-500">
          <p>By {report.user.fullName || report.user.username}</p>
          <p>Created: {new Date(report.createdAt).toLocaleString()}</p>
          {report.updatedAt !== report.createdAt && (
            <p>Updated: {new Date(report.updatedAt).toLocaleString()}</p>
          )}
        </div>
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        <h2 className="mb-4 text-2xl font-bold">
          Comments ({comments.length})
        </h2>

        {/* Add Comment Form */}
        {token && (
          <form onSubmit={handleAddComment} className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full rounded border border-gray-300 p-3 resize-none"
              rows="3"
              disabled={isPosting}
            />
            <button
              type="submit"
              disabled={isPosting || !newComment.trim()}
              className="mt-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400"
            >
              {isPosting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        )}

        {/* Comments List */}
        {comments.length === 0 ? (
          <p className="text-gray-500">No comments yet.</p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-lg border border-gray-200 p-4"
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-semibold">{(comment.user && comment.user.username) || (comment.admin && comment.admin.username) || 'Unknown'}</span>
                  {comment.isAdmin && (
                    <span className="inline-block rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
                      Admin
                    </span>
                  )}
                </div>
                <p className="mb-2 text-gray-700">{comment.message}</p>
                <p className="text-xs text-gray-500">
                  {new Date(comment.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportDetailExample;
