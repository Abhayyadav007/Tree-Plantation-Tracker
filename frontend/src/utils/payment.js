// Payment utilities
// UPI ID for TreePlantation organization
const UPI_ID = '8105809699@ptsbi';

/**
 * Generate UPI payment link for donations
 * @param {number} amount - Donation amount in INR
 * @param {string} name - Payer name
 * @param {string} description - Transaction description
 * @returns {string} UPI deeplink
 */
export const generateUPILink = (amount, name = '', description = 'Tree Plantation Donation') => {
  try {
    const encodedName = encodeURIComponent(name || 'Donor').replace(/%20/g, '+');
    const encodedDesc = encodeURIComponent(description).replace(/%20/g, '+');
    const transactionRef = `TREE${Date.now()}`;
    return `upi://pay?pa=${UPI_ID}&pn=${encodedName}&am=${amount}&tn=${encodedDesc}&tr=${transactionRef}`;
  } catch (error) {
    console.error('Error generating UPI link:', error);
    return `upi://pay?pa=${UPI_ID}&pn=Donor&am=${amount}&tn=TreePlantationDonation`;
  }
};

/**
 * Open UPI payment in default UPI app
 * @param {number} amount - Donation amount in INR
 * @param {string} name - Payer name
 */
export const initiateUPIPayment = (amount, name = '') => {
  try {
    const upiLink = generateUPILink(amount, name);
    console.log('Initiating UPI payment with link:', upiLink);
    window.location.href = upiLink;
  } catch (error) {
    console.error('Error initiating UPI payment:', error);
    alert('Error opening UPI. Please try scanning the QR code instead.');
  }
};

/**
 * Generate UPI QR code link (using QR server)
 * @param {number} amount - Donation amount in INR
 * @param {string} name - Payer name
 * @returns {string} QR code image URL
 */
export const generateUPIQRCode = (amount, name = '') => {
  try {
    const upiLink = generateUPILink(amount, name);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}`;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
};

/**
 * Get UPI ID
 * @returns {string} UPI ID
 */
export const getUPIID = () => UPI_ID;
