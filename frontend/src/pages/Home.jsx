import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Home.css';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const Home = () => {
  const { user } = useAuth();

  const mapRef = useRef(null);

  useEffect(() => {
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

    // Initialize map if not already initialized
    if (!mapRef.current) {
      const el = document.getElementById('home-map');
      if (!el) return;

      mapRef.current = L.map('home-map', { scrollWheelZoom: true }).setView([20.5937, 78.9629], 5);

      // Add OpenStreetMap tiles (free, no API key needed)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);

      // Add sample tree planting event markers with custom icon
      const sampleEvents = [
        { lat: 28.7041, lng: 77.1025, title: 'Delhi Green Initiative', desc: 'Urban tree planting' },
        { lat: 19.0760, lng: 72.8777, title: 'Mumbai Forest Drive', desc: 'Coastal reforestation' },
        { lat: 13.0827, lng: 80.2707, title: 'Chennai Greening Project', desc: 'Community planting' },
        { lat: 23.1815, lng: 79.9864, title: 'Bhopal Plant-a-Thon', desc: 'Large scale event' },
        { lat: 31.5204, lng: 74.3587, title: 'Lahore Tree Festival', desc: 'Regional initiative' },
      ];

      sampleEvents.forEach((event) => {
        L.marker([event.lat, event.lng], { icon: treeIcon }).bindPopup(`<strong>${event.title}</strong><br/>${event.desc}`).addTo(mapRef.current);
      });
    }
  }, []);

  return (
    <>
      <Navbar />
      <div className="home-container">

        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Plant Trees, Grow Communities,<br />
                <span className="text-green">Save the Planet</span>
              </h1>
              <p className="hero-description">
                Connect with community leaders and environmental organizations to participate in 
                tree planting initiatives. Together, we can create a greener, more sustainable future.
              </p>
              <div className="hero-cta">
                {user ? (
                  <Link to="/dashboard" className="btn btn-primary btn-large">
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/signup" className="btn btn-primary btn-large">
                      Get Started
                    </Link>
                    <Link to="/about" className="btn btn-outline btn-large">
                      Learn More
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="hero-image">
              <div className="hero-visual">
                <div className="floating-icon">🌲</div>
                <div className="floating-icon">🌳</div>
                <div className="floating-icon">🌴</div>
                <div className="floating-icon">🌱</div>
              </div>
            </div>
          </div>
        </section>

        {/* Impact Metrics */}
        
        {/* Map Section */}
        <section className="map-section">
          <div className="section-container">
            <h2 className="section-title">Explore Events Map</h2>
            <p className="section-subtitle">Use the interactive map to find planting events near you (scroll to zoom).</p>
            <div className="map-wrapper">
              <div id="home-map" className="home-map" />
            </div>
          </div>
        </section>

        <section className="metrics-section">
          <div className="metrics-container">
            <div className="metric-card">
              <div className="metric-icon">🌳</div>
              <div className="metric-value">10,000+</div>
              <div className="metric-label">Trees Planted</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">👥</div>
              <div className="metric-value">2,000+</div>
              <div className="metric-label">Active Members</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">🏘️</div>
              <div className="metric-value">50+</div>
              <div className="metric-label">Active Communities</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">📅</div>
              <div className="metric-value">500+</div>
              <div className="metric-label">Events Organized</div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <div className="section-container">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Join the movement to make our planet greener, one tree at a time
            </p>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🔍</div>
                <h3 className="feature-title">Discover Events</h3>
                <p className="feature-description">
                  Browse tree planting events in your area. Filter by location, tree type, and date 
                  to find the perfect opportunity to contribute.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">👥</div>
                <h3 className="feature-title">Join Communities</h3>
                <p className="feature-description">
                  Connect with like-minded individuals and organizations working together to create 
                  positive environmental change.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🌱</div>
                <h3 className="feature-title">Plant Trees</h3>
                <p className="feature-description">
                  Participate in organized planting events and make a tangible impact on your 
                  community's green spaces.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3 className="feature-title">Track Impact</h3>
                <p className="feature-description">
                  Monitor your contributions and see the collective impact of your community's 
                  efforts over time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-container">
            <h2 className="cta-title">Ready to Make a Difference?</h2>
            <p className="cta-description">
              Join thousands of people working together to create a greener future
            </p>
            {!user && (
              <div className="cta-buttons">
                <Link to="/signup" className="btn btn-primary btn-large">
                  Start Planting Today
                </Link>
                <Link to="/donate" className="btn btn-outline btn-large">
                  Support Our Mission
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
};

export default Home;

