import React, { useState } from 'react';
import { X, Save, Edit3, AlertCircle } from 'lucide-react';
import './InvoiceEditModal.css';

export default function InvoiceEditModal({
  invoice,
  isOpen,
  onClose,
  onSave
}) {
  if (!isOpen || !invoice) return null;

  const [status, setStatus] = useState(invoice.status);
  const [dueDate, setDueDate] = useState(invoice.dueDate);
  const [amount, setAmount] = useState(invoice.amount.toString());
  const [adminNotes, setAdminNotes] = useState('Standard Net 30 corporate clearance billing review.');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const updated = {
      ...invoice,
      status,
      dueDate,
      amount: parseFloat(amount) || invoice.amount
    };
    if (onSave) onSave(updated);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="edit-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="edit-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="edit-header">
          <div className="edit-header-title-group">
            <div className="edit-icon-badge">
              <Edit3 size={18} />
            </div>
            <div>
              <h2 className="edit-title">Quick Edit Invoice</h2>
              <p className="edit-subtitle">{invoice.invoiceNumber} • {invoice.customer}</p>
            </div>
          </div>

          <button
            type="button"
            className="edit-close-btn"
            onClick={onClose}
            aria-label="Close edit modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="edit-form-body">
            {/* Status Select */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-status">Billing Status</label>
              <select
                id="edit-status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="PAID">Paid (Settled)</option>
                <option value="PENDING">Pending Settlement</option>
                <option value="OVERDUE">Overdue (Action Required)</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-due-date">Due Date</label>
              <input
                id="edit-due-date"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            {/* Amount */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-amount">Total Amount (USD)</label>
              <input
                id="edit-amount"
                type="number"
                step="0.01"
                className="form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            {/* Admin Audit Notes */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-notes">Admin Compliance & Audit Notes</label>
              <textarea
                id="edit-notes"
                className="form-textarea"
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="edit-footer">
            <button
              type="button"
              className="edit-btn btn-cancel"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="edit-btn btn-save"
            >
              <Save size={15} />
              <span>{savedSuccess ? 'Saved!' : 'Save Statement Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
