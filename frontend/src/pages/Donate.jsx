import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import UPIPayment from '../components/UPIPayment';
import api from '../utils/api';
import './Donate.css';

const Donate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'pending', 'success', 'failed'

  const presetAmounts = [10, 25, 50, 100, 250, 500];

  const handleAmountSelect = (value) => {
    setAmount(value.toString());
    setCustomAmount('');
    setError('');
    setSuccess(false);
    setPaymentStatus(null);
  };

  const handleCustomAmount = (e) => {
    const value = e.target.value;
    setCustomAmount(value);
    setAmount(value);
    setError('');
    setSuccess(false);
    setPaymentStatus(null);
  };

  const handlePaymentSuccess = async (transactionId) => {
    setLoading(true);
    setPaymentStatus('pending');
    try {
      const donationAmount = parseFloat(customAmount || amount);
      const response = await api.post('/donations/create', {
        amount: donationAmount,
        paymentMethod: 'upi',
        transactionId,
        status: 'success'
      });
      
      setSuccess(true);
      setPaymentStatus('success');
      setError('');
      
      // Redirect after 3 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    } catch (error) {
      console.error('Error recording payment:', error);
      setPaymentStatus('failed');
      setError(error.response?.data?.message || 'Payment recorded but there was an issue. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentFailed = async () => {
    setLoading(true);
    setPaymentStatus('failed');
    try {
      const donationAmount = parseFloat(customAmount || amount);
      // Log failed payment attempt
      await api.post('/donations/create', {
        amount: donationAmount,
        paymentMethod: 'upi',
        status: 'failed'
      });
      
      setError('❌ Payment Failed: Money has been returned to your account. Please try again.');
      setSuccess(false);
    } catch (err) {
      console.error('Error logging failed payment:', err);
      setError('Payment failed and could not be processed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="donate-container">
          <div className="donate-card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Please <a href="/login" style={{ color: 'var(--green-600)' }}>log in</a> to make a donation</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="donate-container">
        <div className="donate-card">
          <h1>🌳 Support Tree Plantation</h1>
          <p className="donate-subtitle">Your contribution helps us plant more trees and create a greener future</p>

          {success && paymentStatus === 'success' && (
            <div className="success-message">
              ✅ Payment Successful! Thank you for your generous donation. Redirecting to your profile...
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="donation-section">
            <h3>Select Donation Amount</h3>
            <div className="preset-amounts">
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-btn ${amount === preset.toString() ? 'active' : ''}`}
                  onClick={() => handleAmountSelect(preset)}
                  disabled={loading}
                >
                  ₹{preset}
                </button>
              ))}
            </div>
            <div className="custom-amount">
              <label htmlFor="customAmount">Or enter custom amount (₹)</label>
              <input
                id="customAmount"
                type="number"
                value={customAmount ?? ""}
                onChange={handleCustomAmount}
                placeholder="Enter amount in ₹"
                min={1}
                step={1}
                disabled={loading}
              />
            </div>
          </div>

          <div className="donation-summary">
            <div className="summary-row">
              <span>Donation Amount:</span>
              <span className="summary-amount">₹{(customAmount || amount || 0).toFixed(2)}</span>
            </div>
          </div>

          {/* UPI Payment Only */}
          {amount && !success && (
            <UPIPayment
              amount={parseFloat(customAmount || amount || 0)}
              userName={user?.firstname}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentFailed={handlePaymentFailed}
              loading={loading}
            />
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Donate;

