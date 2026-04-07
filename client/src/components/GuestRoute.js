import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute({ children }) {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return <div className="page-center">Загрузка...</div>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}