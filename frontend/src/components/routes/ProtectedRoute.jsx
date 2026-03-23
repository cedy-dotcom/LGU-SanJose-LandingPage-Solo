import { Navigate } from "react-router-dom";
import { useCheckAuth } from "../Hooks/useAuth";

const ProtectedRoute = ({ children }) => {
  const { data, isLoading, isError } = useCheckAuth();

  if (isLoading) return <div>Loading...</div>;

  if (isError || !data) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;