// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { getMeetings, saveMeetingData } from './storage'; 
import './App.css'; 

export default function App() {
  const [attendees, setAttendees] = useState([
    { id: 1, name: 'Prashanth', hourlyRate: 45 },
    { id: 2, name: 'Govardhan Reddy', hourlyRate: 70 }
  ]);
  const [duration, setDuration] = useState(60); 
  const [newName, setNewName] = useState('');
  const [newRate, setNewRate] = useState('');

  const [agenda, setAgenda] = useState('');
  const [pastMeetings, setPastMeetings] = useState([]);
  const [syncStatus, setSyncStatus] = useState('Checking connection...');

  // --- HYBRID DATA LOADING ---
  useEffect(() => {
    const loadData = async () => {
      const data = await getMeetings();
      setPastMeetings(data);
      setSyncStatus('Data loaded.');
      setTimeout(() => setSyncStatus(''), 3000);
    };
    loadData();
  }, []);

  const addAttendee = (e) => {
    e.preventDefault();
    if (!newName || !newRate) return;
    setAttendees([...attendees, { id: Date.now(), name: newName, hourlyRate: Number(newRate) }]);
    setNewName('');
    setNewRate('');
  };

  const removeAttendee = (id) => {
    setAttendees(attendees.filter(a => a.id !== id));
  };

  const totalHourlyRate = attendees.reduce((sum, attendee) => sum + attendee.hourlyRate, 0);
  const totalCost = (totalHourlyRate * (duration / 60)).toFixed(2);

  const getRecommendation = () => {
    if (!agenda) return { text: "Add an agenda to get a recommendation.", color: "gray" };
    
    const lowerAgenda = agenda.toLowerCase();
    const isStatusUpdate = lowerAgenda.includes('status') || lowerAgenda.includes('sync') || lowerAgenda.includes('update');
    
    if (totalCost > 200 && isStatusUpdate) {
      return { text: "⚠️ High cost for a status update. Consider async.", color: "red" };
    }
    if (totalCost > 500) {
      return { text: "⚠️ Expensive meeting! Ensure a strict agenda.", color: "orange" };
    }
    if (duration > 60) {
      return { text: "⚠️ Over an hour long. Can this be condensed?", color: "orange" };
    }
    return { text: "✅ Looks efficient. Proceed with the invite!", color: "green" };
  };

  const recommendation = getRecommendation();

  // --- HYBRID DATA SAVING ---
  const saveMeeting = async () => {
    if (!agenda) {
      alert("Please enter an agenda before saving.");
      return;
    }
    
    setSyncStatus('Saving...');
    
    const newMeeting = {
      agenda,
      duration,
      totalCost: Number(totalCost),
      attendees,
      recommendation: recommendation.text,
      date: new Date().toISOString()
    };

    // Wait for our hybrid storage function to do its job
    const result = await saveMeetingData(newMeeting, pastMeetings);
    
    setPastMeetings(result.data);
    setAgenda(''); 
    
    if (result.status === 'offline') {
      setSyncStatus('⚠️ Saved offline. Backend unreachable.');
    } else {
      setSyncStatus('✅ Saved securely to database.');
      setTimeout(() => setSyncStatus(''), 3000);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>💸 Meeting Cost Calculator</h1>
      
      {/* Network Status Indicator */}
      {syncStatus && (
        <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: '#e9ecef', borderRadius: '5px', fontSize: '0.9em' }}>
          {syncStatus}
        </div>
      )}

      {/* --- PART A UI --- */}
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>1. Add Attendees</h2>
        <form onSubmit={addAttendee} style={{ marginBottom: '15px' }}>
          <input 
            type="text" placeholder="Name" value={newName} 
            onChange={(e) => setNewName(e.target.value)} required style={{ marginRight: '10px', padding: '5px' }}
          />
          <input 
            type="number" placeholder="Hourly Rate ($)" value={newRate} 
            onChange={(e) => setNewRate(e.target.value)} required style={{ marginRight: '10px', padding: '5px' }}
          />
          <button type="submit" style={{ padding: '6px 12px' }}>Add Person</button>
        </form>

        <ul style={{ listStyleType: 'none', padding: 0 }}>
          {attendees.map(a => (
            <li key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
              <span>{a.name} - ${a.hourlyRate}/hr</span>
              <button onClick={() => removeAttendee(a.id)} style={{ color: 'red', cursor: 'pointer', background: 'none', border: 'none' }}>Remove</button>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: '20px' }}>
          <label>Meeting Duration (Minutes): </label>
          <input 
            type="number" value={duration} 
            onChange={(e) => setDuration(Number(e.target.value))} 
            style={{ padding: '5px', width: '80px' }}
          />
        </div>

        <h2 style={{ color: '#d9534f', fontSize: '2em', marginTop: '20px' }}>
          Total Cost: ${totalCost}
        </h2>
      </div>

      {/* --- PART B UI --- */}
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>2. Is this meeting worth it?</h2>
        <input 
          type="text" 
          placeholder="One-line agenda (e.g., Weekly Sync, Project Kickoff)" 
          value={agenda} 
          onChange={(e) => setAgenda(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
        />
        <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderLeft: `5px solid ${recommendation.color}` }}>
          <strong>AI Recommendation:</strong> {recommendation.text}
        </div>
      </div>

      <button 
        onClick={saveMeeting} 
        style={{ width: '100%', padding: '15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', fontSize: '1.2em', cursor: 'pointer' }}
      >
        Save Meeting to History
      </button>

      {/* --- PART C UI --- */}
      <div style={{ marginTop: '40px' }}>
        <h2>Past Meetings</h2>
        {pastMeetings.length === 0 ? <p>No past meetings saved yet.</p> : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #333' }}>
                <th style={{ padding: '10px' }}>Date</th>
                <th style={{ padding: '10px' }}>Agenda</th>
                <th style={{ padding: '10px' }}>Cost</th>
                <th style={{ padding: '10px' }}>Recommendation Logged</th>
              </tr>
            </thead>
            <tbody>
              {pastMeetings.map(m => (
                <tr key={m._id || m.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px' }}>{new Date(m.date).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>{m.agenda}</td>
                  <td style={{ padding: '10px', color: '#d9534f', fontWeight: 'bold' }}>${m.totalCost}</td>
                  <td style={{ padding: '10px', fontSize: '0.9em' }}>{m.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}