import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-code-slash me-2"></i>Web Tech Studio
        </Link>
        <div className="d-flex align-items-center gap-3">
          {user && (
            <>
              <span className="text-white">
                <i className="bi bi-person-circle me-1"></i>
                {user.full_name || user.username}
              </span>
              <button
                className="btn btn-outline-light btn-sm"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1"></i>Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
