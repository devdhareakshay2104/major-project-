import React, { useEffect, useState } from 'react';

export default function BusinessDashboard() {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [reservations, setReservations] = useState([]);

  const token = localStorage.getItem('token');

  const fetchMine = async () => {
    const res = await fetch('http://localhost:5000/api/businesses/owner/me', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setList(await res.json());
  };

  const openBusiness = async (b) => {
    setSelected(b);
    const r = await fetch(`http://localhost:5000/api/businesses/${b._id}/reservations`, { headers: { Authorization: `Bearer ${token}` } });
    if (r.ok) setReservations(await r.json());
  };

  const saveRooms = async () => {
    if (!selected) return;
    await fetch(`http://localhost:5000/api/businesses/${selected._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ roomsAvailable: Number(selected.roomsAvailable || 0) })
    });
    fetchMine();
  };

  useEffect(() => { fetchMine(); }, []);

  const totalReservations = reservations.length;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
      <aside>
        <h3>My Businesses</h3>
        <ul>
          {list.map(b => (
            <li key={b._id}>
              <button onClick={() => openBusiness(b)} style={{ background: 'none', border: 'none', color: '#c00', cursor: 'pointer' }}>{b.name}</button>
            </li>
          ))}
        </ul>
      </aside>
      <section>
        {!selected && <div>Select a business to manage.</div>}
        {selected && (
          <div>
            <h2>{selected.name}</h2>
            <div style={{ display: 'flex', gap: 24 }}>
              <div>
                <h4>Inventory</h4>
                <label>Rooms Available: <input type="number" value={selected.roomsAvailable || 0} onChange={e => setSelected({ ...selected, roomsAvailable: Number(e.target.value) })} /></label>
                <br />
                <button onClick={saveRooms}>Save</button>
              </div>
              <div>
                <h4>Quick Stats</h4>
                <div>Total Reservations: {totalReservations}</div>
              </div>
            </div>
            <h4 style={{ marginTop: 24 }}>Recent Reservations</h4>
            <table style={{ width: '100%' }}>
              <thead>
                <tr><th>Date</th><th>Time</th><th>Name</th><th>Guests</th><th>Status</th></tr>
              </thead>
              <tbody>
                {reservations.map(r => (
                  <tr key={r._id}><td>{r.date}</td><td>{r.time}</td><td>{r.name}</td><td>{r.numberOfGuests}</td><td>{r.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}


