import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav>
      <strong>TTS App</strong>
      {user ? (
        <>
          <Link to="/">Convert</Link>
          <Link to="/history">My History</Link>
          <span className="spacer" />
          <span>{user.name}</span>
          <button className="secondary" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <span className="spacer" />
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}
