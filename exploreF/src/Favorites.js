import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Favorites({ user }) {
  const [favorites, setFavorites] = useState([]);

  const fetchFavorites = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await fetch('http://localhost:5000/api/users/favorites', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setFavorites(data.favorites || []);
    }
  };

  useEffect(() => { fetchFavorites(); }, []);

  if (!user) return <div>Please sign in to view your favorites.</div>;

  return (
    <div>
      <h2>Your Favorites</h2>
      {favorites.length === 0 && <p>No favorites yet.</p>}
      <ul>
        {favorites.map(b => (
          <li key={b._id}>
            <Link to={`/listings/${b._id}`}>{b.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}


