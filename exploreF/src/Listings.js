import React from 'react';

const mockListings = [
  { id: 1, name: "FitLife Gym", category: "Gym", imageUrl: "https://via.placeholder.com/200?text=Gym+1" },
  { id: 2, name: "Coffee Corner", category: "Cafe", imageUrl: "https://via.placeholder.com/200?text=Cafe+1" },
  { id: 3, name: "Taste Bistro", category: "Restaurant", imageUrl: "https://via.placeholder.com/200?text=Restaurant+1" },
  // Add more listings here for other categories as needed
];

export default function Listings({ category }) {
  // If category is provided, filter listings; otherwise show all
  const filtered = category ? mockListings.filter(l => l.category === category) : mockListings;

  if (category && filtered.length === 0) {
    return <div style={{ textAlign: 'center', color: 'red', marginTop: 50 }}>No listings found for "{category}"</div>;
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 20px' }}>
      <h2 style={{ color: 'red', marginBottom: 20 }}>
        {category ? `${category} Listings` : "Business Listings"}
      </h2>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {filtered.map(listing => (
          <div key={listing.id} style={{
            border: '1px solid #ddd',
            borderRadius: 8,
            padding: 15,
            width: 250,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            cursor: 'pointer',
          }}>
            <img
              src={listing.imageUrl}
              alt={listing.name}
              style={{ width: '100%', borderRadius: 6, marginBottom: 10 }}
            />
            <h3 style={{ margin: '0 0 5px 0' }}>{listing.name}</h3>
            <p style={{ margin: 0, color: '#777' }}>{listing.category}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
