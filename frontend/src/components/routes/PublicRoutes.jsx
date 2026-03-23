import { Navigate } from "react-router-dom";
import { useCheckAuth } from "../Hooks/useAuth";

const PublicRoute = ({ children }) => {
  const { data, isLoading } = useCheckAuth();

  if (isLoading) return <div>Loading...</div>;

  if (data) {
    return <Navigate to="/dashboard/homepage" replace />;
  }

  return children;
};

export default PublicRoute;