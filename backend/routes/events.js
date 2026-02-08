import { Router } from "express";
import { EventModel, UserModel } from "../db.js";
import jwt from "jsonwebtoken";

const EventRouter = Router();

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

EventRouter.post("/create", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'community_leader') {
      return res.status(403).json({ message: "Only community leaders can create events" });
    }

    const { title, description, location, treeType, plantingDate, maxParticipants } = req.body;

    if (!title || !description || !location || !treeType || !plantingDate) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const event = await EventModel.create({
      title,
      description,
      location,
      treeType,
      plantingDate: new Date(plantingDate),
      organizerId: req.user.userId,
      organizerName: `${user.firstname} ${user.lastname}`,
      maxParticipants: maxParticipants || null,
      status: 'upcoming'
    });

    res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating event", error: error.message });
  }
});

EventRouter.get("/", authenticateToken, async (req, res) => {
  try {
    const { location, treeType, plantingDate, status } = req.query;
    const filter = {};

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    if (treeType) {
      filter.treeType = { $regex: treeType, $options: 'i' };
    }

    if (plantingDate) {
      const date = new Date(plantingDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.plantingDate = { $gte: date, $lt: nextDay };
    }

    if (status) {
      filter.status = status;
    }

    const events = await EventModel.find(filter).sort({ plantingDate: 1 });
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: "Error fetching events", error: error.message });
  }
});

EventRouter.get("/:id", authenticateToken, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: "Error fetching event", error: error.message });
  }
});

EventRouter.put("/:id", authenticateToken, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.organizerId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Only the organizer can update this event" });
    }

    const updatedEvent = await EventModel.findByIdAndUpdate(
      req.params.id,
      { ...req.body, plantingDate: req.body.plantingDate ? new Date(req.body.plantingDate) : event.plantingDate },
      { new: true }
    );

    res.json({
      message: "Event updated successfully",
      event: updatedEvent
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating event", error: error.message });
  }
});

EventRouter.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.organizerId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Only the organizer can delete this event" });
    }

    await EventModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting event", error: error.message });
  }
});

EventRouter.post("/:id/join", authenticateToken, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.status !== 'upcoming') {
      return res.status(400).json({ message: "Cannot join this event" });
    }

    if (event.maxParticipants && event.currentParticipants >= event.maxParticipants) {
      return res.status(400).json({ message: "Event is full" });
    }

    event.currentParticipants += 1;
    await event.save();

    res.json({
      message: "Successfully joined the event",
      event
    });
  } catch (error) {
    res.status(500).json({ message: "Error joining event", error: error.message });
  }
});

export { EventRouter };

