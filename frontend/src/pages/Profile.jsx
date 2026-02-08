import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../utils/api';
import './Profile.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({ totalDonations: 0, donationCount: 0 });
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ firstname: '', lastname: '', email: '', bio: '' });
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    fetchDonationData();
    if (user) {
      setForm({ firstname: user.firstname || '', lastname: user.lastname || '', email: user.email || '', bio: user.bio || '' });
    }
  }, []);

  const fetchDonationData = async () => {
    try {
      const [donationsRes, statsRes] = await Promise.all([
        api.get('/donations/history'),
        api.get('/donations/stats')
      ]);
      setDonations(donationsRes.data.donations);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching donation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => {
    setEditMode(true);
    setForm({ firstname: user.firstname || '', lastname: user.lastname || '', email: user.email || '', bio: user.bio || '' });
  };

  const cancelEdit = () => {
    setEditMode(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const saveProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.put('/users/update', form, { headers: { Authorization: `Bearer ${token}` } });
      // update local user in storage and reload
      const updatedUser = res.data.user;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.location.reload();
    } catch (err) {
      console.error('Error updating profile', err);
      alert(err.response?.data?.message || 'Error updating profile');
    }
  };

  // theme toggle is provided by ThemeContext (toggleTheme)

  return (
    <>
      <Navbar />
      <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          <span>{user?.firstname?.[0]?.toUpperCase()}{user?.lastname?.[0]?.toUpperCase()}</span>
        </div>
        <div className="profile-info">
          {!editMode ? (
            <>
              <h1>{user?.firstname} {user?.lastname}</h1>
              <p className="profile-email">{user?.email}</p>
              {user?.communityLeaderType && (
                <span className="community-type-badge">{user.communityLeaderType}</span>
              )}
              <div className="profile-actions">
                <button className="btn-primary" onClick={startEdit}>Edit Profile</button>
                <button className="btn-secondary" onClick={toggleTheme} style={{ marginLeft: '12px' }}>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</button>
              </div>
            </>
          ) : (
            <div className="edit-form">
              <div className="form-row">
                <input name="firstname" value={form.firstname} onChange={handleChange} placeholder="First name" />
                <input name="lastname" value={form.lastname} onChange={handleChange} placeholder="Last name" />
              </div>
              <div className="form-row">
                <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
              </div>
              <div className="form-row">
                <textarea name="bio" value={form.bio} onChange={handleChange} placeholder="Short bio (optional)" />
              </div>
              <div className="profile-actions">
                <button className="btn-primary" onClick={saveProfile}>Save</button>
                <button className="btn-secondary" onClick={cancelEdit} style={{ marginLeft: '12px' }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>${stats.totalDonations.toFixed(2)}</h3>
            <p>Total Donated</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <h3>{stats.donationCount}</h3>
            <p>Donations Made</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🌳</div>
          <div className="stat-content">
            <h3>{user?.role === 'community_leader' ? 'Leader' : 'Member'}</h3>
            <p>Role</p>
          </div>
        </div>
      </div>

      <div className="donation-history">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Donation History</h2>
          <Link to="/donate" className="btn-donate-link">Make a Donation</Link>
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : donations.length === 0 ? (
          <div className="no-donations">
            <p>No donations yet. Start making a difference!</p>
            <Link to="/donate" className="btn-donate-link" style={{ marginTop: '20px', display: 'inline-block' }}>Make Your First Donation</Link>
          </div>
        ) : (
          <div className="donations-list">
            {donations.map((donation) => (
              <div key={donation._id} className="donation-item">
                <div className="donation-amount">${donation.amount.toFixed(2)}</div>
                <div className="donation-details">
                  <p className="donation-date">{new Date(donation.createdAt).toLocaleDateString()}</p>
                  <p className="donation-method">Payment Method: {donation.paymentMethod}</p>
                </div>
                <div className={`donation-status status-${donation.status}`}>
                  {donation.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    <Footer />
    </>
  );
};

export default Profile;

