import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

export default function Booking({ user }) {
  const { id } = useParams();
  const [form, setForm] = useState({
    date: '', time: '', numberOfGuests: 2, name: '', phone: '', specialRequests: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return alert('Please sign in');
    const res = await fetch('http://localhost:5000/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, business: id })
    });
    if (res.ok) alert('Reservation created!'); else alert('Failed to create reservation');
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h2>Book a Table</h2>
      <form onSubmit={handleSubmit}>
        <label>Date <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
        <br />
        <label>Time <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} required /></label>
        <br />
        <label>Guests <input type="number" min={1} value={form.numberOfGuests} onChange={e => setForm({ ...form, numberOfGuests: Number(e.target.value) })} required /></label>
        <br />
        <label>Name <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
        <br />
        <label>Phone <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required /></label>
        <br />
        <label>Special Requests <textarea value={form.specialRequests} onChange={e => setForm({ ...form, specialRequests: e.target.value })} /></label>
        <br />
        <button type="submit">Confirm Booking</button>
      </form>
      <aside style={{ marginTop: 16 }}>
        <h4>Important Notes</h4>
        <ul>
          <li>Please arrive 10 minutes early.</li>
          <li>Call the business to modify or cancel.</li>
        </ul>
      </aside>
    </div>
  );
}


