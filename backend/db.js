import mongoose from "mongoose";

const Schema = mongoose.Schema

const UserSchema = new Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  firstname: { type: String, required: true },
  lastname: { type: String, required: true },
  role: { type: String, enum: ['community_leader', 'end_user'], default: 'end_user', required: true },
  communityLeaderType: { 
    type: String, 
    enum: ['NGO', 'Solo Community', 'Environmental Organization', 'Government', 'Corporate', 'Other'],
    required: function() { return this.role === 'community_leader'; }
  },
  bio: { type: String, default: '' },
  totalDonations: { type: Number, default: 0 },
  donationCount: { type: Number, default: 0 }
})

const DonationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, default: 'card' },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  createdAt: { type: Date, default: Date.now }
})

const EventSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  treeType: { type: String, required: true },
  plantingDate: { type: Date, required: true },
  organizerId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  organizerName: { type: String, required: true },
  maxParticipants: { type: Number, default: null },
  currentParticipants: { type: Number, default: 0 },
  status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
  createdAt: { type: Date, default: Date.now }
})

const UserModel = mongoose.model("users", UserSchema);
const EventModel = mongoose.model("events", EventSchema);
const DonationModel = mongoose.model("donations", DonationSchema);

export { UserModel, EventModel, DonationModel }; 
