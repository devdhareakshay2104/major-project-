import React from 'react';
import 'boxicons/css/boxicons.min.css';

const categories = [
  { name: "Gym", description: "Fitness centers and gyms", iconClass: "bx bx-dumbbell" },
  { name: "Cafe", description: "Coffee shops and cafes", iconClass: "bx bx-coffee" },
  { name: "General Store", description: "Local convenience stores", iconClass: "bx bx-basket" },
  { name: "Medical", description: "Clinics and pharmacies", iconClass: "bx bx-plus-medical" },
  { name: "Staying", description: "Hotels and accommodations", iconClass: "bx bx-hotel" },
  { name: "Restaurant", description: "Dining and restaurants", iconClass: "bx bx-restaurant" },
];

export default function Categories({ onSelect = () => {} }) {
  return (
    <div style={{ background: '#fafbfc', borderRadius: 16, margin: '40px 0', padding: '30px 10px' }}>
      <h2 style={{ color: 'red', textAlign: 'center', marginBottom: 10 }}>Explore Categories</h2>
      <p style={{ textAlign: 'center', color: '#678' }}>
        Discover local businesses and services in your area
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 30, flexWrap: 'wrap', marginTop: 30 }}>
        {categories.map(cat => (
          <div
            key={cat.name}
            onClick={() => onSelect(cat.name)}
            style={{
              border: '1px solid #eee',
              borderRadius: 12,
              background: 'white',
              cursor: 'pointer',
              padding: '30px 20px',
              minWidth: 180,
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              textAlign: 'center',
              transition: 'box-shadow 0.2s',
            }}
          >
            <i className={cat.iconClass} style={{ fontSize: 44, marginBottom: 10, color: 'red' }}></i>
            <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 6 }}>{cat.name}</div>
            <div style={{ color: '#888', fontSize: 15 }}>{cat.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
