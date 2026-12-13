import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <span className="logo">+</span> Carewell
      </Link>
      {user && (
        <div className="nav-right">
          <span className="muted">
            {user.name} · <span className={`role role-${user.role}`}>{user.role}</span>
          </span>
          <button className="btn ghost" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}
