import { Spin } from "antd";
import { useAuth } from "./authcontext";
import { Navigate } from "react-router";

function RequireAuth({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();

    if (loading) return <Spin size="large" />;   // Ant Design spinner
    if (!user) return <Navigate to="/login" replace />;

    return children;
}

export default RequireAuth