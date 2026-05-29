// frontend/src/storage.js
import axios from 'axios';

const STORAGE_KEY = 'meetingHistory';
const API_URL = 'http://localhost:5000/api/meetings';

// Retrieve meetings: Try API first, fallback to Local Storage
export const getMeetings = async () => {
  try {
    const response = await axios.get(API_URL);
    // Success! Cache this fresh database data in local storage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    console.warn("⚠️ Backend is offline. Loading from local storage fallback.");
    const savedMeetings = localStorage.getItem(STORAGE_KEY);
    return savedMeetings ? JSON.parse(savedMeetings) : [];
  }
};

// Save meeting: Try API first, fallback to saving Locally only
export const saveMeetingData = async (newMeeting, currentMeetings) => {
  try {
    // Try to save to the MongoDB backend
    const response = await axios.post(API_URL, newMeeting);
    
    // Server returns the saved meeting (including MongoDB's _id)
    const updatedMeetings = [response.data, ...currentMeetings];
    
    // Sync the successful save to local storage cache
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMeetings));
    return { status: 'online', data: updatedMeetings };
    
  } catch (error) {
    console.error("⚠️ Backend is offline. Saving to local storage only.");
    
    // Create a temporary ID since MongoDB isn't there to make one
    const offlineMeeting = { ...newMeeting, _id: `offline_${Date.now()}` };
    const updatedMeetings = [offlineMeeting, ...currentMeetings];
    
    // Save locally so the user doesn't lose their data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMeetings));
    return { status: 'offline', data: updatedMeetings };
  }
};