import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../utils/api';
import './Dashboard.css';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: '',
    treeType: '',
    plantingDate: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.location) params.location = filters.location;
      if (filters.treeType) params.treeType = filters.treeType;
      if (filters.plantingDate) params.plantingDate = filters.plantingDate;

      const response = await api.get('/events', { params });
      setEvents(response.data.events);
    } catch (error) {
      setError('Error fetching events');
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleJoinEvent = async (eventId) => {
    try {
      await api.post(`/events/${eventId}/join`);
      alert('Successfully joined the event!');
      fetchEvents();
    } catch (error) {
      alert(error.response?.data?.message || 'Error joining event');
    }
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      treeType: '',
      plantingDate: '',
    });
  };

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
      {/* <header className="dashboard-header"> */}
        {/* <div className="dashboard-header-content">
          <h1>Tree Plantation Events</h1>
          <div className="header-actions">
            <span>Welcome, {user?.firstname}!</span>
            <Link to="/profile" className="profile-icon-link" title="View Profile" aria-label="View Profile">
              <div className="profile-icon">
                {user?.firstname?.[0]?.toUpperCase()}{user?.lastname?.[0]?.toUpperCase()}
              </div>
            </Link>
            <button onClick={logout} className="btn btn-secondary" aria-label="Logout">Logout</button>
          </div>
        </div> */}
      {/* </header> */}

      <div className="dashboard-content">
        <div className="filters-section">
          <h2>Filter Events</h2>
          <div className="filters-grid">
            <div className="filter-group">
              <label htmlFor="filter-location">Location</label>
              <input
                id="filter-location"
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="Enter location"
                aria-label="Filter by location"
              />
            </div>
            <div className="filter-group">
              <label htmlFor="filter-tree-type">Tree Type</label>
              <input
                id="filter-tree-type"
                type="text"
                name="treeType"
                value={filters.treeType}
                onChange={handleFilterChange}
                placeholder="Enter tree type"
                aria-label="Filter by tree type"
              />
            </div>
            <div className="filter-group">
              <label htmlFor="filter-date">Planting Date</label>
              <input
                id="filter-date"
                type="date"
                name="plantingDate"
                value={filters.plantingDate}
                onChange={handleFilterChange}
                aria-label="Filter by planting date"
              />
            </div>
            <div className="filter-actions">
              <button onClick={clearFilters} className="btn btn-secondary" aria-label="Clear all filters">
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="events-section">
          <h2>Available Events</h2>
          {loading ? (
            <p>Loading events...</p>
          ) : events.length === 0 ? (
            <p>No events found. Try adjusting your filters.</p>
          ) : (
            <div className="events-grid">
              {events.map((event) => (
                <div key={event._id} className="event-card">
                  <div className="event-card-image"></div>
                  <div className="event-card-header">
                    <h3>{event.title}</h3>
                  </div>
                  <p className="event-description">{event.description}</p>
                  <div className="event-details">
                    <div className="event-detail-item">
                      <strong>Location:</strong> <span>{event.location}</span>
                    </div>
                    <div className="event-detail-item">
                      <strong>Tree Type:</strong> <span>{event.treeType}</span>
                    </div>
                    <div className="event-detail-item">
                      <strong>Date:</strong> <span>{new Date(event.plantingDate).toLocaleString()}</span>
                    </div>
                    <div className="event-detail-item">
                      <strong>Organizer:</strong> <span>{event.organizerName}</span>
                    </div>
                    <div className="event-detail-item">
                      <strong>Status:</strong> <span className={`status-badge status-${event.status}`}>{event.status}</span>
                    </div>
                    {event.maxParticipants && (
                      <div className="event-detail-item">
                        <strong>Participants:</strong> <span>{event.currentParticipants}/{event.maxParticipants}</span>
                      </div>
                    )}
                  </div>
                  {event.status === 'upcoming' && (
                    <div className="event-card-actions">
                      <button
                        onClick={() => handleJoinEvent(event._id)}
                        className="btn btn-primary"
                        disabled={event.maxParticipants && event.currentParticipants >= event.maxParticipants}
                      >
                        {event.maxParticipants && event.currentParticipants >= event.maxParticipants
                          ? 'Event Full'
                          : 'Join Event'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
    </>
  );
};

export default UserDashboard;

