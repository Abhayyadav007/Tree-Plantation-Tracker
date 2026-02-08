import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './About.css';

const About = () => {
  return (
    <>
      <Navbar />
      <div className="about-container">
      <div className="about-hero">
        <h1>About Tree Plantation Tracker</h1>
        <p>Connecting communities for a greener, sustainable future</p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>Our Mission</h2>
          <p>
            Tree Plantation Tracker is dedicated to connecting community leaders, environmental 
            organizations, and citizens to create impactful tree planting initiatives. We believe 
            that together, we can make a significant difference in combating climate change and 
            preserving our planet for future generations.
          </p>
        </section>

        <section className="about-section">
          <h2>What We Do</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🌳</div>
              <h3>Event Organization</h3>
              <p>Community leaders can create and manage tree planting events, making it easy to organize and coordinate efforts.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Community Engagement</h3>
              <p>Citizens can discover and join tree planting events in their area, fostering community involvement.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Donation Support</h3>
              <p>Users can contribute financially to support tree planting initiatives and track their impact.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Impact Tracking</h3>
              <p>Monitor the progress and impact of tree planting events across different communities.</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Our Impact</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">10,000+</div>
              <div className="stat-label">Trees Planted</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Events Organized</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">2,000+</div>
              <div className="stat-label">Active Members</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Communities</div>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Join Us</h2>
          <p>
            Whether you're a community leader looking to organize events, an environmental 
            organization seeking partnerships, or a citizen wanting to make a difference, 
            Tree Plantation Tracker provides the platform to connect and create positive change.
          </p>
        </section>
      </div>
    </div>
    <Footer />
    </>
  );
};

export default About;

