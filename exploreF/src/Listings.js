import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Listings({ listings, currentUser, onDeleted, category, priceRange }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const categoryFromQuery = params.get('category');
  // Apply category filter (prop or query)
  let filtered = listings;
  const effectiveCategory = category || categoryFromQuery || '';
  if (effectiveCategory) {
    filtered = filtered.filter(listing => listing.category === effectiveCategory);
  }

  // Apply price range filter
  if (priceRange) {
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    filtered = filtered.filter(listing => {
      const min = listing.priceRange?.min ?? 0;
      const max = listing.priceRange?.max ?? 0;
      return (
        (min >= minPrice && min <= maxPrice) ||
        (max >= minPrice && max <= maxPrice)
      );
    });
  }

  // Handler for deleting a listing
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this business?")) return;
    const token = localStorage.getItem('token');
    try {
      const resp = await fetch(`http://localhost:5000/api/businesses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        onDeleted(id);
      } else {
        alert("Failed to delete business.");
      }
    } catch (error) {
      alert("Network error. Failed to delete business.");
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '20px' }}>
      {filtered.length === 0 && <p>No listings found.</p>}
      {filtered.map(listing => {
        const isOwner = currentUser && listing.owner && currentUser.id === listing.owner._id && currentUser.role === 'business-owner';
        return (
          <div key={listing._id} className="card" style={{ padding: 16 }}>
            {listing.images && listing.images.length > 0 ? (
              <img src={listing.images[0]} alt={listing.name} style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10 }} />
            ) : (
              <div style={{ width: '100%', height: 180, background: '#eee', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                No Image
              </div>
            )}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h3 style={{ margin:0 }}>{listing.name}</h3>
              <span className="pill">{listing.category}</span>
            </div>
            <p>{listing.description}</p>
            <p>Price Range: ₹{listing.priceRange?.min ?? 'N/A'} - ₹{listing.priceRange?.max ?? 'N/A'}</p>
            <p>Location: {listing.location?.address}</p>
            <p>Rating: {listing.averageRating?.toFixed?.(1) ?? '0.0'}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
              <Link className="btn btn-primary" to={`/listings/${listing._id}`}>View Details</Link>
              {listing.hasTableBooking && <Link className="btn" to={`/listings/${listing._id}/book`}>Book Table</Link>}
              <button className="btn" onClick={async () => {
                const token = localStorage.getItem('token');
                if (!token) return alert('Sign in to favorite');
                await fetch(`http://localhost:5000/api/users/favorites/${listing._id}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
                alert('Toggled favorite');
              }}>❤</button>
            </div>
            {isOwner && (
              <button
                onClick={() => handleDelete(listing._id)}
                className="btn"
                style={{ background:'#fee', color:'#c00', marginTop:8 }}
              >
                Delete Business
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Listings;
