import React, { useState, useRef, useEffect } from "react";
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const categories = [
  "Gym", "Cafe", "General Store", "Medical", "Staying", "Restaurant"
];

const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

const BusinessForm = ({ onCancel, onSuccess }) => {
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    priceMin: "",
    priceMax: "",
    images: [null, null, null],
    location: "",
    latitude: null,
    longitude: null,
    hours: days.map(day => ({ day, open: "09:00", close: "18:00", closed: false }))
  });

  // Mapbox integration
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    mapboxgl.accessToken = 'pk.eyJ1Ijoib21rYXIxMTEiLCJhIjoiY202MG94amJ5MGZsdjJrcXR2Y2ZoOTIwbyJ9.ZWGLwZzQ05Oq06dY4W0xxw';
    if (mapContainer.current && !mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [77.209, 28.6139], // Default to Delhi
        zoom: 10
      });
      mapRef.current.on('click', (e) => {
        const { lng, lat } = e.lngLat;
        setForm(f => ({ ...f, latitude: lat, longitude: lng, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
        if (markerRef.current) {
          markerRef.current.setLngLat([lng, lat]);
        } else {
          markerRef.current = new mapboxgl.Marker().setLngLat([lng, lat]).addTo(mapRef.current);
        }
      });
    }
    // Clean up map on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleImageChange = (e, idx) => {
    const images = [...form.images];
    images[idx] = e.target.files[0];
    setForm({ ...form, images });
  };

  const handleHoursChange = (idx, field, value) => {
    const newHours = [...form.hours];
    newHours[idx][field] = value;
    setForm({ ...form, hours: newHours });
  };

  const handleClosedChange = idx => {
    const newHours = [...form.hours];
    newHours[idx].closed = !newHours[idx].closed;
    setForm({ ...form, hours: newHours });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('priceMin', form.priceMin || 0);
      fd.append('priceMax', form.priceMax || 0);
      fd.append('location', JSON.stringify({
        address: form.location,
        coordinates: form.latitude && form.longitude ? { type: 'Point', coordinates: [Number(form.longitude), Number(form.latitude)] } : undefined
      }));
      fd.append('businessHours', JSON.stringify(form.hours));
      fd.append('hasTableBooking', 'true');
      fd.append('hasFoodOrdering', 'false');
      form.images.forEach(file => { if (file) fd.append('images', file); });

      const response = await fetch("http://localhost:5000/api/businesses", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });

      if (response.ok) {
        onSuccess();
      } else {
        alert("Failed to register business");
      }
    } catch (error) {
      alert("Error submitting form");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{
      background: "#fff", borderRadius: 10, boxShadow: "0 2px 14px #eee",
      maxWidth: 600, margin: "40px auto", padding: "24px 30px"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Register Your Business</h2>
      
      <div style={{ marginBottom: 12 }}>
        <label>Business Name*</label>
        <input type="text" required value={form.name} onChange={e => handleChange("name", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }} />
      </div>
      
      <div style={{ marginBottom: 12 }}>
        <label>Category*</label>
        <select required value={form.category} onChange={e => handleChange("category", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }}>
          <option value="">Select category</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>
      
      <div style={{ marginBottom: 12 }}>
        <label>Description*</label>
        <textarea required value={form.description} onChange={e => handleChange("description", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }} rows={3} />
      </div>
      
      <div style={{ marginBottom: 12, display: "flex", gap: "10px" }}>
        <div style={{ flex: 1 }}>
          <label>Minimum price</label>
          <input type="number" value={form.priceMin} onChange={e => handleChange("priceMin", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }} min={0} />
        </div>
        <div style={{ flex: 1 }}>
          <label>Maximum price</label>
          <input type="number" value={form.priceMax} onChange={e => handleChange("priceMax", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }} min={0} />
        </div>
      </div>
      
      <div style={{ marginBottom: 12 }}>
        <label>Business Images (Up to 3)</label>
        {[0, 1, 2].map(idx => (
          <input type="file" key={idx} accept="image/*" onChange={e => handleImageChange(e, idx)} style={{ width: "100%", margin: "4px 0" }} />
        ))}
        <div style={{ fontSize: 12, color: '#666' }}>Note: For now, images are not uploaded; you can add URLs later.</div>
      </div>
      
      <div style={{ marginBottom: 12 }}>
        <label>Location*</label>
        <input type="text" required value={form.location} onChange={e => handleChange("location", e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "4px" }} placeholder="Latitude, Longitude or address" />
        <div style={{ background: "#f8f8f8", border: "1px solid #ccc", marginTop: "10px", padding: 0, textAlign: "center", borderRadius: 7, color: "#909090", height: 300, position: 'relative' }}>
          <div ref={mapContainer} style={{ width: '100%', height: 300, borderRadius: 7 }} />
          <div style={{ position: 'absolute', top: 10, left: 0, width: '100%', pointerEvents: 'none', color: '#333', fontWeight: 'bold', fontSize: 14 }}>
            Click on the map to select location
          </div>
        </div>
        {form.latitude && form.longitude && (
          <div style={{ marginTop: 8, color: '#333', fontSize: 13 }}>
            Selected: {form.latitude.toFixed(6)}, {form.longitude.toFixed(6)}
          </div>
        )}
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <label>Business Hours</label>
        <table style={{ width: "100%", marginTop: "8px" }}>
          <tbody>
            {form.hours.map((row, idx) => (
              <tr key={row.day} style={{ background: row.closed ? "#f8f8f8" : "transparent" }}>
                <td style={{ padding: "4px 8px" }}>{row.day}</td>
                <td>
                  <input type="time" value={row.open} disabled={row.closed} onChange={e => handleHoursChange(idx, "open", e.target.value)} /> {" to "}
                  <input type="time" value={row.close} disabled={row.closed} onChange={e => handleHoursChange(idx, "close", e.target.value)} />
                  <label style={{ marginLeft: "15px" }}>
                    <input type="checkbox" checked={row.closed} onChange={() => handleClosedChange(idx)} /> Closed
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <button type="submit" style={{ width: "100%", padding: "10px", marginTop: "15px", background: "#e2e2e2", border: "none", borderRadius: "6px", fontWeight: "bold" }}>
        Register Business
      </button>
      <button type="button" onClick={onCancel} style={{ width: "100%", marginTop: "10px", background: "none", border: "none", color: "#ff3333", fontWeight: "bold" }}>
        Cancel
      </button>
    </form>
  );
};

export default BusinessForm;
