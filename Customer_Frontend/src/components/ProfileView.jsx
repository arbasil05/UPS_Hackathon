import React, { useState, useEffect } from 'react';
import { User, MapPin, Mail, Phone, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { billingClient } from '../api/client';
import './ProfileView.css';

export default function ProfileView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ companyName: '', address: '', phone: '' });
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await billingClient.get('/customers/me');
        if (response.success && response.customer) {
          setProfile({
            companyName: response.customer.companyName || '',
            address: response.customer.address || '',
            phone: response.customer.phone || '',
          });
        }
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await billingClient.put('/customers/me', profile);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      console.error('Failed to update profile', err);
    }
  };

  if (isLoading) return <div style={{ color: 'white', padding: '2rem' }}>Loading profile...</div>;

  return (
    <div className="profile-view-container" aria-label="Customer Profile Management">
      <div className="profile-header-card">
        <div className="profile-avatar-large">
          <span>{user?.name?.charAt(0) || 'U'}</span>
        </div>
        <div className="profile-header-info">
          <div className="profile-title-row">
            <h2 className="profile-name">{profile.companyName || user?.customer?.companyName || user?.name || 'Customer Account'}</h2>
          </div>
          <p className="profile-meta-line">
            Role: <strong>{user?.role || 'CUSTOMER'}</strong>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-grid">
        <div className="profile-card">
          <div className="card-header-bar">
            <div className="card-header-icon">
              <User size={18} />
            </div>
            <h3 className="card-title-text">Primary Contact Info</h3>
          </div>

          <div className="profile-card-body">
            <div className="form-field">
              <label className="field-label">Full Name (Read Only)</label>
              <input type="text" className="field-input" value={user?.name || ''} readOnly />
            </div>

            <div className="form-field">
              <label className="field-label">Email Address (Read Only)</label>
              <div className="input-with-icon">
                <Mail size={16} className="field-icon" />
                <input type="email" className="field-input icon-pad" value={user?.email || ''} readOnly />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="company-name" className="field-label">Company Name</label>
              <div className="input-with-icon">
                <Building2 size={16} className="field-icon" />
                <input
                  id="company-name"
                  type="text"
                  className="field-input icon-pad"
                  placeholder="Not provided"
                  value={profile.companyName}
                  onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contact-phone" className="field-label">Phone Number</label>
              <div className="input-with-icon">
                <Phone size={16} className="field-icon" />
                <input
                  id="contact-phone"
                  type="text"
                  className="field-input icon-pad"
                  placeholder="Not provided"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="profile-card">
          <div className="card-header-bar">
            <div className="card-header-icon">
              <MapPin size={18} />
            </div>
            <h3 className="card-title-text">Address Information</h3>
          </div>

          <div className="profile-card-body">
            <div className="form-field">
              <label htmlFor="addr" className="field-label">Full Address</label>
              <textarea
                id="addr"
                className="field-input"
                rows="4"
                placeholder="Not provided"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>
            
            <div className="action-row" style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button type="submit" id="save-profile-btn" className="btn-save-profile">
                Save Changes
              </button>
              {isSaved && <span className="save-success-tag" style={{ color: '#4ade80' }}>Changes saved!</span>}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
