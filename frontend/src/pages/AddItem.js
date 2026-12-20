import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddItem.css';

const today = () => new Date().toISOString().slice(0, 10);

const compressImage = (file) => new Promise((resolve, reject) => {
  const image = new Image();
  const objectUrl = URL.createObjectURL(file);
  image.onload = () => {
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not process this image.'));
      return;
    }
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(objectUrl);
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Could not process this image.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read this image.'));
      reader.readAsDataURL(blob);
    }, 'image/jpeg', 0.78);
  };
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    reject(new Error('This image file could not be opened.'));
  };
  image.src = objectUrl;
});

const AddItem = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', category: '', status: 'lost', location: '', date: today(), contactInfo: '', imageUrl: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (name === 'imageUrl') setImageFailed(false);
    if (error) setError('');
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      event.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Choose an image under 8 MB.');
      event.target.value = '';
      return;
    }
    try {
      const imageUrl = await compressImage(file);
      setFormData((current) => ({ ...current, imageUrl }));
      setImageFailed(false);
      setError('');
    } catch (uploadError) {
      setError(uploadError.message);
    }
    event.target.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }
      const payload = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        contactInfo: formData.contactInfo.trim()
      };
      await axios.post('/api/items', payload, { headers: { 'x-auth-token': token } });
      navigate('/');
    } catch (requestError) {
      const validationMessage = requestError.response?.data?.errors?.[0]?.msg;
      const serverMessage = requestError.response?.data?.message;
      setError(validationMessage || serverMessage || (requestError.response?.status === 401 ? 'Your session has expired. Please sign in again.' : 'We couldn’t post your item. Check your connection and try again.'));
      setLoading(false);
    }
  };

  return (
    <main className="add-item-page">
      <div className="add-item-wrap">
        <Link to="/" className="add-back-link"><span>←</span> Back to listings</Link>
        <header className="add-page-heading">
          <div><span className="add-eyebrow">COMMUNITY LISTING</span><h1>Post an item</h1><p>Share a few details so the community can help.</p></div>
        </header>

        <section className="add-form-card" aria-labelledby="add-form-title">
          <div className="add-form-heading"><div><h2 id="add-form-title">Item details</h2><p>Fields marked <b>*</b> are required.</p></div></div>
          {error && <div className="add-form-error" role="alert"><span>!</span><p>{error}</p></div>}
          <form onSubmit={handleSubmit} className="add-item-form">
            <fieldset className="report-type-field"><legend>Listing type <b>*</b></legend><div className="report-type-options">
              <label className={`report-type-option ${formData.status === 'lost' ? 'selected-lost' : ''}`}><input type="radio" name="status" value="lost" checked={formData.status === 'lost'} onChange={handleChange} /><span className="report-radio" /><span><strong>Lost item</strong><small>I’m looking for something</small></span></label>
              <label className={`report-type-option ${formData.status === 'found' ? 'selected-found' : ''}`}><input type="radio" name="status" value="found" checked={formData.status === 'found'} onChange={handleChange} /><span className="report-radio" /><span><strong>Found item</strong><small>I’d like to return something</small></span></label>
            </div></fieldset>

            <div className="add-form-row"><div className="add-field"><label htmlFor="item-title">Item name <b>*</b></label><input id="item-title" name="title" value={formData.title} onChange={handleChange} required maxLength="100" placeholder="e.g. Navy blue backpack" /></div><div className="add-field"><label htmlFor="item-category">Category <b>*</b></label><select id="item-category" name="category" value={formData.category} onChange={handleChange} required><option value="" disabled>Select a category</option><option>Electronics</option><option>Documents</option><option>Accessories</option><option>Clothing</option><option>Keys</option><option>Bags</option><option>Others</option></select></div></div>

            <div className="add-field"><label htmlFor="item-description">Description <b>*</b></label><textarea id="item-description" name="description" value={formData.description} onChange={handleChange} required minLength="8" maxLength="1200" rows="4" placeholder="Color, brand, or other details that can help identify it" /><small className="field-hint">Keep one or two identifying details private so the owner can confirm a match.</small></div>

            <div className="add-form-row"><div className="add-field"><label htmlFor="item-location">Location <b>*</b></label><input id="item-location" name="location" value={formData.location} onChange={handleChange} required maxLength="160" placeholder="Building, street or nearby landmark" /></div><div className="add-field"><label htmlFor="item-date">Date <b>*</b></label><input id="item-date" type="date" name="date" value={formData.date} onChange={handleChange} required max={today()} /></div></div>

            <div className="add-field"><label htmlFor="item-contact">Contact information <b>*</b></label><input id="item-contact" type="text" name="contactInfo" value={formData.contactInfo} onChange={handleChange} required maxLength="160" placeholder="Email address or phone number" /><small className="field-hint">This will be visible to people viewing your listing.</small></div>

            <div className="add-field"><label htmlFor="item-photo">Item photo <span className="optional-label">OPTIONAL</span></label><label className="photo-picker" htmlFor="item-photo"><span className="photo-picker-icon">＋</span><span><strong>Choose a photo</strong><small>JPG, PNG or other image formats · up to 8 MB</small></span><input id="item-photo" type="file" accept="image/*" onChange={handleImageUpload} /></label><label className="photo-url-label" htmlFor="item-image">Or paste an image URL</label><input id="item-image" type="url" name="imageUrl" value={formData.imageUrl.startsWith('data:image/') ? '' : formData.imageUrl} onChange={handleChange} placeholder="https://example.com/photo.jpg" /><small className="field-hint">The photo will appear on your listing and item details.</small>{formData.imageUrl && !imageFailed && <div className="add-image-preview"><img src={formData.imageUrl} alt="Item preview" onError={() => setImageFailed(true)} /><span>Image preview</span><button type="button" onClick={() => { setFormData((current) => ({ ...current, imageUrl: '' })); setImageFailed(false); }}>Remove</button></div>}{imageFailed && formData.imageUrl && <p className="image-url-error">Could not load this image. Check that the URL is public.</p>}</div>

            <div className="add-form-actions"><Link to="/" className="add-cancel">Cancel</Link><button type="submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Posting…</> : <>Post listing <span>→</span></>}</button></div>
          </form>
        </section>
      </div>
    </main>
  );
};

export default AddItem;
