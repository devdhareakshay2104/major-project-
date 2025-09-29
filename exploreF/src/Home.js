import React from 'react';
import Categories from './Categories';
import { useNavigate, Link } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const onSelect = (cat) => navigate(`/listings?category=${encodeURIComponent(cat)}`);
  return (
    <div>
      <section style={{ padding: '40px 0', textAlign:'center' }}>
        <div className="h1">Discover Local <span>Businesses & Services</span></div>
        <p className="muted" style={{ maxWidth: 700, margin:'8px auto 16px' }}>Welcome to HomeHeavens - your guide to local listings. Find gyms, cafes, medical centers, and more in your community.</p>
        <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
          <Link className="btn btn-primary" to="/listings">Explore Businesses</Link>
          <Link className="btn" to="/map">View Map</Link>
        </div>
      </section>
      <section>
        <h2 style={{ textAlign:'center' }}>Explore Categories</h2>
        <Categories onSelect={onSelect} />
      </section>
    </div>
  );
}


