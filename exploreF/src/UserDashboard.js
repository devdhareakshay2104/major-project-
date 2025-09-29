import React, { useEffect, useState } from 'react';

export default function UserDashboard() {
  const [reservations, setReservations] = useState([]);

  const fetchReservations = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await fetch('http://localhost:5000/api/reservations/user', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setReservations(await res.json());
  };

  useEffect(() => { fetchReservations(); }, []);

  return (
    <div>
      <h2>User Dashboard</h2>
      <p>Your bookings and saved places.</p>
      <h3>Reservations</h3>
      <ul>
        {reservations.map(r => (
          <li key={r._id}>{r.business?.name} - {r.date} {r.time} - {r.numberOfGuests} guests</li>
        ))}
      </ul>
    </div>
  );
}


