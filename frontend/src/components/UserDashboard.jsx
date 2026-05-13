import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaHome } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";

export default function UserDashboard() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Check if user is logged in
    if (!loading && !isAuthenticated) {
      navigate("/Login");
    }
  }, [isAuthenticated, loading, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/?openChat=true");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                <FaUser className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Welcome, {user?.fullname || 'User'}!</h1>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition text-left"
              >
                <FaHome className="w-5 h-5 text-blue-600" />
                <span className="text-gray-800 font-medium">Go to Home</span>
              </button>
              <button
                onClick={() => navigate("/")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition text-left"
              >
                <span className="text-2xl">📋</span>
                <span className="text-gray-800 font-medium">Submit a Report</span>
              </button>
              <button
                onClick={() => navigate("/")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition text-left"
              >
                <span className="text-2xl">📊</span>
                <span className="text-gray-800 font-medium">View My Reports</span>
              </button>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Account Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600">Full Name</label>
                <p className="text-lg text-gray-800 mt-1">{fullname}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">Account Status</label>
                <p className="text-lg text-green-600 mt-1 font-medium">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
          <p className="text-gray-600">No recent activity. Start by submitting a report!</p>
        </div>
      </div>
    </div>
  );
}
