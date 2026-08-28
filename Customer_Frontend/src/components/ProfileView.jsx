import React, { useState } from 'react';
import { Building2, User, MapPin, CreditCard, ShieldCheck, Mail, Phone, FileCheck } from 'lucide-react';
import { customerProfile } from '../data/mockInvoices';
import './ProfileView.css';

export default function ProfileView() {
  const [profile, setProfile] = useState(customerProfile);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="profile-view-container" aria-label="Customer Profile Management">
      <div className="profile-header-card">
        <div className="profile-avatar-large">
          <span>JS</span>
        </div>
        <div className="profile-header-info">
          <div className="profile-title-row">
            <h2 className="profile-name">{profile.companyName}</h2>
            <span className="tier-badge">
              <ShieldCheck size={14} />
              {profile.billingTier}
            </span>
          </div>
          <p className="profile-meta-line">
            Account Number: <strong>{profile.accountNumber}</strong> • Tax ID: <strong>{profile.taxId}</strong>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-grid">
        {/* Company & Billing Contact */}
        <div className="profile-card">
          <div className="card-header-bar">
            <div className="card-header-icon">
              <User size={18} />
            </div>
            <h3 className="card-title-text">Primary Billing Contact</h3>
          </div>

          <div className="profile-card-body">
            <div className="form-field">
              <label htmlFor="contact-name" className="field-label">Full Name</label>
              <input
                id="contact-name"
                type="text"
                className="field-input"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-email" className="field-label">Billing Email Address</label>
              <div className="input-with-icon">
                <Mail size={16} className="field-icon" />
                <input
                  id="contact-email"
                  type="email"
                  className="field-input icon-pad"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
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
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Registered Billing Address */}
        <div className="profile-card">
          <div className="card-header-bar">
            <div className="card-header-icon">
              <MapPin size={18} />
            </div>
            <h3 className="card-title-text">Billing Address & Remittance</h3>
          </div>

          <div className="profile-card-body">
            <div className="form-field">
              <label htmlFor="addr-street" className="field-label">Street Address</label>
              <input
                id="addr-street"
                type="text"
                className="field-input"
                value={profile.billingAddress.street}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    billingAddress: { ...profile.billingAddress, street: e.target.value }
                  })
                }
              />
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="addr-city" className="field-label">City</label>
                <input
                  id="addr-city"
                  type="text"
                  className="field-input"
                  value={profile.billingAddress.city}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      billingAddress: { ...profile.billingAddress, city: e.target.value }
                    })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="addr-state" className="field-label">State / Zip Code</label>
                <input
                  id="addr-state"
                  type="text"
                  className="field-input"
                  value={`${profile.billingAddress.state} ${profile.billingAddress.zipCode}`}
                  readOnly
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="addr-country" className="field-label">Country</label>
              <input
                id="addr-country"
                type="text"
                className="field-input"
                value={profile.billingAddress.country}
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="profile-card card-full-span">
          <div className="card-header-bar">
            <div className="card-header-icon">
              <CreditCard size={18} />
            </div>
            <h3 className="card-title-text">Active Payment Method & Settlement Terms</h3>
          </div>

          <div className="profile-card-body payment-split">
            <div className="payment-active-card">
              <div className="payment-card-top">
                <span className="payment-type">{profile.paymentMethod.type}</span>
                <span className="payment-status-tag">{profile.paymentMethod.status}</span>
              </div>
              <div className="payment-number">•••• •••• •••• {profile.paymentMethod.last4}</div>
              <div className="payment-bank">{profile.paymentMethod.bank}</div>
            </div>

            <div className="payment-settings-desc">
              <h4 className="setting-subhead">Enterprise Billing Agreement</h4>
              <p className="setting-detail">
                All approved invoices will be scheduled for automated ACH settlement on the invoice due date according to Net 30 Commercial Agreements.
              </p>
              <div className="action-row">
                <button type="submit" id="save-profile-btn" className="btn-save-profile">
                  Save Changes
                </button>
                {isSaved && <span className="save-success-tag">Changes saved successfully!</span>}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
