import { useEffect, useState } from 'react';
import { useReportSocket } from '@/hooks/useReportSocket';
import { useAuth } from '@/hooks/useAuth';

/**
 * Example: Reports List Component with Real-time Updates
 * 
 * This component demonstrates:
 * - Joining reports list room
 * - Listening for new reports
 * - Listening for report status changes
 * - Listening for report deletions
 */
export function ReportsListExample() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  // Get user info from auth context
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const userRole = user?.role || 'user';

  // Setup Socket.IO connection and listeners
  const {
    isConnected,
    onNewReport,
    onReportStatusChanged,
    onReportDeleted,
    offNewReport,
    offReportStatusChanged,
    offReportDeleted,
  } = useReportSocket(null, userId, userRole);

  useEffect(() => {
    // Update connection status display
    setConnectionStatus(isConnected ? '🟢 Connected' : '🔴 Disconnected');
  }, [isConnected]);

  useEffect(() => {
    // Fetch initial reports
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:3000/api/reports', {
          credentials: 'include',
        });
        const data = await response.json();
        if (data.success) {
          setReports(data.data);
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  useEffect(() => {
    // Listen for new reports
    onNewReport((data) => {
      console.log('📝 New report created:', data);
      if (data.success) {
        setReports((prev) => [data.data, ...prev]);
      }
    });

    // Listen for status changes
    onReportStatusChanged((data) => {
      console.log('🔄 Report status changed:', data);
      if (data.success) {
        setReports((prev) =>
          prev.map((report) =>
            report.id === data.reportId ? data.data : report
          )
        );
      }
    });

    // Listen for report deletions
    onReportDeleted((data) => {
      console.log('🗑️ Report deleted:', data);
      setReports((prev) =>
        prev.filter((report) => report.id !== data.reportId)
      );
    });

    // Cleanup listeners on unmount
    return () => {
      offNewReport();
      offReportStatusChanged();
      offReportDeleted();
    };
  }, [onNewReport, onReportStatusChanged, onReportDeleted, offNewReport, offReportStatusChanged, offReportDeleted]);

  if (loading) {
    return <div>Loading reports...</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reports</h1>
        <span className="text-sm font-medium">{connectionStatus}</span>
      </div>

      {reports.length === 0 ? (
        <p className="text-gray-500">No reports yet.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-lg border border-gray-200 p-4 shadow-sm"
            >
              <h3 className="text-lg font-semibold">{report.title}</h3>
              <p className="mt-2 text-gray-600">{report.description}</p>
              <div className="mt-3 flex items-center gap-4">
                <span className="inline-block rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
                  {report.category}
                </span>
                <span className="inline-block rounded bg-gray-100 px-3 py-1 text-sm">
                  {report.status}
                </span>
                <span className="text-sm text-gray-500">By {report.user.fullname}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReportsListExample;
