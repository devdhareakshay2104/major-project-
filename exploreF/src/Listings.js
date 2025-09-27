import React from 'react';

function Listings({ listings, currentUser, onDeleted, category, priceRange }) {
  // Apply category filter
  let filtered = listings;
  if (category) {
    filtered = filtered.filter(listing => listing.category === category);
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
      const resp = await fetch(`http://localhost:5000/api/listings/${id}`, {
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
        const isOwner = currentUser && listing.owner && currentUser.id === listing.owner._id;
        return (
          <div key={listing._id} style={{ border: '1px solid #ddd', borderRadius: 10, padding: 16 }}>
            {listing.images && listing.images.length > 0 ? (
              <img src={listing.images[0]} alt={listing.name} style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10 }} />
            ) : (
              <div style={{ width: '100%', height: 180, background: '#eee', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                No Image
              </div>
            )}
            <h3>{listing.name}</h3>
            <p>Category: {listing.category}</p>
            <p>{listing.description}</p>
            <p>Price Range: ₹{listing.priceRange?.min ?? 'N/A'} - ₹{listing.priceRange?.max ?? 'N/A'}</p>
            <p>Location: {listing.address}</p>
            {isOwner && (
              <button
                onClick={() => handleDelete(listing._id)}
                style={{
                  backgroundColor: 'red',
                  color: 'white',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: 5,
                  cursor: 'pointer',
                  marginTop: 8
                }}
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
