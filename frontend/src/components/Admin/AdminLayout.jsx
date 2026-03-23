
import Dashboard from "./Dashboard";
import { Outlet} from "react-router-dom";

const AdminLayout = () => {
 
  return (
    <div className="bg-base-200 min-h-screen">

  
      

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64">
        <Dashboard isOpen={true} />
      </div>

      {/* Right Content */}
      <div className="ml-80 p-6 min-h-screen overflow-y-auto">
        <Outlet />
      </div>

    </div>
  );
};

export default AdminLayout;