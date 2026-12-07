import ManageCandidates from "./pages/ManageCandidates";
import CreateElection from "./pages/CreateElection";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useEffect, useState } from "react";
import Elections from "./pages/Elections";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Results from "./pages/Results";
import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import ManageUsers from "./pages/ManageUsers";

import "./App.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        Vote<span>Secure</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink
          to={
            JSON.parse(localStorage.getItem("user") || "null")?.role === "admin"
              ? "/admin"
              : "/dashboard"
          }
        >
          Dashboard
        </NavLink>
        <NavLink to="/elections">Elections</NavLink>
        <NavLink to="/results">Results</NavLink>
      </div>

      <div className="nav-actions">
        {isLoggedIn ? (
          <button className="nav-button" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="nav-login">Login</Link>
            <Link to="/register" className="nav-register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div className="app home-page">
      <div className="hero-section">
        <p className="hero-label">SECURE • SIMPLE • TRANSPARENT</p>

        <h1>
          Your Vote.
          <br />
          Your Voice.
          <br />
          <span>Your Future.</span>
        </h1>

        <p className="hero-description">
          Welcome to our Online Voting Platform.
          Participate in elections through a simple and secure
          digital voting experience.
        </p>

        <div className="hero-buttons">
          <Link to="/login" className="hero-primary">
            Get Started
          </Link>

          <Link to="/register" className="hero-secondary">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
function HomeRedirect() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (token && user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (token && user?.role === "voter") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Home />;
}
function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/elections"
          element={
            <ProtectedRoute>
              <Elections />
            </ProtectedRoute>
          }
        />

        <Route
          path="/results"
          element={
            <ProtectedRoute>
              <Results />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/elections"
          element={
            <AdminRoute>
              <CreateElection />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/candidates"
          element={
            <AdminRoute>
              <ManageCandidates />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <ManageUsers />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
