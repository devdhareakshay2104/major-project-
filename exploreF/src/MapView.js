import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

mapboxgl.accessToken = 'pk.eyJ1Ijoib21rYXIxMTEiLCJhIjoiY202MG94amJ5MGZsdjJrcXR2Y2ZoOTIwbyJ9.ZWGLwZzQ05Oq06dY4W0xxw';

export default function MapView() {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const [businesses, setBusinesses] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/businesses').then(r => r.json()).then(setBusinesses);
  }, []);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    mapRef.current = new mapboxgl.Map({
      container: ref.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [77.209, 28.6139],
      zoom: 10
    });
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    businesses.forEach(b => {
      const coords = b.location?.coordinates?.coordinates;
      if (coords && coords.length === 2) {
        new mapboxgl.Marker().setLngLat(coords).setPopup(new mapboxgl.Popup().setText(b.name)).addTo(mapRef.current);
      }
    });
  }, [businesses]);

  const geocodeAndFly = async (text) => {
    if (!text) return;
    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(text)}.json?access_token=${mapboxgl.accessToken}`;
      const res = await fetch(url);
      const data = await res.json();
      const first = data.features?.[0];
      if (first && mapRef.current) {
        const [lng, lat] = first.center;
        mapRef.current.flyTo({ center: [lng, lat], zoom: 13 });
      }
    } catch {}
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 12 }}>
      <div style={{ overflow: 'auto', maxHeight: 500 }}>
        <h3>Nearby Businesses</h3>
        <div style={{ marginBottom: 8 }}>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Enter location or place" />
          <button onClick={() => geocodeAndFly(query)} style={{ marginLeft: 6 }}>Go</button>
        </div>
        <ul>
          {businesses.map(b => (
            <li key={b._id}>{b.name}</li>
          ))}
        </ul>
      </div>
      <div ref={ref} style={{ height: 500, borderRadius: 8, overflow: 'hidden' }} />
    </div>
  );
}


