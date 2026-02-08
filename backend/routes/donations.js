import { Router } from "express";
import { DonationModel, UserModel } from "../db.js";
import jwt from "jsonwebtoken";

const DonationRouter = Router();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

DonationRouter.post("/create", authenticateToken, async (req, res) => {
  try {
    const { amount, paymentMethod, transactionId, status } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid donation amount is required" });
    }

    // Determine final status
    const donationStatus = status || 'completed';

    const donation = await DonationModel.create({
      userId: req.user.userId,
      amount: parseFloat(amount),
      paymentMethod: paymentMethod || 'upi',
      status: donationStatus,
      transactionId: transactionId || `TXN-${Date.now()}`,
      timestamp: new Date()
    });

    // Only update user stats if payment is successful
    if (donationStatus === 'success' || donationStatus === 'completed') {
      const user = await UserModel.findById(req.user.userId);
      if (user) {
        user.totalDonations = (user.totalDonations || 0) + parseFloat(amount);
        user.donationCount = (user.donationCount || 0) + 1;
        await user.save();
      }

      res.status(201).json({
        message: "Payment Successful! Thank you for your donation.",
        donation
      });
    } else if (donationStatus === 'failed') {
      // Log failed payment but don't update user stats
      res.status(201).json({
        message: "Payment Failed: Amount has been refunded to your account. Please try again.",
        donation
      });
    } else {
      res.status(201).json({
        message: "Donation recorded",
        donation
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Error processing donation", error: error.message });
  }
});

DonationRouter.get("/history", authenticateToken, async (req, res) => {
  try {
    const donations = await DonationModel.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json({ donations });
  } catch (error) {
    res.status(500).json({ message: "Error fetching donation history", error: error.message });
  }
});

DonationRouter.get("/stats", authenticateToken, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      totalDonations: user.totalDonations || 0,
      donationCount: user.donationCount || 0
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching donation stats", error: error.message });
  }
});

export { DonationRouter };

