import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';

const Navbar = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <header className="navbar">
      <div className="nav-content">
        <NavLink to="/" className="brand">
          IROR
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
          {role === 'user' && (
            <NavLink to="/dashboard" className={linkClass}>
              My Trips
            </NavLink>
          )}
          {role === 'admin' && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
          {user ? (
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-outline">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary">
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

