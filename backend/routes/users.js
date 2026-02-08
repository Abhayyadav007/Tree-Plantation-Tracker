import { Router } from "express";
import { UserModel } from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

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

const UserRouter = Router();

UserRouter.post("/signup", async (req, res) => {
  try {
    const { email, password, firstname, lastname, role, communityLeaderType } = req.body;

    if (!email || !password || !firstname || !lastname) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (role === 'community_leader' && !communityLeaderType) {
      return res.status(400).json({ message: "Community leader type is required" });
    }

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      email,
      password: hashedPassword,
      firstname,
      lastname,
      role: role || 'end_user'
    };

    if (role === 'community_leader' && communityLeaderType) {
      userData.communityLeaderType = communityLeaderType;
    }

    const user = await UserModel.create(userData);

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: "Signup successful",
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname,
        role: user.role,
        communityLeaderType: user.communityLeaderType || null,
        totalDonations: user.totalDonations || 0,
        donationCount: user.donationCount || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Error during signup", error: error.message });
  }
});

UserRouter.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: "Signin successful",
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname,
        role: user.role,
        communityLeaderType: user.communityLeaderType || null,
        totalDonations: user.totalDonations || 0,
        donationCount: user.donationCount || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Error during signin", error: error.message });
  }
});

// Update profile (protected)
UserRouter.put('/update', authenticateToken, async (req, res) => {
  try {
    const { firstname, lastname, email, bio, communityLeaderType } = req.body;
    const updates = {};
    if (firstname) updates.firstname = firstname;
    if (lastname) updates.lastname = lastname;
    if (email) updates.email = email;
    if (typeof bio !== 'undefined') updates.bio = bio;
    if (communityLeaderType) updates.communityLeaderType = communityLeaderType;

    const user = await UserModel.findByIdAndUpdate(req.user.userId, updates, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      message: 'Profile updated',
      user: {
        id: user._id.toString(),
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname,
        role: user.role,
        communityLeaderType: user.communityLeaderType || null,
        totalDonations: user.totalDonations || 0,
        donationCount: user.donationCount || 0,
        bio: user.bio || ''
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

export { UserRouter };

