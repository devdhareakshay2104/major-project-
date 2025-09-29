import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function ListingDetails({ user }) {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const fetchBusiness = async () => {
    const res = await fetch(`http://localhost:5000/api/businesses/${id}`);
    if (res.ok) {
      const data = await res.json();
      setBusiness(data);
    }
  };

  const fetchReviews = async () => {
    const res = await fetch(`http://localhost:5000/api/businesses/${id}/reviews`);
    if (res.ok) setReviews(await res.json());
  };

  useEffect(() => {
    fetchBusiness();
    fetchReviews();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return alert('Please sign in first');
    const res = await fetch(`http://localhost:5000/api/businesses/${id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rating, comment })
    });
    if (res.ok) {
      setRating(5);
      setComment('');
      fetchReviews();
      fetchBusiness();
    } else {
      alert('Failed to submit review');
    }
  };

  if (!business) return <div>Loading...</div>;

  return (
    <div>
      <h2>{business.name}</h2>
      <p>{business.description}</p>
      <p>Address: {business.location?.address}</p>
      <p>Rating: {business.averageRating?.toFixed?.(1) ?? '0.0'}</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={() => {
          const coords = business.location?.coordinates?.coordinates;
          const addr = business.location?.address;
          if (coords && coords.length === 2) {
            const [lng, lat] = coords;
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,'_blank');
          } else if (addr) {
            window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`,'_blank');
          }
        }}>Get Directions</button>
        {business.hasTableBooking && <Link to={`/listings/${id}/book`}>Book Table</Link>}
        {business.hasFoodOrdering && <button>Order Food</button>}
        <button onClick={async () => {
          const token = localStorage.getItem('token');
          if (!token) return alert('Sign in to favorite');
          await fetch(`http://localhost:5000/api/users/favorites/${id}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
          alert('Toggled favorite');
        }}>❤ Favorite</button>
      </div>

      <h3 style={{ marginTop: 24 }}>Business Hours</h3>
      <ul>
        {business.businessHours?.map(h => (
          <li key={h.day}>{h.day}: {h.closed ? 'Closed' : `${h.open} - ${h.close}`}</li>)
        )}
      </ul>

      <h3 style={{ marginTop: 24 }}>Reviews ({reviews.length})</h3>
      {user && (
        <form onSubmit={submitReview} style={{ marginBottom: 16 }}>
          <label>Rating: <input type="number" min={1} max={5} value={rating} onChange={e => setRating(Number(e.target.value))} /></label>
          <br />
          <textarea placeholder="Write your review" value={comment} onChange={e => setComment(e.target.value)} />
          <br />
          <button type="submit">Submit Review</button>
        </form>
      )}
      <ul>
        {reviews.map(r => (
          <li key={r._id}>
            <strong>{r.user?.name || 'User'}</strong> - {r.rating}★
            <div>{r.comment}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}


