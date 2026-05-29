// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB (ensure your local MongoDB is running, or use a MongoURI)
mongoose.connect('mongodb://127.0.0.1:27017/meeting_calculator')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Database Schema
const meetingSchema = new mongoose.Schema({
  agenda: String,
  duration: Number,
  totalCost: Number,
  attendees: [{ name: String, hourlyRate: Number }],
  recommendation: String,
  date: { type: Date, default: Date.now }
});

const Meeting = mongoose.model('Meeting', meetingSchema);

// Routes
// Save a new meeting (Part C)
app.post('/api/meetings', async (req, res) => {
  try {
    const newMeeting = new Meeting(req.body);
    const savedMeeting = await newMeeting.save();
    res.status(201).json(savedMeeting);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save meeting' });
  }
});

// Get all past meetings (Part C)
app.get('/api/meetings', async (req, res) => {
  try {
    const meetings = await Meeting.find().sort({ date: -1 });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));