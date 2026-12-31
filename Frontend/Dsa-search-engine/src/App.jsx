
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login/Login";
import Dashboard from "./components/Dashboard/Dashboard";
import Sheets from "./components/Sheet/Sheet";

import { ToastContainer } from "react-toastify";

// Check authentication
const isAuthenticated = () => {
    return Boolean(localStorage.getItem("token"));
};

// Protected Route
const ProtectedRoute = ({ children }) => {
    return isAuthenticated()
        ? children
        : <Navigate to="/login" replace />;
};

// Public Route
const PublicRoute = ({ children }) => {
    return isAuthenticated()
        ? <Navigate to="/" replace />
        : children;
};

function App() {
    return (
        <>
            <ToastContainer
                position="top-center"
                autoClose={1500}
            />

            <Routes>

                {/* Login */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                {/* Dashboard */}
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Sheets */}
                <Route
                    path="/sheet"
                    element={
                        <ProtectedRoute>
                            <Sheets />
                        </ProtectedRoute>
                    }
                />

                {/* Unknown routes */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </>
    );
}

export default App;
