import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🌳</span>
          <span className="brand-text">Tree Plantation Tracker</span>
        </Link>
        
        <div className="navbar-menu">
          <Link 
            to="/" 
            className={`navbar-link ${isActive('/') ? 'active' : ''}`}
          >
            Home
          </Link>
          <Link 
            to="/about" 
            className={`navbar-link ${isActive('/about') ? 'active' : ''}`}
          >
            About
          </Link>
          <Link 
            to="/contact" 
            className={`navbar-link ${isActive('/contact') ? 'active' : ''}`}
          >
            Contact Us
          </Link>
          {user ? (
            <>
              <Link 
                to="/donate" 
                className={`navbar-link ${isActive('/donate') ? 'active' : ''}`}
              >
                Donation
              </Link>
              <Link 
                to="/blog" 
                className={`navbar-link ${isActive('/blog') ? 'active' : ''}`}
              >
                Blog
              </Link>
              <Link 
                to="/dashboard" 
                className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link 
                to="/profile" 
                className="navbar-link profile-link"
              >
                <span className="profile-icon-small">
                  {user?.firstname?.[0]?.toUpperCase()}{user?.lastname?.[0]?.toUpperCase()}
                </span>
              </Link>
              <button onClick={logout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/donate" 
                className={`navbar-link ${isActive('/donate') ? 'active' : ''}`}
              >
                Donation
              </Link>
              <Link 
                to="/blog" 
                className={`navbar-link ${isActive('/blog') ? 'active' : ''}`}
              >
                Blog
              </Link>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

