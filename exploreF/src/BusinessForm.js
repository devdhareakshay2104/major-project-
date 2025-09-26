import React, { useState } from 'react';

export default function BusinessForm({ onCancel, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    priceRangeMin: '',
    priceRangeMax: '',
    address: '',
  });

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    // TODO: Submit business listing to backend here

    // On success:
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 600, margin: '20px auto', background: '#fff', padding: '20px', borderRadius: '8px' }}>
      <h2>Register Your Business</h2>
      <input name="name" placeholder="Business Name" value={formData.name} onChange={handleChange} required />
      <input name="category" placeholder="Category" value={formData.category} onChange={handleChange} required />
      <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />
      <input name="priceRangeMin" type="number" placeholder="Minimum Price" value={formData.priceRangeMin} onChange={handleChange} />
      <input name="priceRangeMax" type="number" placeholder="Maximum Price" value={formData.priceRangeMax} onChange={handleChange} />
      <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
      <div style={{ marginTop: '15px' }}>
        <button type="submit">Submit</button>
        <button type="button" onClick={onCancel} style={{ marginLeft: '10px' }}>Cancel</button>
      </div>
    </form>
  );
}
