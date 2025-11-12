import React from "react";

/**
 * Displays an overlay when the file is locked by another user.
 * Hidden when shared editing is enabled (lock = null).
 */
const LockOverlay = ({ lockedBy, currentUser }) => {
  if (!lockedBy || lockedBy === currentUser) return null;

  return (
    <div className="lock-overlay">
      <div>
        🔒 <b>{lockedBy}</b> is currently editing this diagram.
      </div>
    </div>
  );
};

export default LockOverlay;
