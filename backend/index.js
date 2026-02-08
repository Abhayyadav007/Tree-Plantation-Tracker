import express from "express"
import { UserRouter } from "./routes/users.js";
import { EventRouter } from "./routes/events.js";
import { DonationRouter } from "./routes/donations.js";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/users", UserRouter);
app.use("/api/events", EventRouter);
app.use("/api/donations", DonationRouter);

app.get("/", (req, res) => {
  res.json({ message: "Tree Plantation API is running" });
});

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB");
    app.listen(3000, () => {
      console.log("Server running on port 3000");
    });
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
  }
}
main(); 
