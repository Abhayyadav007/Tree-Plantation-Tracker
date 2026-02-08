import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useRef } from 'react';
import api from '../utils/api';
import './Dashboard.css';

const LeaderDashboard = () => {
  const { user, logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    treeType: '',
    plantingDate: '',
    maxParticipants: '',
  });
  const [error, setError] = useState('');

  // Configure Leaflet default icon paths (works with Vite)
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  });

  const mapRef = useRef(null);

  // Create custom tree pin icon
  const treeIcon = L.divIcon({
    html: `<div style="display: flex; align-items: center; justify-content: center; width: 40px; height: 50px;">
      <svg viewBox="0 0 24 32" width="32" height="42" xmlns="http://www.w3.org/2000/svg">
        <!-- Pin shape -->
        <path d="M12 2C6.48 2 2 6.48 2 12c0 7 10 18 10 18s10-11 10-18c0-5.52-4.48-10-10-10z" fill="#22c55e" stroke="#16a34a" stroke-width="0.5"/>
        <!-- Tree symbol inside pin -->
        <text x="12" y="14" text-anchor="middle" font-size="12" fill="white" font-weight="bold">🌳</text>
      </svg>
    </div>`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42],
    className: 'tree-pin-icon',
  });

  useEffect(() => {
    // initialize map once when component mounts
    if (!mapRef.current) {
      mapRef.current = L.map('leader-map', { scrollWheelZoom: true }).setView([20.5937, 78.9629], 5);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
    }

    // remove existing markers layer if present
    if (mapRef.current._eventMarkers) {
      mapRef.current.removeLayer(mapRef.current._eventMarkers);
    }

    const markersGroup = L.layerGroup();
    events.forEach((ev) => {
      const coords = parseCoords(ev.location);
      if (!coords) return;
      const marker = L.marker(coords, { icon: treeIcon }).bindPopup(
        `<strong>${(ev.title || '').replace(/"/g, '')}</strong><div>${(ev.description || '').replace(/"/g, '')}</div><div>${new Date(ev.plantingDate).toLocaleString()}</div>`
      );
      markersGroup.addLayer(marker);
    });

    markersGroup.addTo(mapRef.current);
    mapRef.current._eventMarkers = markersGroup;

    return () => {
      // cleanup markers when component unmounts
      if (mapRef.current && mapRef.current._eventMarkers) {
        mapRef.current.removeLayer(mapRef.current._eventMarkers);
      }
    };
  }, [events]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data.events);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/events/create', {
        ...formData,
        maxParticipants: formData.maxParticipants || null,
      });
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        location: '',
        treeType: '',
        plantingDate: '',
        maxParticipants: '',
      });
      fetchEvents();
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating event');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/events/${id}`);
        fetchEvents();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting event');
      }
    }
  };

  const parseCoords = (loc) => {
    if (!loc) return null;
    const parts = String(loc).split(',').map((s) => s.trim());
    if (parts.length === 2) {
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }
    return null;
  };

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Community Leader Dashboard</h1>
          <div className="header-actions">
            <span>Welcome, {user?.firstname}!</span>
            {user?.communityLeaderType && (
              <span className="community-type-badge">{user.communityLeaderType}</span>
            )}
            <Link to="/profile" className="profile-icon-link" title="View Profile" aria-label="View Profile">
              <div className="profile-icon">
                {user?.firstname?.[0]?.toUpperCase()}{user?.lastname?.[0]?.toUpperCase()}
              </div>
            </Link>
            <button onClick={logout} className="btn btn-secondary" aria-label="Logout">Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="dashboard-actions">
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" aria-label={showForm ? 'Cancel event creation' : 'Create new event'}>
            {showForm ? 'Cancel' : 'Create New Event'}
          </button>
        </div>

        {showForm && (
          <div className="event-form-card">
            <h2>Create Tree Planting Event</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="event-title">Event Title</label>
                  <input
                    id="event-title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    aria-label="Event title"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="event-location">Location</label>
                  <input
                    id="event-location"
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    aria-label="Event location"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="tree-type">Tree Type</label>
                  <input
                    id="tree-type"
                    type="text"
                    name="treeType"
                    value={formData.treeType}
                    onChange={handleChange}
                    placeholder="e.g., Oak, Pine, Maple"
                    required
                    aria-label="Tree type"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="planting-date">Planting Date</label>
                  <input
                    id="planting-date"
                    type="datetime-local"
                    name="plantingDate"
                    value={formData.plantingDate}
                    onChange={handleChange}
                    required
                    aria-label="Planting date and time"
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="event-description">Description</label>
                <textarea
                  id="event-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  required
                  aria-label="Event description"
                />
              </div>
              <div className="form-group">
                <label htmlFor="max-participants">Max Participants (Optional)</label>
                <input
                  id="max-participants"
                  type="number"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  min="1"
                  aria-label="Maximum participants"
                />
              </div>
              <button type="submit" className="btn btn-primary">Create Event</button>
            </form>
          </div>
        )}

        <div className="map-section">
          <h2>Map</h2>
          <div className="map-wrapper">
            <div id="leader-map" className="map-container" />
          </div>
        </div>

        <div className="events-section">
          <h2>My Events</h2>
          {loading ? (
            <p>Loading events...</p>
          ) : events.length === 0 ? (
            <p>No events created yet.</p>
          ) : (
            <div className="events-grid">
              {events
                .filter((event) => String(event.organizerId) === String(user?.id))
                .map((event) => (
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
                        <strong>Status:</strong> <span className={`status-badge status-${event.status}`}>{event.status}</span>
                      </div>
                      {event.maxParticipants && (
                        <div className="event-detail-item">
                          <strong>Participants:</strong> <span>{event.currentParticipants}/{event.maxParticipants}</span>
                        </div>
                      )}
                    </div>
                    <div className="event-card-actions">
                      <button
                        onClick={() => handleDelete(event._id)}
                        className="btn btn-danger"
                        aria-label={`Delete event: ${event.title}`}
                      >
                        Delete Event
                      </button>
                    </div>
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

export default LeaderDashboard;

