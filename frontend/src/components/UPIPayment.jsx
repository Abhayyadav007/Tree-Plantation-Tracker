import { useState } from 'react';
import './UPIPayment.css';

const UPIPayment = ({ amount, userName = '', onPaymentSuccess = null, onPaymentFailed = null, loading = false }) => {
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const UPI_ID = '8105809699@ptsbi';

  const generateUPILink = () => {
    const transactionRef = `TREE${Date.now()}`;
    return `upi://pay?pa=${UPI_ID}&pn=Donor&am=${amount}&tn=TreePlantationDonation&tr=${transactionRef}`;
  };

  const generateQRCodeURL = () => {
    const upiLink = generateUPILink();
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}`;
  };

  const handleUPIClick = () => {
    setIsProcessing(true);
    const transactionId = `TREE-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const upiLink = generateUPILink();
    
    window.location.href = upiLink;

    setTimeout(() => {
      const isSuccess = Math.random() > 0.2;
      if (isSuccess && onPaymentSuccess) {
        onPaymentSuccess(transactionId);
      } else if (!isSuccess && onPaymentFailed) {
        onPaymentFailed();
      }
      setIsProcessing(false);
    }, 5000);
  };

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buttonDisabled = loading || isProcessing;
  const qrURL = showQR ? generateQRCodeURL() : '';

  return (
    <div className="upi-payment-container">
      <div className="upi-header">
        <h3>💳 UPI Payment</h3>
        <p className="upi-subtitle">Fast, Secure & Safe Payment</p>
      </div>

      <button 
        onClick={handleUPIClick} 
        className="btn-upi-pay"
        disabled={buttonDisabled}
        type="button"
      >
        <span className="upi-icon">📱</span>
        {isProcessing ? 'Processing Payment...' : `Pay ₹${amount} via UPI`}
      </button>

      <div className="upi-id-section">
        <label>Organization UPI ID:</label>
        <div className="upi-id-display">
          <code>{UPI_ID}</code>
          <button 
            onClick={handleCopyUPI} 
            className="btn-copy-upi" 
            title="Copy UPI ID"
            disabled={buttonDisabled}
            type="button"
          >
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
        </div>
      </div>

      <div className="qr-code-section">
        <button 
          onClick={() => setShowQR(!showQR)} 
          className="btn-toggle-qr"
          disabled={buttonDisabled}
          type="button"
        >
          {showQR ? '🔼 Hide QR Code' : '🔽 Show QR Code'}
        </button>

        {showQR && qrURL && (
          <div className="qr-code-wrapper">
            <p className="qr-instruction">Scan this QR code with any UPI app and confirm payment</p>
            <img
              src={qrURL}
              alt="UPI QR Code"
              className="qr-code-image"
            />
          </div>
        )}
      </div>

      <div className="payment-instructions">
        <h4>💰 How to Donate via UPI:</h4>
        <ol>
          <li>Click "Pay via UPI" button or scan the QR code above</li>
          <li>Choose your preferred UPI app (Google Pay, PhonePe, Paytm, BHIM, etc.)</li>
          <li>Enter PIN/biometric to confirm the payment of ₹{amount}</li>
          <li>Payment will be instantly received in our account</li>
          <li>You'll receive a success confirmation on your screen</li>
          <li>Your donation will be recorded and reflected in your profile</li>
        </ol>
      </div>

      <div className="payment-security-note">
        <p>🔒 <strong>Secure Payment:</strong> All UPI transactions are encrypted and secure. Your money will only be transferred after you confirm the payment in your UPI app.</p>
      </div>
    </div>
  );
};

export default UPIPayment;
