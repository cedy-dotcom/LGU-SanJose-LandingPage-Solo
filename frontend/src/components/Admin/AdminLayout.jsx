
import Dashboard from "./Dashboard";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="bg-base-200 min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-base-300 shadow-md z-40 flex items-center justify-between px-4 py-3 h-16">
        <button
          onClick={toggleSidebar}
          className="btn btn-ghost btn-sm btn-circle"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <X className="size-6" />
          ) : (
            <Menu className="size-6" />
          )}
        </button>
        <h1 className="text-xl font-bold text-primary">Admin Panel</h1>
        <div className="w-10" />
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden pointer-events-auto"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <div className="fixed left-0 top-16 lg:top-0 h-[calc(100vh-4rem)] lg:h-screen z-50">
        <Dashboard isOpen={sidebarOpen} onClose={closeSidebar} />
      </div>

      {/* Right Content */}
      <div className="w-full mt-16 lg:mt-0 lg:ml-80 p-4 sm:p-6 min-h-[calc(100vh-4rem)] lg:min-h-screen overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;