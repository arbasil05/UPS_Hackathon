import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  User,
  Activity,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  X,
  Code,
  Terminal,
  ShieldCheck
} from 'lucide-react';
import { mockAuditLogs, mockUsersList } from '../data/mockAdminData';
import './AuditLogsView.css';

export default function AuditLogsView() {
  const [logs, setLogs] = useState(mockAuditLogs);
  const [userFilter, setUserFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [searchResource, setSearchResource] = useState('');
  const [expandedLogId, setExpandedLogId] = useState(null);
  const [selectedPayloadLog, setSelectedPayloadLog] = useState(null);

  const toggleExpand = (id) => {
    setExpandedLogId(prev => prev === id ? null : id);
  };

  const getActionBadge = (action) => {
    if (action.includes('ACH') || action.includes('SETTLEMENT')) {
      return <span className="action-pill action-ach">{action}</span>;
    }
    if (action.includes('SECURITY') || action.includes('ROLE')) {
      return <span className="action-pill action-security">{action}</span>;
    }
    if (action.includes('LIMIT') || action.includes('CREDIT')) {
      return <span className="action-pill action-credit">{action}</span>;
    }
    return <span className="action-pill action-default">{action}</span>;
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesUser = userFilter === 'ALL' || log.user.toLowerCase().includes(userFilter.toLowerCase());
      const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;
      const q = searchResource.toLowerCase().trim();
      const matchesResource = !q ||
        log.resource.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.ipAddress.includes(q);

      return matchesUser && matchesAction && matchesResource;
    });
  }, [logs, userFilter, actionFilter, searchResource]);

  return (
    <div className="audit-timeline-container">
      {/* Contextual Toolbar */}
      <div className="audit-toolbar-card">
        <div className="audit-toolbar-header">
          <div>
            <h2 className="audit-title">Security & Compliance Audit Trail</h2>
            <p className="audit-subtitle">Immutable chronological ledger of administrative adjustments, clearing events, and authorization grants</p>
          </div>
        </div>

        <div className="audit-filters-bar">
          <div className="audit-search-wrapper">
            <Search size={15} className="audit-search-icon" />
            <input
              type="text"
              placeholder="Search resource, invoice, IP address, or details..."
              value={searchResource}
              onChange={(e) => setSearchResource(e.target.value)}
              className="audit-search-input"
            />
          </div>

          <div className="audit-filters-group">
            {/* Filter by User */}
            <div className="audit-select-wrapper">
              <User size={13} className="audit-select-icon" />
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="audit-select"
                aria-label="Filter by User"
              >
                <option value="ALL">All Actors & Operators</option>
                <option value="Sarah">Sarah Jenkins</option>
                <option value="Marcus">Marcus Sterling</option>
                <option value="Elena">Elena Rostova</option>
                <option value="David">David Kim</option>
                <option value="System">System Automated Job</option>
              </select>
            </div>

            {/* Filter by Action */}
            <div className="audit-select-wrapper">
              <Activity size={13} className="audit-select-icon" />
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="audit-select"
                aria-label="Filter by Action"
              >
                <option value="ALL">All Audit Actions</option>
                <option value="INVOICE_STATUS_UPDATE">Invoice Status Update</option>
                <option value="ACH_AUTO_SETTLEMENT">ACH Auto Settlement</option>
                <option value="CREDIT_LIMIT_ADJUSTMENT">Credit Limit Adjustment</option>
                <option value="REPORT_EXPORT">Report Export</option>
                <option value="SECURITY_ROLE_CHANGE">Security Role Change</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Log Chronological Table Card */}
      <div className="audit-table-card">
        {filteredLogs.length === 0 ? (
          <div className="audit-empty-state">
            <ShieldAlert size={42} className="empty-icon" />
            <h3>No Audit Records Found</h3>
            <p>No audit trail logs match your current filter parameters.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table (≥768px) */}
            <div className="table-responsive desktop-audit-table">
              <table className="audit-main-table" aria-label="Audit Trail Table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Operator / Actor</th>
                    <th>Action</th>
                    <th>Target Resource</th>
                    <th>Operation Details</th>
                    <th>IP Address</th>
                    <th className="text-right">Payload</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => {
                    const isExpanded = expandedLogId === log.id;
                    return (
                      <React.Fragment key={log.id}>
                        <tr
                          className={`audit-row-main ${isExpanded ? 'row-expanded' : ''}`}
                          onClick={() => toggleExpand(log.id)}
                        >
                          <td><span className="log-time">{log.timestamp}</span></td>
                          <td>
                            <strong className="log-user">{log.user}</strong>
                          </td>
                          <td>{getActionBadge(log.action)}</td>
                          <td><span className="log-resource">{log.resource}</span></td>
                          <td><span className="log-details">{log.details}</span></td>
                          <td><span className="log-ip font-mono">{log.ipAddress}</span></td>
                          <td className="text-right">
                            <button
                              type="button"
                              className="btn-payload-view"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPayloadLog(log);
                              }}
                              title="Inspect JSON Payload Diff"
                            >
                              <Code size={13} />
                              <span>Diff</span>
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="audit-expanded-row">
                            <td colSpan={7}>
                              <div className="audit-payload-preview">
                                <div className="payload-meta-header">
                                  <Terminal size={14} className="text-primary" />
                                  <span>State Mutation Diff (Record {log.id})</span>
                                </div>
                                <pre className="json-code-box">
                                  {JSON.stringify(log.payload, null, 2)}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Logs (<768px) */}
            <div className="mobile-audit-cards-list">
              {filteredLogs.map((log) => (
                <div key={log.id} className="mobile-audit-card" onClick={() => setSelectedPayloadLog(log)}>
                  <div className="m-audit-top">
                    <div>
                      <strong className="log-user">{log.user}</strong>
                      <span className="log-time">{log.timestamp}</span>
                    </div>
                    {getActionBadge(log.action)}
                  </div>

                  <p className="m-audit-details">{log.details}</p>

                  <div className="m-audit-meta-row">
                    <span>Target: <strong>{log.resource}</strong></span>
                    <span className="log-ip font-mono">{log.ipAddress}</span>
                  </div>

                  <button
                    type="button"
                    className="btn-payload-view w-full justify-center mt-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPayloadLog(log);
                    }}
                  >
                    <Code size={13} />
                    <span>Inspect State Diff</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Payload JSON Inspector Modal */}
      {selectedPayloadLog && (
        <div className="crm-drawer-backdrop" onClick={() => setSelectedPayloadLog(null)} role="dialog" aria-modal="true">
          <div className="crm-modal-dialog max-w-640" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <div className="drawer-title-area">
                <div className="cat-icon-wrapper">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="drawer-company-name">Audit Event Payload Inspection</h3>
                  <p className="drawer-cust-id">{selectedPayloadLog.id} • {selectedPayloadLog.action}</p>
                </div>
              </div>

              <button
                type="button"
                className="crm-drawer-close"
                onClick={() => setSelectedPayloadLog(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="crm-drawer-body">
              <div className="drawer-section">
                <span className="drawer-section-heading">Event Context</span>
                <div className="drawer-info-card">
                  <div className="drawer-info-row">
                    <span><strong>Timestamp:</strong> {selectedPayloadLog.timestamp}</span>
                  </div>
                  <div className="drawer-info-row">
                    <span><strong>Operator:</strong> {selectedPayloadLog.user}</span>
                  </div>
                  <div className="drawer-info-row">
                    <span><strong>Client IP:</strong> {selectedPayloadLog.ipAddress}</span>
                  </div>
                  <div className="drawer-info-row">
                    <span><strong>Resource:</strong> {selectedPayloadLog.resource}</span>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <span className="drawer-section-heading">JSON State Mutation Payload</span>
                <pre className="json-code-box-large">
                  {JSON.stringify(selectedPayloadLog.payload, null, 2)}
                </pre>
              </div>
            </div>

            <div className="crm-drawer-footer">
              <button
                type="button"
                className="crm-btn-primary"
                onClick={() => setSelectedPayloadLog(null)}
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
