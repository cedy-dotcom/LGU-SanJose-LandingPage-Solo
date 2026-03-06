import Dashboard from "./Dashboard";
import { Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-base-200">

      {/* Sidebar */}
      <Dashboard isOpen={true} />

      {/* Right Content */}
      <div className="flex-1 p-6">
        <Outlet />
      </div>

    </div>
  );
};

export default AdminLayout;