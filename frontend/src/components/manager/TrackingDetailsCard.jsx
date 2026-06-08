/**
 * TrackingDetailsCard.jsx — Detailed tracking information for a specific driver
 * Shows route progress, HOS status, and manager notes
 */

import { useState } from "react";
import StatusBadge from "./StatusBadge";

const MapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
    <line x1="8" y1="2" x2="8" y2="18" />
    <line x1="16" y1="6" x2="16" y2="22" />
  </svg>
);

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const AlertIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export default function TrackingDetailsCard({ driver, onClose }) {
  const [managerNotes, setManagerNotes] = useState(driver.managerNotes || "");
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const saveNotes = () => {
    // In real app, this would save to backend
    setIsEditingNotes(false);
  };

  return (
    <div className="tracking-details-overlay">
      <div className="tracking-details-card">
        <div className="tracking-details-header">
          <h3 className="tracking-details-title">Driver Tracking Details</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="tracking-details-content">
          {/* Driver Info */}
          <div className="detail-section">
            <h4 className="detail-section-title">Driver Information</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Driver Name:</span>
                <span className="detail-value">{driver.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Task ID:</span>
                <span className="detail-value">{driver.taskId}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Status:</span>
                <StatusBadge status={driver.status} type="task" />
              </div>
              <div className="detail-item">
                <span className="detail-label">HOS Status:</span>
                <StatusBadge status={driver.hosStatus} type="hos" />
              </div>
            </div>
          </div>

          {/* Route Progress */}
          <div className="detail-section">
            <h4 className="detail-section-title">
              <MapIcon />
              Route Progress
            </h4>
            <div className="route-progress">
              <div className="progress-header">
                <span className="progress-label">Overall Progress</span>
                <span className="progress-percentage">{driver.routeProgress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${driver.routeProgress}%` }}
                />
              </div>
              <div className="route-details">
                <div className="route-point">
                  <span className="point-label">From:</span>
                  <span className="point-location">{driver.pickupLocation}</span>
                </div>
                <div className="route-point">
                  <span className="point-label">To:</span>
                  <span className="point-location">{driver.dropoffLocation}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Current Activity */}
          <div className="detail-section">
            <h4 className="detail-section-title">Current Activity</h4>
            <div className="activity-info">
              <div className="activity-item">
                <span className="activity-label">Current Location:</span>
                <span className="activity-value">{driver.currentLocation}</span>
              </div>
              <div className="activity-item">
                <span className="activity-label">Estimated Arrival:</span>
                <span className="activity-value">{driver.estimatedArrival}</span>
              </div>
              <div className="activity-item">
                <span className="activity-label">Last Updated:</span>
                <span className="activity-value">{driver.lastUpdated}</span>
              </div>
            </div>
          </div>

          {/* HOS Information */}
          <div className="detail-section">
            <h4 className="detail-section-title">
              <ClockIcon />
              Hours of Service
            </h4>
            <div className="hos-info">
              <div className="hos-item">
                <span className="hos-label">Remaining Drive Hours:</span>
                <span className="hos-value">{driver.remainingDriveHours}</span>
              </div>
              <div className="hos-item">
                <span className="hos-label">Next Required Break:</span>
                <span className="hos-value">{driver.nextRequiredBreak}</span>
              </div>
              <div className="hos-item">
                <span className="hos-label">Cycle Hours Used:</span>
                <span className="hos-value">{driver.cycleHoursUsed}</span>
              </div>
            </div>
          </div>

          {/* Manager Notes */}
          <div className="detail-section">
            <h4 className="detail-section-title">
              <AlertIcon />
              Manager Notes
            </h4>
            <div className="notes-section">
              {isEditingNotes ? (
                <div className="notes-edit">
                  <textarea
                    className="notes-textarea"
                    value={managerNotes}
                    onChange={(e) => setManagerNotes(e.target.value)}
                    placeholder="Add notes about this driver or task..."
                    rows={3}
                  />
                  <div className="notes-actions">
                    <button className="btn btn-secondary" onClick={() => setIsEditingNotes(false)}>
                      Cancel
                    </button>
                    <button className="btn btn-primary" onClick={saveNotes}>
                      Save Notes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="notes-display">
                  <p className="notes-content">
                    {managerNotes || "No notes added yet. Click edit to add notes."}
                  </p>
                  <button 
                    className="btn btn-link" 
                    onClick={() => setIsEditingNotes(true)}
                  >
                    Edit Notes
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
