import React from 'react';

export function StatusBadge({ status, label }) {
  const map = {
    Waiting: 'badge-waiting',
    Called: 'badge-called',
    Serving: 'badge-serving',
    Completed: 'badge-completed',
    Skipped: 'badge-skipped',
    Available: 'badge-serving',
    Active: 'badge-serving',
    Busy: 'badge-waiting',
    'On Break': 'badge-waiting',
    Inactive: 'badge-completed',
  };
  const cls = map[status] || 'badge-brown';
  return <span className={`badge ${cls}`}>{label || status}</span>;
}
