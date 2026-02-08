import { Link } from 'react-router-dom';
import { useState } from 'react';
import './Footer.css';

const Footer = () => {
  const [query, setQuery] = useState('');
  const [querySubmitted, setQuerySubmitted] = useState(false);

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    console.log('Query submitted:', query);
    setQuerySubmitted(true);
    setQuery('');
    setTimeout(() => setQuerySubmitted(false), 3000);
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Tree Plantation Tracker</h3>
          <p>Connecting communities for a greener future</p>
        </div>
        <div className="footer-section">
          <h4>Navigation</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/donate">Donation</Link></li>
            <li><Link to="/blog">Blog</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Contact Details</h4>
          <p>
            <strong>Email:</strong><br />
            <a href="mailto:abhay8105806999@gmail.com" className="footer-email">
              abhay8105806999@gmail.com
            </a>
          </p>
          <div className="social-links">
            <a href="#" aria-label="Facebook">📘</a>
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="Instagram">📷</a>
          </div>
        </div>
        <div className="footer-section footer-query">
          <h4>Send Your Query</h4>
          <form onSubmit={handleQuerySubmit} className="footer-query-form">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your query or message..."
              rows="3"
              required
              className="footer-query-input"
            />
            {querySubmitted && (
              <div className="query-success">✓ Query submitted successfully!</div>
            )}
            <button type="submit" className="btn btn-primary btn-sm">
              Send Query
            </button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 Tree Plantation Tracker. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

